/**
 * Model fallback: try each configured model in order and move on when one is rate limited,
 * missing or failing upstream. Client errors (400) stop immediately — another model won't fix them.
 */
import { AiError, type CompletionResult } from "./types";

/**
 * Some models now and then answer in Chinese although nothing in the request is Chinese. Such an answer is
 * treated like a failed one, so the next model gets a try.
 */
export function answeredInUnaskedChinese(request: string, answer: string): boolean {
  if (/\p{Script=Han}|chinese|mandarin|cantonese|japanese|китай|япон|չինարեն|ճապոներեն/iu.test(request)) return false;
  const han = answer.match(/\p{Script=Han}/gu)?.length ?? 0;
  const letters = answer.match(/\p{L}/gu)?.length ?? 0;
  return han > 8 && han > letters * 0.15;
}

export function parseModelList(raw: string | undefined, fallback: readonly string[] = []): string[] {
  const list = (raw ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter((m) => /^[a-z0-9._\-/:]+$/i.test(m));
  return [...new Set(list.length ? list : fallback)];
}

export function shouldTryNextModel(status: number): boolean {
  // 402/403/404: this model is no longer free, allowed or listed. Another one may be.
  return [402, 403, 404, 408, 429].includes(status) || status >= 500;
}

export interface AttemptError {
  model: string;
  status: number;
  retryAfterSeconds?: number;
  /** The account's free requests for the day are gone, so no other free model will answer. */
  dailyLimit?: boolean;
}

export const DAILY_LIMIT_MESSAGE = "Today's free AI limit is used up. It resets at 00:00 UTC.";

const secondsToUtcMidnight = (now = Date.now()) => 86_400 - (Math.floor(now / 1000) % 86_400);

export async function withModelFallback(
  models: readonly string[],
  attempt: (model: string) => Promise<CompletionResult | AttemptError>,
): Promise<CompletionResult> {
  if (models.length === 0) throw new AiError("not_configured", "No AI model is configured.");
  const failures: AttemptError[] = [];
  for (const model of models) {
    const res = await attempt(model);
    if ("text" in res) return res;
    // Every failed attempt also counts against the daily limit, so stop here.
    if (res.dailyLimit) throw new AiError("rate_limited", DAILY_LIMIT_MESSAGE, secondsToUtcMidnight());
    failures.push(res);
    if (!shouldTryNextModel(res.status)) {
      throw new AiError("bad_request", "The AI request was rejected. Try shortening or rephrasing your text.");
    }
  }
  const allRateLimited = failures.every((f) => f.status === 429);
  if (allRateLimited) {
    const retry = Math.max(0, ...failures.map((f) => f.retryAfterSeconds ?? 0)) || undefined;
    throw new AiError("rate_limited", "AI models are busy right now. Please try again in a minute.", retry);
  }
  throw new AiError("unavailable", "AI is temporarily unavailable. Please try again later.");
}
