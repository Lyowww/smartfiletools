import type { Metadata } from "next";
import { LoginForm } from "@/components/tools/dashboard/login-form";
import { GlassCard, Notice } from "@/components/ui/primitives";
import { getDict } from "@/i18n/dictionaries";
import { resolveLocale } from "@/lib/seo/tool-route";
import { supabaseConfigured } from "@/lib/supabase/server";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getDict(await resolveLocale(params));
  return { title: t.app.login.title, robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: Props) {
  const l = getDict(await resolveLocale(params)).app.login;
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <header className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">{l.title}</h1>
        <p className="text-muted">{l.lead}</p>
      </header>
      {error && <Notice tone="error">{l.error}</Notice>}
      <GlassCard strong className="p-6">
        {supabaseConfigured ? <LoginForm /> : <p className="text-sm text-muted">{l.disabled}</p>}
      </GlassCard>
    </div>
  );
}
