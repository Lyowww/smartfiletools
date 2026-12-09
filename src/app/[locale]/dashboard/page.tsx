import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MySites } from "@/components/tools/sites/my-sites";
import { RecentActivity } from "@/components/tools/dashboard/recent-activity";
import { SavedDocuments } from "@/components/tools/dashboard/saved-documents";
import { SignOutButton } from "@/components/tools/dashboard/sign-out";
import { Badge, GlassCard, LinkButton } from "@/components/ui/primitives";
import { localePath } from "@/i18n/config";
import { fmt, getDict } from "@/i18n/dictionaries";
import { resolveLocale, type LocaleParams } from "@/lib/seo/tool-route";
import { getEntitlements } from "@/lib/plans/entitlements";
import { getSession, supabaseConfigured } from "@/lib/supabase/server";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: getDict(await resolveLocale(params)).app.dash.title, robots: { index: false } };
}
export const dynamic = "force-dynamic";

export default async function DashboardPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const d = getDict(locale).app.dash;
  const session = await getSession();
  // The dashboard belongs to an account: visitors sign in or sign up first.
  if (supabaseConfigured && !session.userId) redirect(localePath(locale, "/login"));
  const ent = getEntitlements(session.plan);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{d.title}</h1>
          <p className="text-muted">{session.email ? fmt(d.signedAs, { email: session.email }) : d.anon}</p>
        </div>
        {session.userId ? <SignOutButton /> : supabaseConfigured ? <LinkButton href="/login">{d.signIn}</LinkButton> : null}
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{d.plan}</h2>
            <Badge tone={session.plan === "pro" ? "accent" : "neutral"}>{d.planNames[session.plan]}</Badge>
          </div>
          <dl className="space-y-2 text-sm">
            <Row k={d.aiPerDay} v={String(ent.aiRequestsPerDay)} />
            <Row k={d.maxFile} v={`${ent.maxFileMb} MB`} />
            <Row k={d.ocrPages} v={String(ent.ocrPagesPerJob)} />
            <Row k={d.examAi} v={d.included} />
          </dl>
        </GlassCard>
        <div className="lg:col-span-2">
          <RecentActivity />
        </div>
      </div>

      {session.userId && <MySites />}

      {session.userId ? (
        <SavedDocuments userId={session.userId} plan={session.plan} />
      ) : (
        <GlassCard className="p-5 text-sm text-muted">
          {supabaseConfigured
            ? d.signInSave
            : d.noAccounts}
        </GlassCard>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
