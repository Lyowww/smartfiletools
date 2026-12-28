export type ContentPart = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | ContentPart[];
}

/** A message without pictures, which is what most features send. */
export type TextMessage = ChatMessage & { content: string };

export interface CompletionRequest {
  messages: ChatMessage[];
  maxTokens: number;
  temperature?: number;
  /** Rejects an unusable answer (cut off, wrong format) so the next model gets a try. */
  accept?: (text: string) => boolean;
  /** Models to try instead of the default ones, in order. */
  models?: readonly string[];
  /** Lets the model think before answering. Off unless set: it costs tokens and time. */
  reasoning?: "low" | "medium" | "high";
  /** Time for all attempts together. */
  totalMs?: number;
  /** An answer that ran out of tokens is treated as failed instead of being shown cut off. */
  wholeAnswer?: boolean;
}

export interface CompletionResult {
  text: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
}

export type AiErrorCode = "not_configured" | "rate_limited" | "unavailable" | "bad_request" | "timeout";

export class AiError extends Error {
  constructor(
    public readonly code: AiErrorCode,
    message: string,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AiError";
  }
}

export interface AiProvider {
  readonly configured: boolean;
  complete(req: CompletionRequest, signal?: AbortSignal): Promise<CompletionResult>;
}
