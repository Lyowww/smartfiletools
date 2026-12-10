import { ContentPage } from "@/components/marketing/content-page";
import { compareCopy } from "@/content/cv/compare";
import { cvUi } from "@/content/cv/ui";
import { getDict } from "@/i18n/dictionaries";
import { armenianCvPath, CV_COMPARE_PATH, CV_HUB_PATH } from "@/lib/cv/routes";
import { articleLd, breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = compareCopy(locale);
  return pageMetadata({ locale, path: CV_COMPARE_PATH, title: c.metaTitle, description: c.metaDescription, article: true, absoluteTitle: true });
}

export default async function CvComparePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = compareCopy(locale);
  const ui = cvUi(locale);
  const t = getDict(locale);
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: ui.hub, href: CV_HUB_PATH },
    { name: ui.compare, href: CV_COMPARE_PATH },
  ];
  return (
    <ContentPage
      title={c.h1}
      answer={c.answer}
      crumbs={crumbs}
      sections={c.sections}
      cta={{ title: ui.related, buttons: [{ href: armenianCvPath(locale), label: ui.armenianBuilder }, { href: CV_HUB_PATH, label: ui.examples, variant: "secondary" }] }}
      ld={[
        articleLd({ headline: c.h1, description: c.metaDescription, path: CV_COMPARE_PATH, locale }),
        breadcrumbLd(crumbs.map((x) => ({ name: x.name, path: x.href === "/" ? `/${locale}` : `/${locale}${x.href}` }))),
      ]}
    />
  );
}
