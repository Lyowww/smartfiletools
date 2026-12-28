/**
 * OpenRouter adapter. SERVER ONLY — reads the API key from process.env and must never be
 * imported from client components.
 */
import { answeredInUnaskedChinese, withModelFallback, type AttemptError } from "./fallback";
import { AI_ATTEMPTS, PROVIDER_RULES } from "./models";
import { AiError, type AiProvider, type CompletionRequest, type CompletionResult } from "./types";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

interface OpenRouterOptions {
  apiKey: string | undefined;
  models: string[];
  siteUrl?: string;
  appName?: string;
  timeoutMs?: number;
  /** Time for all models together, so fallbacks fit inside the request limit of the host. */
  totalMs?: number;
  fetchImpl?: typeof fetch;
}

interface OpenRouterResponse {
  model?: string;
  choices?: { message?: { content?: string | null }; finish_reason?: string }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string; code?: number };
}

export class OpenRouterProvider implements AiProvider {
  constructor(private readonly opts: OpenRouterOptions) {}

  get configured() {
    return Boolean(this.opts.apiKey) && this.opts.models.length > 0;
  }

  async complete(req: CompletionRequest, signal?: AbortSignal): Promise<CompletionResult> {
    if (!this.configured) throw new AiError("not_configured", "AI is not configured on this server.");
    const doFetch = this.opts.fetchImpl ?? fetch;
    const deadline = Date.now() + (req.totalMs ?? this.opts.totalMs ?? 55_000);
    const models = req.models ?? this.opts.models;
    // Text inside a picture can't be checked for Chinese, so pictures skip that check.
    const hasImage = req.messages.some((m) => Array.isArray(m.content) && m.content.some((p) => p.type === "image_url"));
    const requestText = req.messages.map((m) => (typeof m.content === "string" ? m.content : m.content.map((p) => (p.type === "text" ? p.text : "")).join("\n"))).join("\n");
    return withModelFallback(models, async (model): Promise<CompletionResult | AttemptError> => {
      const left = deadline - Date.now();
      if (left < 2_000) return { model, status: 408 };
      const controller = new AbortController();
      // A hanging model must leave time for another one.
      const share = models.length > 1 && model !== models.at(-1) ? 32_000 : left;
      const timer = setTimeout(() => controller.abort(), Math.min(this.opts.timeoutMs ?? 45_000, share, left));
      const onAbort = () => controller.abort();
      signal?.addEventListener("abort", onAbort);
      try {
        const res = await doFetch(ENDPOINT, {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${this.opts.apiKey}`,
            "Content-Type": "application/json",
            ...(this.opts.siteUrl ? { "HTTP-Referer": this.opts.siteUrl } : {}),
            ...(this.opts.appName ? { "X-Title": this.opts.appName } : {}),
          },
          body: JSON.stringify({
            model,
            messages: req.messages,
            max_tokens: req.maxTokens,
            temperature: req.temperature ?? 0.4,
            // Reasoning models otherwise spend the whole token budget thinking and return empty content.
            reasoning: req.reasoning ? { effort: req.reasoning } : { enabled: false },
            provider: PROVIDER_RULES,
          }),
        });
        if (!res.ok) {
          const retry = Number(res.headers.get("retry-after"));
          // The key's own daily spending limit is reached: trying again can't help.
          const dailyLimit = (res.status === 402 || res.status === 403) && /key limit|limit exceeded/i.test(await res.text().catch(() => ""));
          return { model, status: res.status, dailyLimit, retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? retry : undefined };
        }
        const json = (await res.json()) as OpenRouterResponse;
        const text = json.choices?.[0]?.message?.content?.trim();
        if (json.error || !text) return { model, status: json.error?.code ?? 502 };
        if (!hasImage && answeredInUnaskedChinese(requestText, text)) return { model, status: 502 };
        if (req.wholeAnswer && json.choices?.[0]?.finish_reason === "length") return { model, status: 502 };
        if (req.accept && !req.accept(text)) return { model, status: 502 };
        return {
          text,
          model: json.model ?? model,
          promptTokens: json.usage?.prompt_tokens,
          completionTokens: json.usage?.completion_tokens,
        };
      } catch (err) {
        if (signal?.aborted) throw new AiError("timeout", "The request was cancelled.");
        const aborted = err instanceof Error && err.name === "AbortError";
        return { model, status: aborted ? 408 : 503 };
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
      }
    });
  }
}

let cached: OpenRouterProvider | null = null;

export function getAiProvider(): OpenRouterProvider {
  cached ??= new OpenRouterProvider({
    apiKey: process.env.OPENROUTER_API_KEY,
    models: [...AI_ATTEMPTS],
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    appName: "SmartFileTools",
    timeoutMs: Number(process.env.OPENROUTER_TIMEOUT_MS) || 45_000,
  });
  return cached;
}
