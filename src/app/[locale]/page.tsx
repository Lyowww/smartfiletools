import { JsonLd } from "@/components/seo/json-ld";
import { HomeExamples } from "@/components/marketing/home-examples";
import { HomeFaq } from "@/components/marketing/home-faq";
import { HomeStart } from "@/components/marketing/home-start";
import { LiveStats } from "@/components/marketing/live-stats";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { fmt, getDict } from "@/i18n/dictionaries";
import { CONVERSIONS } from "@/lib/convert/registry";
import { faqLd, pageMetadata } from "@/lib/seo/meta";
import { findSeoPage } from "@/lib/seo/pages";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const { title, description } = findSeoPage("/")!.text(locale);
  return pageMetadata({
    locale,
    path: "/",
    title,
    description,
    absoluteTitle: true,
    keywords: ["free file converter", "PDF tools", "PDF to Word", "Word to PDF", "OCR", "CV builder", "free CV templates", "Armenian OCR", "конвертер файлов", "PDF инструменты", "ֆայլերի փոխակերպիչ"],
  });
}

export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  const h = t.home;
  const n = CONVERSIONS.length;
  const faq = h.faq.map((f) => ({ q: f.q, a: fmt(f.a, { n }), tag: fmt(f.tag, { n }), link: f.link }));

  return (
    <div className="space-y-20">
      <section className="relative pt-4 text-center sm:pt-10">
        <p className="free-pill mx-auto inline-flex max-w-full items-center gap-2 rounded-2xl px-4 py-1.5 text-center text-xs font-semibold sm:rounded-full">
          <Icon name="sparkles" className="size-3.5" /> {t.free.badge}
        </p>
        <h1 className="animate-pop mx-auto mt-7 max-w-4xl text-balance text-[2rem] leading-[1.12] font-bold tracking-tight sm:text-6xl lg:text-7xl">
          {h.h1a} <span className="text-shimmer">{h.h1b}</span>
        </h1>
        <HomeStart locale={locale} />
      </section>

      <Reveal as="section">
        <HomeExamples locale={locale} />
      </Reveal>

      <LiveStats />

      <Reveal as="section">
        <HomeFaq title={h.faqTitle} lead={h.faqLead} more={{ title: h.faqMoreTitle, body: h.faqMoreBody, button: h.faqMoreBtn }} items={faq} />
      </Reveal>

      <JsonLd data={faqLd(faq.map(({ q, a }) => ({ q, a })))} />
    </div>
  );
}
