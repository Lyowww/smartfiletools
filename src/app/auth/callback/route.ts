import { NextResponse } from "next/server";
import { isNewUser, SIGNUP_COOKIE } from "@/lib/gtag";
import { getSupabaseServer } from "@/lib/supabase/server";

/** Exchanges the magic-link / OAuth code for a session cookie, then returns to a same-origin path. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const sb = await getSupabaseServer();
  if (sb && code) {
    const { data, error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      const res = NextResponse.redirect(new URL(safeNext, url.origin));
      // A new account: tell the next page to report the registration (see lib/gtag.ts).
      if (data.user && isNewUser(data.user)) res.cookies.set(SIGNUP_COOKIE, data.user.id, { path: "/", maxAge: 600, sameSite: "lax" });
      return res;
    }
  }
  return NextResponse.redirect(new URL("/login?error=auth", url.origin));
}
