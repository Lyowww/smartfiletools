import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/marketing/content-page";
import { CV_GUIDES, guideCopy, isGuide } from "@/content/cv/guides";
import { cvUi } from "@/content/cv/ui";
import { LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { armenianCvPath, CV_HUB_PATH, CV_MODIFIED, cvGuidePath } from "@/lib/cv/routes";
import { articleLd, breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => CV_GUIDES.map((slug) => ({ locale, slug })));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  if (!isGuide(slug)) return {};
  const c = guideCopy(locale, slug);
  return pageMetadata({ locale, path: cvGuidePath(slug), title: c.metaTitle, description: c.metaDescription, article: true, absoluteTitle: true });
}

export default async function CvGuidePage({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  if (!isGuide(slug)) notFound();
  const c = guideCopy(locale, slug);
  const ui = cvUi(locale);
  const t = getDict(locale);
  const path = cvGuidePath(slug);
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: ui.hub, href: CV_HUB_PATH },
    { name: c.h1, href: path },
  ];
  return (
    <ContentPage
      title={c.h1}
      answer={c.answer}
      lead={`${ui.updated}: ${CV_MODIFIED}`}
      crumbs={crumbs}
      sections={c.sections}
      cta={{
        title: ui.related,
        buttons: [
          { href: armenianCvPath(locale), label: ui.armenianBuilder },
          { href: CV_HUB_PATH, label: ui.examples, variant: "secondary" },
          ...(slug === "translate-cv"
            ? [
                { href: "/translate", label: ui.tools.translate, variant: "secondary" as const },
                { href: "/armenian-ocr", label: ui.tools.ocr, variant: "secondary" as const },
              ]
            : [{ href: "/ai", label: ui.tools.ai, variant: "secondary" as const }]),
        ],
      }}
      ld={[
        articleLd({ headline: c.h1, description: c.metaDescription, path, locale }),
        breadcrumbLd(crumbs.map((x) => ({ name: x.name, path: x.href === "/" ? `/${locale}` : `/${locale}${x.href}` }))),
      ]}
    />
  );
}
