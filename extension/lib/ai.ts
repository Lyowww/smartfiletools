import { SITE_ORIGIN } from "./config";
import { FriendlyError, fromException, fromResponse } from "./errors";

export type AiTask = "improve" | "rewrite" | "translate" | "summarize" | "explain" | "extract" | "humanize" | "detect" | "ask";
export type AiLanguage = "auto" | "English" | "Armenian" | "Russian";

/** Calls the site's keyless AI endpoint. Anonymous visitors have a small daily allowance (set by the server). */
export async function runAssistant(text: string, task: AiTask, language: AiLanguage, question?: string): Promise<{ text: string; remaining?: number }> {
  try {
    const res = await fetch(`${SITE_ORIGIN}/api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feature: "assistant", task, text, language, question }),
    });
    const body = (await res.json().catch(() => null)) as { text?: string; remaining?: number; error?: string } | null;
    if (!res.ok || typeof body?.text !== "string") throw fromResponse(res.status, body);
    return { text: body.text, remaining: body.remaining };
  } catch (err) {
    throw err instanceof FriendlyError ? err : fromException(err);
  }
}
