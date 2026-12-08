export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompletionRequest {
  messages: ChatMessage[];
  maxTokens: number;
  temperature?: number;
  /** Rejects an unusable answer (cut off, wrong format) so the next model gets a try. */
  accept?: (text: string) => boolean;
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
