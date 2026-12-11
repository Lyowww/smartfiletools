import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/tools/dashboard/login-form";
import { RobotIcon } from "@/components/helper/robot-icon";
import { GlassCard, Notice } from "@/components/ui/primitives";
import { designStrings } from "@/i18n/design-pages";
import { fmt, getDict } from "@/i18n/dictionaries";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";
import { resolveLocale } from "@/lib/seo/tool-route";
import { getSession, supabaseConfigured } from "@/lib/supabase/server";
import { localePath } from "@/i18n/config";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; mode?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getDict(await resolveLocale(params));
  return { title: t.app.login.title, robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const l = getDict(locale).app.login;
  const { error, mode } = await searchParams;
  if ((await getSession()).userId) redirect(localePath(locale, "/dashboard"));
  return (
    <div className="mx-auto max-w-md py-6 sm:py-12">
      <GlassCard strong className="space-y-6 p-7 sm:p-9">
        <header className="flex flex-col items-center gap-4 text-center">
          <RobotIcon happy className="size-20 animate-float" />
          <h1 className="text-3xl font-semibold tracking-tight">{l.title}</h1>
          <p className="text-muted">{l.lead}</p>
        </header>
        {error && <Notice tone="error">{l.error}</Notice>}
        {supabaseConfigured ? <LoginForm initial={mode === "signup" ? "signup" : "signin"} /> : <p className="text-center text-sm text-muted">{l.disabled}</p>}
      </GlassCard>
      <ul className="mt-4 grid gap-2 text-center text-xs text-muted sm:grid-cols-3">
        {designStrings(locale).login.perks.map((perk) => (
          <li key={perk} className="glass rounded-2xl px-3 py-3">{fmt(perk, { n: PLAN_ENTITLEMENTS.free.aiRequestsPerDay })}</li>
        ))}
      </ul>
    </div>
  );
}
