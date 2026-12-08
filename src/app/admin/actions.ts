"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminPassword, createSession, passwordMatches, SESSION_SECONDS, validSession } from "@/lib/admin/auth";
import { getKeyStore } from "@/lib/api/keys";
import { MemoryRateLimiter } from "@/lib/security/rate-limit";
import { anonymousKey } from "@/lib/security/request";

const attempts = new MemoryRateLimiter(5, 60_000);

export async function signIn(form: FormData) {
  const password = adminPassword();
  if (!password) redirect("/admin");
  const key = anonymousKey(await headers(), process.env.ANON_KEY_SALT);
  if (!(await attempts.hit(key)).allowed) redirect("/admin?error=wait");
  if (!passwordMatches(String(form.get("password") ?? ""), password)) redirect("/admin?error=password");
  (await cookies()).set(ADMIN_COOKIE, createSession(password), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: SESSION_SECONDS });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function revokeApiKey(form: FormData) {
  // A server action is a public endpoint, so the session is checked here too.
  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value, adminPassword())) redirect("/admin");
  const hash = String(form.get("hash") ?? "");
  if (/^[a-f0-9]{64}$/.test(hash)) await getKeyStore()?.revoke(hash);
  redirect("/admin");
}
