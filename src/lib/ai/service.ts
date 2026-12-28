import "server-only";
import { getSession } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkAiQuota, type Subject, type UsageStore } from "@/lib/plans/quota";
import { MemoryUsageStore, SupabaseUsageStore, type UsageTableClient } from "@/lib/plans/usage-store";
import { usageBucket, type AiFeature } from "@/lib/plans/entitlements";
import { track } from "@/lib/stats/store";
import { MemoryRateLimiter } from "@/lib/security/rate-limit";
import { anonymousKey, logEvent, requestId } from "@/lib/security/request";
import { getAiProvider } from "./openrouter";
import { AiError, type ChatMessage, type CompletionRequest } from "./types";

const memoryStore = new MemoryUsageStore();
const burst = new MemoryRateLimiter(6, 60_000); // 6 requests / minute / subject

function usageStore(): UsageStore {
  const admin = getSupabaseAdmin();
  return admin ? new SupabaseUsageStore(admin as unknown as UsageTableClient) : memoryStore;
}

export interface AiCallResult {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
}

type AiOptions = Pick<CompletionRequest, "accept" | "temperature" | "models" | "reasoning" | "totalMs" | "wholeAnswer"> & {
  /** A second model that re-checks the first answer. Counted as the same request. */
  check?: { messages: (draft: string) => ChatMessage[]; models: readonly string[] };
};

/** Full AI request pipeline: identify → burst limit → quota → provider → record usage. */
export async function runAi(headers: Headers, feature: AiFeature, messages: ChatMessage[], inputChars: number, maxTokens: number, options: AiOptions = {}): Promise<AiCallResult> {
  const rid = requestId();
  const session = await getSession();
  const subject: Subject = {
    userId: session.userId,
    anonKey: session.userId ? null : anonymousKey(headers, process.env.ANON_KEY_SALT),
    plan: session.plan,
  };
  const provider = getAiProvider();
  if (!provider.configured) {
    return { status: 503, body: { error: "not_configured", message: "AI isn't configured on this server yet." } };
  }

  const rl = await burst.hit(subject.userId ?? subject.anonKey ?? "unknown");
  if (!rl.allowed) {
    await track("ai", `${feature}:limited`);
    return { status: 429, body: { error: "rate_limited", message: "You're going a bit fast. Please wait a moment." }, headers: { "Retry-After": String(rl.retryAfterSeconds) } };
  }

  const store = usageStore();
  let decision;
  try {
    decision = await checkAiQuota(store, subject, feature, inputChars, { globalDailyLimit: Number(process.env.AI_GLOBAL_DAILY_LIMIT ?? 500) || 0 });
  } catch {
    logEvent("ai.quota_error", { rid, feature });
    return { status: 503, body: { error: "unavailable", message: "Usage tracking is unavailable. Please try again shortly." } };
  }
  if (!decision.allowed) {
    await track("ai", `${feature}:limited`);
    const status = decision.reason === "plan_required" ? 402 : decision.reason === "input_too_long" ? 413 : 429;
    return { status, body: { error: decision.reason, message: decision.message, limit: decision.limit } };
  }

  const started = Date.now();
  try {
    const { check, ...request } = options;
    let result = await provider.complete({ messages, maxTokens, ...request });
    if (check) {
      // Only with time to spare, and the first answer stands if the check fails.
      const left = 56_000 - (Date.now() - started);
      if (left >= 12_000) {
        result = await provider
          .complete({ ...request, messages: check.messages(result.text), maxTokens, models: check.models, totalMs: left })
          .catch(() => (logEvent("ai.check_failed", { rid, feature }), result));
      }
    }
    await store.record(subject, usageBucket(feature), 1).catch(() => logEvent("ai.record_failed", { rid }));
    await track("ai", `${feature}:ok`);
    logEvent("ai.ok", { rid, feature, plan: subject.plan, model: result.model, ms: Date.now() - started, inChars: inputChars });
    return { status: 200, body: { text: result.text, model: result.model, remaining: decision.remaining, limit: decision.limit } };
  } catch (err) {
    const e = err instanceof AiError ? err : new AiError("unavailable", "AI is temporarily unavailable.");
    await track("ai", `${feature}:failed`);
    logEvent("ai.error", { rid, feature, code: e.code, ms: Date.now() - started });
    const status = e.code === "rate_limited" ? 429 : e.code === "bad_request" ? 400 : e.code === "not_configured" ? 503 : 502;
    return { status, body: { error: e.code, message: e.message }, headers: e.retryAfterSeconds ? { "Retry-After": String(e.retryAfterSeconds) } : undefined };
  }
}

/** Remaining requests today for the status endpoint. */
export async function aiStatus(headers: Headers) {
  const session = await getSession();
  const { getEntitlements } = await import("@/lib/plans/entitlements");
  const { startOfUtcDay } = await import("@/lib/plans/quota");
  const ent = getEntitlements(session.plan);
  const subject: Subject = { userId: session.userId, anonKey: session.userId ? null : anonymousKey(headers, process.env.ANON_KEY_SALT), plan: session.plan };
  let used = 0;
  try {
    used = await usageStore().count(subject, "ai", startOfUtcDay());
  } catch {
    /* status is best-effort */
  }
  return {
    configured: getAiProvider().configured,
    plan: session.plan,
    signedIn: Boolean(session.userId),
    limit: ent.aiRequestsPerDay,
    remaining: Math.max(0, ent.aiRequestsPerDay - used),
    maxInputChars: ent.aiMaxInputChars,
    examAi: ent.features.examAi,
  };
}
