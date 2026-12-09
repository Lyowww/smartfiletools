import type { Key } from "./i18n";

export class FriendlyError extends Error {
  constructor(public key: Key, public vars?: Record<string, string | number>) {
    super(key);
  }
}

/** Turns a failed fetch or a server error body into one of our messages. */
export function fromResponse(status: number, body: { error?: string; limit?: number } | null): FriendlyError {
  const code = body?.error;
  if (code === "input_too_long" || status === 413) return new FriendlyError("errTooLong");
  if (code === "daily_limit" || code === "global_limit") return new FriendlyError("errDaily");
  if (code === "rate_limited" || status === 429) return new FriendlyError("errRate");
  return new FriendlyError("errGeneric");
}

export const fromException = (err: unknown): FriendlyError => {
  if (err instanceof FriendlyError) return err;
  if (typeof navigator !== "undefined" && !navigator.onLine) return new FriendlyError("errOffline");
  if (err instanceof TypeError) return new FriendlyError("errOffline");
  return new FriendlyError("errGeneric");
};
