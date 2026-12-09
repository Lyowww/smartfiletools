import { NextResponse } from "next/server";
import { hashCode } from "@/lib/auth/otp-code";
import { EMAIL_SHAPE } from "@/lib/auth/otp-mail";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const err = (code: string, message: string, status: number) => NextResponse.json({ error: { code, message } }, { status });

/**
 * Checks the code (5 wrong guesses destroys it) and, if right, returns a one-time `token_hash`.
 * The browser exchanges it with supabase.auth.verifyOtp, which sets the session cookie.
 */
export async function POST(req: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) return err("no_mailer", "Sign-in isn't set up.", 501);
  const body = (await req.json().catch(() => null)) as { email?: string; code?: string } | null;
  const email = (body?.email ?? "").trim().toLowerCase();
  const code = (body?.code ?? "").trim();
  if (!EMAIL_SHAPE.test(email) || !/^\d{4}$/.test(code)) return err("bad_request", "Enter the 4-digit code from the email.", 400);

  const r = await admin.rpc("otp_attempt", { p_email: email, p_hash: hashCode(email, code, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "") });
  if (r.error) return err("db", "Sign-in isn't ready yet. The database setup is incomplete.", 500);
  if (r.data === "locked") return err("locked", "Too many wrong codes. Request a new one.", 429);
  if (r.data === "expired") return err("expired", "That code has expired. Request a new one.", 400);
  if (r.data !== "ok") return err("wrong", "That code is wrong.", 400);

  const link = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const token = link.data?.properties?.hashed_token;
  if (link.error || !token) return err("generate", "Could not finish signing in. Try again.", 500);
  return NextResponse.json({ token_hash: token });
}
