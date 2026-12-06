import "server-only";
import { getAiProvider, OpenRouterProvider } from "@/lib/ai/openrouter";
import { parseModelList } from "@/lib/ai/fallback";
import { AiError } from "@/lib/ai/types";
import { MemoryRateLimiter } from "@/lib/security/rate-limit";
import { anonymousKey, logEvent, requestId } from "@/lib/security/request";
import { getSession } from "@/lib/supabase/server";
import { buildTranslateMessages, hasRepetitionLoop, isGoodTranslation, parseSegments, type TranslateInput } from "./prompt";

/**
 * File translation sends many small requests, so it is metered by characters per day instead of by
 * request count. Budgets are held in memory (per server instance); use a shared store when scaling out.
 */
const DAILY_CHARS = Number(process.env.TRANSLATE_DAILY_CHARS ?? 150_000) || 150_000;
const GLOBAL_DAILY_CHARS = Number(process.env.TRANSLATE_GLOBAL_DAILY_CHARS ?? 4_000_000) || 4_000_000;
const burst = new MemoryRateLimiter(40, 60_000);

/** Translation models in order of preference. TRANSLATE_MODELS wins; otherwise multilingual-strong models go first. */
function modelOrder(): string[] {
  const explicit = parseModelList(process.env.TRANSLATE_MODELS);
  if (explicit.length) return explicit;
  const all = parseModelList(process.env.OPENROUTER_MODELS);
  // Largest models translate smaller languages best (measured on Armenian), then other multilingual families.
  const rank = (m: string) => (/ultra|550b|405b|opus|gpt-5/i.test(m) ? 0 : /gemma|llama|qwen|mistral|deepseek|gpt|claude/i.test(m) ? 1 : 2);
  return [...all].sort((a, b) => rank(a) - rank(b));
}

let cached: OpenRouterProvider[] | null = null;
function providers(): OpenRouterProvider[] {
  cached ??= modelOrder().slice(0, 3).map(
    (m) => new OpenRouterProvider({ apiKey: process.env.OPENROUTER_API_KEY, models: [m], siteUrl: process.env.NEXT_PUBLIC_SITE_URL, appName: "SmartFileTools", timeoutMs: 55_000 }),
  );
  return cached;
}

const day = () => new Date().toISOString().slice(0, 10);
const used = new Map<string, { day: string; chars: number }>();
let global = { day: day(), chars: 0 };

function budgetFor(key: string, signedIn: boolean) {
  const today = day();
  if (global.day !== today) global = { day: today, chars: 0 };
  const row = used.get(key);
  const chars = row && row.day === today ? row.chars : 0;
  const limit = signedIn ? DAILY_CHARS * 2 : DAILY_CHARS;
  return { chars, limit, remaining: Math.max(0, limit - chars) };
}

function charge(key: string, chars: number) {
  const today = day();
  const row = used.get(key);
  used.set(key, { day: today, chars: (row && row.day === today ? row.chars : 0) + chars });
  global.chars += chars;
  if (used.size > 20_000) for (const [k, v] of used) if (v.day !== today) used.delete(k);
}

async function subject(headers: Headers) {
  const session = await getSession();
  return { key: session.userId ? `u:${session.userId}` : `a:${anonymousKey(headers, process.env.ANON_KEY_SALT)}`, signedIn: Boolean(session.userId) };
}

export async function translateStatus(headers: Headers) {
  const s = await subject(headers);
  const b = budgetFor(s.key, s.signedIn);
  return { configured: getAiProvider().configured, dailyChars: b.limit, remainingChars: b.remaining };
}

export interface TranslateResult {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
}

export async function runTranslate(headers: Headers, input: TranslateInput): Promise<TranslateResult> {
  const rid = requestId();
  const provider = getAiProvider();
  if (!provider.configured) return { status: 503, body: { error: "not_configured", message: "AI isn't configured on this server yet." } };

  const s = await subject(headers);
  const rl = await burst.hit(s.key);
  if (!rl.allowed) return { status: 429, body: { error: "rate_limited", message: "You're going a bit fast. Please wait a moment." }, headers: { "Retry-After": String(rl.retryAfterSeconds) } };

  const chars = input.items.reduce((n, t) => n + t.length, 0);
  const b = budgetFor(s.key, s.signedIn);
  if (chars > b.remaining) return { status: 429, body: { error: "daily_limit", message: "You've used today's free translation allowance. It resets every day.", remainingChars: b.remaining } };
  if (global.chars + chars > GLOBAL_DAILY_CHARS) return { status: 429, body: { error: "global_limit", message: "Translation is at capacity for today. Your files and other tools still work — please try again tomorrow." } };

  const started = Date.now();
  try {
    const n = input.items.length;
    const best: (string | null)[] = Array.from({ length: n }, () => null);
    const fallback: (string | null)[] = Array.from({ length: n }, () => null);
    let pending = input.items.map((_, i) => i);
    let usedModel = "";
    let lastError: unknown = null;

    for (const provider of providers()) {
      if (pending.length === 0) break;
      const items = pending.map((i) => input.items[i]!);
      const maxTokens = Math.min(8000, Math.ceil(items.reduce((c, t) => c + t.length, 0) * 1.6) + 300);
      try {
        const res = await provider.complete({ messages: buildTranslateMessages({ ...input, items }), maxTokens, temperature: 0.2 });
        const parsed = parseSegments(res.text, items.length);
        const still: number[] = [];
        pending.forEach((idx, k) => {
          const v = parsed[k] ?? null;
          if (isGoodTranslation(input.items[idx]!, v, input.target)) {
            best[idx] = v;
            usedModel = res.model;
          } else {
            if (v && !hasRepetitionLoop(v)) fallback[idx] ??= v;
            still.push(idx);
          }
        });
        pending = still;
      } catch (err) {
        lastError = err;
      }
    }
    if (pending.length === input.items.length && lastError) throw lastError;

    // Anything still failing the quality gate keeps the best usable attempt and is reported as "flagged".
    const flagged = pending.length;
    pending.forEach((idx) => {
      best[idx] = fallback[idx] ?? null;
    });
    charge(s.key, chars);
    logEvent("translate.ok", { rid, chars, items: n, flagged, missing: best.filter((v) => v === null).length, model: usedModel, ms: Date.now() - started });
    return { status: 200, body: { items: best, flagged, model: usedModel, remainingChars: Math.max(0, b.remaining - chars) } };
  } catch (err) {
    const e = err instanceof AiError ? err : new AiError("unavailable", "AI is temporarily unavailable.");
    logEvent("translate.error", { rid, code: e.code, ms: Date.now() - started });
    const status = e.code === "rate_limited" ? 429 : e.code === "not_configured" ? 503 : 502;
    return { status, body: { error: e.code, message: e.message }, headers: e.retryAfterSeconds ? { "Retry-After": String(e.retryAfterSeconds) } : undefined };
  }
}
