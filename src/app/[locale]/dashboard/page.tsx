import type { Metadata } from "next";
import { DashboardOverview } from "@/components/tools/dashboard/overview";
import { getDict } from "@/i18n/dictionaries";
import { resolveLocale, type LocaleParams } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: getDict(await resolveLocale(params)).app.dash.title, robots: { index: false } };
}

export default function DashboardPage() {
  return <DashboardOverview />;
}
