import { ContentPage } from "@/components/marketing/content-page";
import { COMPARE_STRINGS } from "@/content/compare";
import { PAGE_LABELS } from "@/content/labels";
import { localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { getTool } from "@/lib/seo/tools";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const S = COMPARE_STRINGS[locale].ocr;
  return pageMetadata({ locale, path: "/armenian-ocr-comparison", title: S.meta, description: S.metaDesc, absoluteTitle: true });
}

export default async function ArmenianOcrComparisonPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const S = COMPARE_STRINGS[locale];
  const O = S.ocr;
  const t = getDict(locale);
  const path = "/armenian-ocr-comparison";
  return (
    <ContentPage
      title={O.title}
      answer={O.answer}
      lead={O.lead}
      crumbs={[
        { name: t.toolPage.breadcrumbHome, href: "/" },
        { name: PAGE_LABELS[locale].compare, href: "/compare" },
        { name: O.title, href: path },
      ]}
      sections={[
        { h: O.tableH, table: { head: [...O.head], rows: O.rows }, note: S.noteCompetitors },
        { h: O.tipsH, bullets: O.tips },
        { h: O.whyH, bullets: O.why },
      ]}
      faqs={O.faqs}
      faqTitle={S.faqTitle}
      cta={{ title: S.ctaTitle, text: O.ctaText, buttons: [{ href: "/armenian-ocr", label: localizeTool(getTool("armenian-ocr")!, locale).name }, { href: O.extPath, label: O.ctaExt, variant: "secondary" }] }}
      ld={[
        breadcrumbLd([
          { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
          { name: PAGE_LABELS[locale].compare, path: localePath(locale, "/compare") },
          { name: O.title, path: localePath(locale, path) },
        ]),
        faqLd(O.faqs),
      ]}
    />
  );
}
