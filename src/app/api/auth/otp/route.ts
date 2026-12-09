import { NextResponse } from "next/server";
import { EMAIL_SHAPE, otpAllowed, otpMail, type MailLocale } from "@/lib/auth/otp-mail";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.MAIL_FROM ?? "SmartFileTools <noreply@smartfiletools.app>";

const err = (code: string, message: string, status: number) => NextResponse.json({ error: { code, message } }, { status });

/**
 * Sends a sign-in code from our own address. The code comes from Supabase (admin generateLink) and goes only
 * into the email, never into this response. The browser then confirms it with verifyOtp.
 * 501 "no_mailer" tells the page to fall back to Supabase's own email.
 */
export async function POST(req: Request) {
  const admin = getSupabaseAdmin();
  if (!KEY || !admin) return err("no_mailer", "Email sending isn't set up.", 501);

  const body = (await req.json().catch(() => null)) as { email?: string; mode?: string; locale?: string } | null;
  const email = (body?.email ?? "").trim().toLowerCase();
  if (!EMAIL_SHAPE.test(email) || email.length > 320) return err("bad_email", "That email address doesn't look right.", 400);
  const mode = body?.mode === "signin" ? "signin" : "signup";
  const locale: MailLocale = body?.locale === "ru" || body?.locale === "hy" ? body.locale : "en";
  const ip = (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "").trim().slice(0, 64) || null;

  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const [last, byEmail, byIp] = await Promise.all([
    admin.from("otp_log").select("created_at").eq("email", email).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("otp_log").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", hourAgo),
    ip ? admin.from("otp_log").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", hourAgo) : Promise.resolve({ count: 0 }),
  ]);
  const verdict = otpAllowed({
    lastForEmailAgeSeconds: last.data ? (Date.now() - new Date(last.data.created_at as string).getTime()) / 1000 : null,
    emailInHour: byEmail.count ?? 0,
    ipInHour: byIp.count ?? 0,
  });
  if (verdict !== "ok") return err("rate_limited", "Too many codes were requested. Wait a minute and try again.", 429);

  const exists = await admin.rpc("auth_user_exists", { p_email: email });
  if (exists.error) return err("db", "Sign-in isn't ready yet. The database setup is incomplete.", 500);
  if (mode === "signin" && !exists.data) return err("no_account", "No account with this email.", 404);

  const link = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const code = link.data?.properties?.email_otp;
  if (link.error || !code) return err("generate", "Could not create a code. Try again.", 500);

  const mail = otpMail(code, locale);
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [email], subject: mail.subject, html: mail.html, text: mail.text }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  if (!sent?.ok) return err("send", "The email could not be sent. Try again in a moment.", 502);

  await admin.from("otp_log").insert({ email, ip });
  return NextResponse.json({ ok: true });
}
