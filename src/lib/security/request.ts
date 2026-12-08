/**
 * Request helpers for route handlers. SERVER ONLY.
 */
import { createHash, randomUUID } from "node:crypto";

/** Client IP as reported by Vercel's proxy headers. Never trust it for auth, only for throttling. */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "0.0.0.0";
}

/** Stable, non-reversible anonymous key (salted hash). Raw IPs are never stored. */
export function anonymousKey(headers: Headers, salt: string | undefined): string {
  const ua = headers.get("user-agent") ?? "";
  return createHash("sha256").update(`${salt ?? "dev-salt"}|${clientIp(headers)}|${ua.slice(0, 200)}`).digest("hex").slice(0, 32);
}

/** Like anonymousKey but from the address alone, for limits a changed browser name must not reset. */
export function addressKey(headers: Headers, salt: string | undefined): string {
  return createHash("sha256").update(`${salt ?? "dev-salt"}|${clientIp(headers)}`).digest("hex").slice(0, 32);
}

export const requestId = () => randomUUID();

/** Log metadata only — never document text or AI prompts. */
export function logEvent(event: string, data: Record<string, string | number | boolean | null | undefined>) {
  console.info(JSON.stringify({ event, at: new Date().toISOString(), ...data }));
}
