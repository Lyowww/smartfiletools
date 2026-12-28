import { hubMetadata } from "@/components/marketing/hub-metadata";
import { WebsitesHub } from "@/components/marketing/websites-hub";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  return hubMetadata("websites", await resolveLocale(params));
}

export default async function Page({ params }: LocaleParams) {
  return <WebsitesHub locale={await resolveLocale(params)} />;
}
