import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/tools/dashboard/shell";
import { localePath } from "@/i18n/config";
import { resolveLocale, type LocaleParams } from "@/lib/seo/tool-route";
import { getIdentity, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The dashboard belongs to an account. Identity comes from the session token alone, so this is instant. */
export default async function DashboardLayout({ children, params }: { children: ReactNode } & LocaleParams) {
  const locale = await resolveLocale(params);
  const who = await getIdentity();
  if (!who) {
    if (supabaseConfigured) redirect(localePath(locale, "/login"));
    return <div className="mx-auto max-w-xl py-10 text-center text-muted">Accounts aren&apos;t enabled on this deployment yet. Every tool still works without signing in.</div>;
  }
  return (
    <DashboardShell userId={who.userId} email={who.email ?? ""}>
      {children}
    </DashboardShell>
  );
}
