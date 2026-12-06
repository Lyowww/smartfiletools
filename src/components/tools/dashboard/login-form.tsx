"use client";

import { useId, useState } from "react";
import { Button, Field, Input, Notice } from "@/components/ui/primitives";
import { useLocale, useT } from "@/i18n/provider";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function LoginForm() {
  const t = useT();
  const l = t.app.login;
  const locale = useLocale();
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const sb = getSupabaseBrowser();
        if (!sb) return;
        setState("sending");
        const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}/dashboard` } });
        setState(error ? "error" : "sent");
      }}
    >
      <Field label={l.email} htmlFor={id}>
        <Input id={id} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Button type="submit" className="w-full" loading={state === "sending"} disabled={!email.includes("@")}>
        {l.send}
      </Button>
      {state === "sent" && <Notice tone="success" title={l.sentTitle}>{l.sentBody}</Notice>}
      {state === "error" && <Notice tone="error">{l.fail}</Notice>}
    </form>
  );
}
