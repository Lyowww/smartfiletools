import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MySites } from "@/components/tools/sites/my-sites";
import { DashboardOverview } from "@/components/tools/dashboard/overview";
import { RecentActivity } from "@/components/tools/dashboard/recent-activity";
import { SavedDocuments } from "@/components/tools/dashboard/saved-documents";
import { GlassCard } from "@/components/ui/primitives";
import { localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { resolveLocale, type LocaleParams } from "@/lib/seo/tool-route";
import { getSession, getSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";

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

  if (!session.userId) {
    // Only reachable when accounts aren't configured on this deployment.
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">{d.title}</h1>
        <GlassCard className="p-5 text-sm text-muted">{d.noAccounts}</GlassCard>
        <RecentActivity />
      </div>
    );
  }
  const sb = await getSupabaseServer();
  const { data: profile } = (await sb?.from("profiles").select("display_name").eq("id", session.userId).maybeSingle()) ?? { data: null };

  return (
    <div className="space-y-6">
      <DashboardOverview email={session.email ?? ""} name={profile?.display_name ?? null} plan={session.plan} userId={session.userId} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MySites />
        <RecentActivity />
      </div>
      <SavedDocuments userId={session.userId} plan={session.plan} />
    </div>
  );
}
