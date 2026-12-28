"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { useLocale } from "@/i18n/provider";
import { OtpLogin } from "./otp-login";

/** Sign in / Create account, both with an emailed code. Lands on the dashboard when done. */
export function LoginForm({ initial = "signin" }: { initial?: "signin" | "signup" }) {
  const locale = useLocale();
  const tx = useTx();
  const [mode, setMode] = useState<"signin" | "signup">(initial);
  return (
    <div className="space-y-5">
      <Segmented
        label={tx("Account")}
        value={mode}
        onChange={setMode}
        options={[
          { value: "signin", label: tx("Sign in") },
          { value: "signup", label: tx("Create account") },
        ]}
      />
      {/* key: switching tabs starts the form fresh */}
      {/* A full load on purpose: the server has to see the new session cookie. */}
      {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
      <OtpLogin key={mode} mode={mode} onSwitch={() => setMode("signup")} onSignedIn={() => window.location.assign(`/${locale}/dashboard`)} />
    </div>
  );
}
