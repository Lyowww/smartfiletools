import { createHash, randomInt, timingSafeEqual } from "node:crypto";

export const CODE_LENGTH = 4;
export const CODE_TTL_MINUTES = 10;

/** A random code like "0482". */
export function newCode(): string {
  return String(randomInt(0, 10 ** CODE_LENGTH)).padStart(CODE_LENGTH, "0");
}

/** Only this hash is stored, never the code. The secret keeps a leaked table from being brute-forced offline. */
export function hashCode(email: string, code: string, secret: string): string {
  return createHash("sha256").update(`${secret}:${email.toLowerCase()}:${code}`).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  return a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
