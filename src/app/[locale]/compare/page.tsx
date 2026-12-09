import { ContentPage } from "@/components/marketing/content-page";
import { GlassCard } from "@/components/ui/primitives";
import { COMPARE_STRINGS, COMPETITORS, fill } from "@/content/compare";
import { PAGE_LABELS } from "@/content/labels";
import { localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const S = COMPARE_STRINGS[locale].hub;
  return pageMetadata({ locale, path: "/compare", title: S.meta, description: S.metaDesc, absoluteTitle: true });
}

export default async function CompareHubPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const S = COMPARE_STRINGS[locale];
  const H = S.hub;
  const t = getDict(locale);
  const links = [
    ...COMPETITORS.map((c) => ({ href: `/compare/${c.compareSlug}`, label: fill(H.vsLabel, { c: c.name }), desc: "" })),
    ...COMPETITORS.filter((c) => c.alternativeSlug).map((c) => ({ href: `/alternatives/${c.alternativeSlug}`, label: fill(H.altLabel, { c: c.name }), desc: "" })),
    { href: "/armenian-ocr-comparison", label: H.ocrLabel, desc: H.ocrDesc },
  ];
  return (
    <ContentPage
      title={H.title}
      answer={H.answer}
      lead={H.lead}
      crumbs={[
        { name: t.toolPage.breadcrumbHome, href: "/" },
        { name: PAGE_LABELS[locale].compare, href: "/compare" },
      ]}
      before={
        <section aria-label={H.cardsH} className="grid gap-3 sm:grid-cols-2">
          {links.map((l) => (
            <GlassCard key={l.href} className="p-5">
              <LocalLink href={l.href} className="font-semibold hover:text-accent">
                {l.label}
              </LocalLink>
              {l.desc && <p className="mt-1 text-sm text-muted">{l.desc}</p>}
            </GlassCard>
          ))}
        </section>
      }
      sections={[{ h: H.howH, bullets: H.how }]}
      cta={{ title: S.ctaTitle, text: S.ctaText, buttons: [{ href: "/pdf", label: S.ctaPdf }] }}
      ld={[
        breadcrumbLd([
          { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
          { name: PAGE_LABELS[locale].compare, path: localePath(locale, "/compare") },
        ]),
      ]}
    />
  );
}
