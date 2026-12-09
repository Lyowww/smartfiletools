"use client";

import { useLocale } from "@/i18n/provider";
import { OtpLogin } from "./otp-login";

export function LoginForm() {
  const locale = useLocale();
  // A full navigation so the server sees the new session cookie right away.
  return <OtpLogin onSignedIn={() => window.location.assign(`/${locale}/dashboard`)} />;
}
