"use client";

import { useEffect, useId, useState } from "react";
import { Button, Field, Input, Notice } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { useT } from "@/i18n/provider";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

type Step = "email" | "code";

const COOLDOWN = 45;

/** Sign in with a one-time code sent by email: no password, no link to click, works inside any page. */
export function OtpLogin({ onSignedIn }: { onSignedIn: () => void }) {
  const l = useT().app.login;
  const tx = useTx();
  const id = useId();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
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
    const { error: e } = await sb.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
    setBusy(false);
    if (e) {
      setError(e.status === 429 ? tx("Too many emails were requested. Wait a minute and try again.") : l.fail);
      return;
    }
    setStep("code");
    setCode("");
    setWait(COOLDOWN);
  };

  const verify = async () => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    setBusy(true);
    setError(null);
    const { error: e } = await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (e) return setError(tx("That code is wrong or has expired. Check the email, or send a new code."));
    onSignedIn();
  };

  if (step === "email") {
    return (
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <Field label={l.email} htmlFor={id}>
          <Input id={id} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Button type="submit" className="w-full" loading={busy} disabled={!email.includes("@")}>
          {tx("Email me a code")}
        </Button>
        <p className="text-xs text-muted">{tx("No password needed. New here? An account is created the first time you enter a code.")}</p>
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
        <Input id={id} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="text-center text-xl tracking-[0.4em]" />
      </Field>
      <Button type="submit" className="w-full" loading={busy} disabled={code.length < 6}>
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
