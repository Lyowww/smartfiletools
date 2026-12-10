import { CvLandingPage } from "@/components/cv/landing";
import { cvLanding } from "@/content/cv/landing";
import { CV_BUILDER_PATH, cvBuilderAlternates } from "@/lib/cv/routes";
import { pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

// TODO: native review (Armenian): /hy/cv-builder
const variant = (locale: string) => (locale === "en" ? "general" : "armenian");

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = cvLanding(locale, variant(locale));
  return pageMetadata({ locale, path: CV_BUILDER_PATH, title: c.metaTitle, description: c.metaDescription, alternates: cvBuilderAlternates(locale), absoluteTitle: true });
}

export default async function CvBuilderPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  return <CvLandingPage locale={locale} variant={variant(locale)} path={CV_BUILDER_PATH} builder />;
}
