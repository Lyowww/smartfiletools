import { notFound } from "next/navigation";
import { ContentPage } from "@/components/marketing/content-page";
import { COMPARE_STRINGS, COMPETITORS, comparisonTable, fill, findByCompareSlug } from "@/content/compare";
import { PAGE_LABELS } from "@/content/labels";
import { LOCALES, localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => COMPETITORS.map((c) => ({ locale, slug: c.compareSlug })));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const c = findByCompareSlug(slug);
  if (!c) return {};
  const S = COMPARE_STRINGS[locale].vs;
  const v = { c: c.name, site: c.site };
  return pageMetadata({ locale, path: `/compare/${slug}`, title: fill(S.meta, v), description: fill(S.metaDesc, v), absoluteTitle: true });
}

export default async function ComparePage({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const comp = findByCompareSlug(slug);
  if (!comp) notFound();
  const S = COMPARE_STRINGS[locale];
  const t = getDict(locale);
  const v = { c: comp.name, site: comp.site };
  const path = `/compare/${slug}`;
  const title = fill(S.vs.title, v);
  const faqs = S.vs.faqs.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }));
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: PAGE_LABELS[locale].compare, href: "/compare" },
    { name: title, href: path },
  ];
  return (
    <ContentPage
      title={title}
      answer={fill(S.vs.answer, v)}
      lead={fill(S.vs.lead, v)}
      crumbs={crumbs}
      sections={[
        comparisonTable(locale, comp),
        { h: S.chooseH, bullets: S.choose },
        { h: S.limitsH, bullets: S.limits, paras: [S.limitsTail] },
        { h: S.howH, paras: [S.howIntro], bullets: S.how },
      ]}
      faqs={faqs}
      faqTitle={S.faqTitle}
      cta={{ title: S.ctaTitle, text: S.ctaText, buttons: [{ href: "/pdf", label: S.ctaPdf }, { href: "/", label: S.ctaAll, variant: "secondary" }] }}
      ld={[
        breadcrumbLd([
          { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
          { name: PAGE_LABELS[locale].compare, path: localePath(locale, "/compare") },
          { name: title, path: localePath(locale, path) },
        ]),
        faqLd(faqs),
      ]}
    />
  );
}
