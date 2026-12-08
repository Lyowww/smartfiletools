import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** The admin session is a signed expiry time; changing ADMIN_PASSWORD signs everyone out. */
export const ADMIN_COOKIE = "sft-admin";
export const SESSION_SECONDS = 7 * 86_400;

const sign = (expires: number, password: string) => createHmac("sha256", password).update(`sft-admin:${expires}`).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const passwordMatches = (given: string, password: string) => same(given, password);

export function createSession(password: string, now = Date.now()): string {
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  return `${expires}.${sign(expires, password)}`;
}

export function validSession(token: string | undefined, password: string | undefined, now = Date.now()): boolean {
  if (!token || !password) return false;
  const [expires, signature] = token.split(".");
  const at = Number(expires);
  return Number.isInteger(at) && at * 1000 > now && same(signature ?? "", sign(at, password));
}

/** Short passwords can be guessed, so the panel stays off. */
export const adminPassword = () => (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 10 ? process.env.ADMIN_PASSWORD : undefined);
