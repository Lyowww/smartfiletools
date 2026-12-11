import { CreateHub } from "@/components/marketing/create-hub";
import { hubMetadata } from "@/components/marketing/hub-metadata";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  return hubMetadata("create", await resolveLocale(params));
}

export default async function Page({ params }: LocaleParams) {
  return <CreateHub locale={await resolveLocale(params)} />;
}
