import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/tools/dashboard/login-form";
import { GlassCard, Notice } from "@/components/ui/primitives";
import { getDict } from "@/i18n/dictionaries";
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
    <div className="mx-auto max-w-md space-y-6 py-6">
      <header className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">{l.title}</h1>
        <p className="text-muted">{l.lead}</p>
      </header>
      {error && <Notice tone="error">{l.error}</Notice>}
      <GlassCard strong className="p-6">
        {supabaseConfigured ? <LoginForm initial={mode === "signup" ? "signup" : "signin"} /> : <p className="text-sm text-muted">{l.disabled}</p>}
      </GlassCard>
    </div>
  );
}
