/**
 * Quota decisions. Pure logic over a UsageStore so it can be tested without a database.
 */
import { AI_FEATURE_GATE, can, getEntitlements, HELPER_PER_DAY, HELPER_PER_VISITOR_PER_DAY, maxInputChars, usageBucket, type AiFeature, type PlanId } from "./entitlements";

export interface Subject {
  /** Supabase user id, or null for anonymous visitors. */
  userId: string | null;
  /** Stable anonymous key (hashed IP + UA). Required when userId is null. */
  anonKey: string | null;
  plan: PlanId;
}

export interface UsageStore {
  /** Count units recorded for a subject + feature since `since`. */
  count(subject: Subject, feature: string, since: Date): Promise<number>;
  /** Count all AI units across every subject since `since` (global budget). */
  countGlobal(feature: string, since: Date): Promise<number>;
  record(subject: Subject, feature: string, units: number): Promise<void>;
}

export type QuotaDecision =
  | { allowed: true; remaining: number; limit: number }
  | { allowed: false; reason: "plan_required" | "daily_limit" | "global_limit" | "input_too_long"; limit: number; message: string };

export function startOfUtcDay(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function checkAiQuota(
  store: UsageStore,
  subject: Subject,
  feature: AiFeature,
  inputChars: number,
  opts: { globalDailyLimit: number; now?: Date },
): Promise<QuotaDecision> {
  const ent = getEntitlements(subject.plan);
  const gate = AI_FEATURE_GATE[feature];
  if (gate && !can(subject.plan, gate)) {
    return { allowed: false, reason: "plan_required", limit: 0, message: "This feature is part of SmartFileTools Pro." };
  }
  const maxChars = maxInputChars(subject.plan, feature);
  if (inputChars > maxChars) {
    return {
      allowed: false,
      reason: "input_too_long",
      limit: maxChars,
      message: `Your text is ${inputChars.toLocaleString("en-US")} characters; your plan allows ${maxChars.toLocaleString("en-US")} per request.`,
    };
  }
  const since = startOfUtcDay(opts.now);
  if (opts.globalDailyLimit > 0) {
    const global = (await store.countGlobal("ai", since)) + (await store.countGlobal("helper", since));
    if (global >= opts.globalDailyLimit) {
      return {
        allowed: false,
        reason: "global_limit",
        limit: opts.globalDailyLimit,
        message: "AI is at capacity for today. Your files and other tools still work. Please try AI again tomorrow.",
      };
    }
  }
  const bucket = usageBucket(feature);
  if (bucket === "helper" && (await store.countGlobal(bucket, since)) >= HELPER_PER_DAY) {
    return { allowed: false, reason: "global_limit", limit: HELPER_PER_DAY, message: "AI is at capacity for today. Your files and other tools still work. Please try AI again tomorrow." };
  }
  const limit = bucket === "helper" ? HELPER_PER_VISITOR_PER_DAY : ent.aiRequestsPerDay;
  const used = await store.count(subject, bucket, since);
  if (used >= limit) {
    return {
      allowed: false,
      reason: "daily_limit",
      limit,
      message:
        bucket === "helper"
          ? "Today's free AI limit is used up. It resets at 00:00 UTC."
          : subject.plan === "pro"
          ? "You've reached today's AI limit. It resets at 00:00 UTC."
          : `You've used all ${limit} free AI requests for today. They reset at 00:00 UTC.`,
    };
  }
  return { allowed: true, remaining: limit - used - 1, limit };
}
