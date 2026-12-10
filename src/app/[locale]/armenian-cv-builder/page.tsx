import { notFound } from "next/navigation";
import { CvLandingPage } from "@/components/cv/landing";
import { cvLanding } from "@/content/cv/landing";
import { ARMENIAN_CV_ALTERNATES, ARMENIAN_CV_PATH } from "@/lib/cv/routes";
import { pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

/** English only: in Armenian and Russian this page is /cv-builder (next.config.ts redirects there). */
async function english(params: LocaleParams["params"]) {
  if ((await resolveLocale(params)) !== "en") notFound();
  return "en" as const;
}

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await english(params);
  const c = cvLanding(locale, "armenian");
  return pageMetadata({ locale, path: ARMENIAN_CV_PATH, title: c.metaTitle, description: c.metaDescription, alternates: ARMENIAN_CV_ALTERNATES, absoluteTitle: true });
}

export default async function ArmenianCvBuilderPage({ params }: LocaleParams) {
  const locale = await english(params);
  return <CvLandingPage locale={locale} variant="armenian" path={ARMENIAN_CV_PATH} builder={false} />;
}
