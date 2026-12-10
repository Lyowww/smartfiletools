"use client";

import type { User, VerifyOtpParams } from "@supabase/supabase-js";
import { useEffect, useId, useState } from "react";
import { Button, Field, Input, Notice } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { useLocale, useT } from "@/i18n/provider";
import { isNewUser, trackSignup } from "@/lib/gtag";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

type Step = "email" | "code";

const COOLDOWN = 45;

/** Sign in with a one-time code sent by email: no password, no link to click, works inside any page. */
export function OtpLogin({ onSignedIn, mode = "signup", onSwitch }: { onSignedIn: () => void; mode?: "signin" | "signup"; onSwitch?: () => void }) {
  const l = useT().app.login;
  const tx = useTx();
  const locale = useLocale();
  const id = useId();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);
  const [own, setOwn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async () => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    setBusy(true);
    setError(null);
    setMissing(false);
    const res = await fetch("/api/auth/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), mode, locale }) }).catch(() => null);
    if (res && res.status !== 501) {
      const j = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } };
      setBusy(false);
      if (!res.ok) {
        if (j.error?.code === "no_account") return setMissing(true);
        return setError(j.error?.code === "rate_limited" ? tx("Too many emails were requested. Wait a minute and try again.") : tx(j.error?.message ?? l.fail));
      }
    } else {
      // No mail service on this server: use Supabase's own email.
      const { error: e } = await sb.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: mode === "signup" } });
      setBusy(false);
      if (e) {
        if (mode === "signin" && (e.code === "otp_disabled" || /signups? not allowed/i.test(e.message))) return setMissing(true);
        return setError(e.status === 429 ? tx("Too many emails were requested. Wait a minute and try again.") : l.fail);
      }
    }
    setOwn(Boolean(res && res.status !== 501));
    setStep("code");
    setCode("");
    setWait(COOLDOWN);
  };

  const verify = async () => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    setBusy(true);
    setError(null);
    let failure = tx("That code is wrong or has expired. Check the email, or send a new code.");
    let ok = false;
    let user: User | null = null;
    const redeem = async (params: VerifyOtpParams) => {
      const { data, error: e } = await sb.auth.verifyOtp(params);
      user = e ? null : data.user;
      return !e;
    };
    if (own) {
      // Our own 4-digit code: the server checks it, then Supabase turns its one-time token into a session.
      const r = await fetch("/api/auth/otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), code }) }).catch(() => null);
      const j = (await r?.json().catch(() => ({}))) as { token_hash?: string; error?: { message?: string } } | undefined;
      if (r?.ok && j?.token_hash) ok = await redeem({ token_hash: j.token_hash, type: "email" });
      else if (j?.error?.message) failure = tx(j.error.message);
    } else {
      ok = await redeem({ email: email.trim(), token: code.trim(), type: "email" });
    }
    // Only for the sign-in that created the account. Awaited, because onSignedIn may leave the page.
    const created = user as User | null; // assigned inside redeem, which TypeScript can't follow
    if (created && isNewUser(created)) await trackSignup(created.id);
    setBusy(false);
    if (!ok) return setError(failure);
    const given = name.trim().slice(0, 120);
    if (mode === "signup" && given) await sb.from("profiles").update({ display_name: given }).not("id", "is", null);
    onSignedIn();
  };

  if (step === "email") {
    return (
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        {mode === "signup" && (
          <Field label={tx("Your name (optional)")} htmlFor={id + "n"}>
            <Input id={id + "n"} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        <Field label={l.email} htmlFor={id}>
          <Input id={id} type="email" required autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setMissing(false); }} />
        </Field>
        <Button type="submit" className="w-full" loading={busy} disabled={!email.includes("@")}>
          {tx(mode === "signup" ? "Create account" : "Email me a code")}
        </Button>
        <p className="text-xs text-muted">{tx("No password needed. We email you a code each time.")}</p>
        {missing && (
          <Notice tone="warning" title={tx("No account with this email yet")}>
            {onSwitch ? (
              <button type="button" className="underline" onClick={onSwitch}>
                {tx("Create an account instead")}
              </button>
            ) : null}
          </Notice>
        )}
        {error && <Notice tone="error">{error}</Notice>}
      </form>
    );
  }

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void verify(); }}>
      <Notice tone="success" title={tx("Check your email")}>
        {tx("We sent a code to {email}. It can take a minute, and may land in spam.", { email: email.trim() })}
      </Notice>
      <Field label={tx("Code")} htmlFor={id}>
        <Input id={id} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4,10}" maxLength={10} required autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="text-center text-xl tracking-[0.4em]" />
      </Field>
      <Button type="submit" className="w-full" loading={busy} disabled={code.length < 4}>
        {tx("Sign in")}
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex justify-between text-xs">
        <button type="button" className="underline" onClick={() => { setStep("email"); setError(null); }}>
          {tx("Use another email")}
        </button>
        <button type="button" className="underline disabled:no-underline disabled:opacity-50" disabled={wait > 0 || busy} onClick={() => void send()}>
          {wait > 0 ? tx("Send again in {s}s", { s: wait }) : tx("Send a new code")}
        </button>
      </div>
    </form>
  );
}
