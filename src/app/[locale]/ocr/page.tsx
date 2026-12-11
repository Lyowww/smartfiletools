import { OcrHub } from "@/components/marketing/ocr-hub";
import { hubMetadata } from "@/components/marketing/hub-metadata";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  return hubMetadata("ocr", await resolveLocale(params));
}

export default async function Page({ params }: LocaleParams) {
  return <OcrHub locale={await resolveLocale(params)} />;
}
