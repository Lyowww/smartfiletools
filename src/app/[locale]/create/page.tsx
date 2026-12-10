import { hubMetadata, SectionHub } from "@/components/marketing/section-hub";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  return hubMetadata("create", await resolveLocale(params));
}

export default async function Page({ params }: LocaleParams) {
  return <SectionHub id="create" locale={await resolveLocale(params)} />;
}
