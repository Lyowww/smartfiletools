import { notFound } from "next/navigation";
import { ContentPage } from "@/components/marketing/content-page";
import { COMPARE_STRINGS, COMPETITORS, fill, findByAlternativeSlug } from "@/content/compare";
import { PAGE_LABELS } from "@/content/labels";
import { LOCALES, localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => COMPETITORS.filter((c) => c.alternativeSlug).map((c) => ({ locale, slug: c.alternativeSlug! })));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const c = findByAlternativeSlug(slug);
  if (!c) return {};
  const S = COMPARE_STRINGS[locale].alt;
  const v = { c: c.name, site: c.site };
  return pageMetadata({ locale, path: `/alternatives/${slug}`, title: fill(S.meta, v), description: fill(S.metaDesc, v), absoluteTitle: true });
}

export default async function AlternativePage({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const comp = findByAlternativeSlug(slug);
  if (!comp) notFound();
  const S = COMPARE_STRINGS[locale];
  const t = getDict(locale);
  const v = { c: comp.name, site: comp.site };
  const path = `/alternatives/${slug}`;
  const title = fill(S.alt.title, v);
  const faqs = S.alt.faqs.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }));
  return (
    <ContentPage
      title={title}
      answer={fill(S.alt.answer, v)}
      lead={S.alt.lead}
      crumbs={[
        { name: t.toolPage.breadcrumbHome, href: "/" },
        { name: PAGE_LABELS[locale].compare, href: "/compare" },
        { name: title, href: path },
      ]}
      sections={[
        { h: S.alt.doH, bullets: S.alt.do },
        { h: S.alt.diffH, bullets: S.alt.diff },
        { h: S.limitsH, bullets: S.limits, paras: [S.limitsTail], note: S.noteCompetitors },
        { h: S.alt.switchH, bullets: S.alt.switchSteps },
      ]}
      faqs={faqs}
      faqTitle={S.faqTitle}
      cta={{ title: S.ctaTitle, text: S.ctaText, buttons: [{ href: "/pdf", label: S.ctaPdf }, { href: `/compare/${comp.compareSlug}`, label: fill(S.hub.vsLabel, v), variant: "secondary" }] }}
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
