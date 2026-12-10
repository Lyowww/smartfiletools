import { JsonLd } from "@/components/seo/json-ld";
import { ExtensionPromo } from "@/components/marketing/extension-promo";
import { HeroStage } from "@/components/marketing/hero-stage";
import { HomeHighlights } from "@/components/marketing/home-highlights";
import { ToolCard } from "@/components/marketing/tool-card";
import { LiveStats } from "@/components/marketing/live-stats";
import { FormatChip } from "@/components/ui/format-chip";
import { Icon } from "@/components/ui/icon";
import { GlassCard, LinkButton, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { FLAGS } from "@/config/flags";
import { sections as siteSections } from "@/config/sections";
import { sectionStrings } from "@/i18n/sections";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { localizeTool } from "@/i18n/tool-copy";
import { ALL_FORMATS, CONVERSIONS } from "@/lib/convert/registry";
import { pairSlug, POPULAR_PAIRS } from "@/lib/convert/pairs";
import { faqLd, howToLd, pageMetadata } from "@/lib/seo/meta";
import { findSeoPage } from "@/lib/seo/pages";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { OTHER_TOOLS, PDF_TOOLS } from "@/lib/seo/tools";
import { TEMPLATES } from "@/lib/cv/templates";
import { TRANSLATE_LANGUAGES } from "@/lib/translate/languages";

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

const PRINCIPLE_ICONS = ["sparkles", "shield", "check"] as const;

export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  const h = t.home;
  const n = CONVERSIONS.length;
  const featured = OTHER_TOOLS.filter((x) => x.id !== "office" && (!x.flag || FLAGS[x.flag])).map((x) => localizeTool(x, locale));
  const pdf = PDF_TOOLS.slice(0, 4).map((x) => localizeTool(x, locale));
  const faq = h.faq.map((f) => ({ q: f.q, a: fmt(f.a, { n }) }));
  const secs = siteSections(locale);
  const ui = sectionStrings(locale).ui;

  return (
    <div className="space-y-28">
      <section className="relative pt-4 text-center sm:pt-10">
        <p className="free-pill mx-auto inline-flex max-w-full items-center gap-2 rounded-2xl px-4 py-1.5 text-center text-xs font-semibold sm:rounded-full">
          <Icon name="sparkles" className="size-3.5" /> {t.free.badge}
        </p>
        <h1 className="animate-pop mx-auto mt-7 max-w-4xl text-balance text-[2rem] leading-[1.12] font-bold tracking-tight sm:text-6xl lg:text-7xl">
          {h.h1a} <span className="text-shimmer">{h.h1b}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted sm:text-xl">{h.sub}</p>
        <p className="mx-auto mt-3 max-w-2xl text-balance text-sm text-subtle">{t.site.oneLiner}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <LinkButton href="/convert" size="lg">{h.ctaConvert}</LinkButton>
          <LinkButton href="/pdf" size="lg" variant="secondary">{h.ctaPdf}</LinkButton>
        </div>
        <HeroStage sections={secs} searchLabel={ui.search} />
      </section>

      <Reveal as="section" className="space-y-6">
        <SectionHeading title={ui.toolsTitle} description={ui.toolsIntro} />
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {secs.map((sec) => (
            <li key={sec.id}>
              <LocalLink href={sec.href} className="glass snow-roof group flex h-full flex-col gap-3 rounded-[var(--radius)] p-5 transition hover:-translate-y-1">
                <span className="grid size-10 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: sec.color }}>
                  <Icon name={sec.icon} className="size-5" />
                </span>
                <span className="font-semibold">{sec.name}</span>
                <span className="text-sm leading-relaxed text-muted">{sec.purpose}</span>
                <span className="mt-auto text-xs text-subtle">{sec.items.length} · {sec.items.slice(0, 3).map((i) => i.label).join(", ")}</span>
              </LocalLink>
            </li>
          ))}
          <li>
            <LocalLink href="/tools" className="bg-grad flex h-full flex-col justify-between gap-3 rounded-[var(--radius)] p-5 font-semibold">
              <Icon name="grid" className="size-6" />
              <span className="flex items-center gap-1">{ui.allTools} <Icon name="arrow-right" className="size-4" /></span>
            </LocalLink>
          </li>
        </ul>
      </Reveal>

      <HomeHighlights locale={locale} />

      <Reveal as="section" className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
        {h.stats.map((s) => (
          <GlassCard key={s.label} className="p-5 text-center">
            <p className="text-grad-accent text-4xl font-bold tracking-tight">{fmt(s.n, { n, tr: TRANSLATE_LANGUAGES.length, cv: TEMPLATES.length, tools: [...PDF_TOOLS, ...OTHER_TOOLS].filter((x) => x.indexable).length })}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </GlassCard>
        ))}
      </Reveal>

      <LiveStats />

      <Reveal as="section" className="space-y-6">
        <SectionHeading eyebrow={h.converterEyebrow} title={fmt(h.converterTitle, { n })} description={h.converterDesc} />
        <div className="marquee-wrap marquee-mask overflow-hidden py-2" aria-hidden>
          <div className="marquee">
            {[...ALL_FORMATS, ...ALL_FORMATS].map((f, i) => (
              <FormatChip key={`${f}-${i}`} format={f} className="h-12 min-w-16 text-sm" />
            ))}
          </div>
        </div>
        <GlassCard strong className="space-y-4 p-6 sm:p-8">
          <p className="text-sm font-semibold text-muted">{h.popular}</p>
          <ul className="flex flex-wrap gap-2">
            {POPULAR_PAIRS.slice(0, 6).map(([a, b]) => (
              <li key={`${a}${b}`}>
                <LocalLink href={`/convert/${pairSlug(a, b)}`} className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition hover:-translate-y-0.5 hover:text-accent">
                  {t.formats[a].name} <Icon name="arrow-right" className="size-3.5 text-subtle" /> {t.formats[b].name}
                </LocalLink>
              </li>
            ))}
          </ul>
          <LocalLink href="/convert" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            {h.openConverter} <Icon name="chevron-right" className="size-4" />
          </LocalLink>
        </GlassCard>
      </Reveal>

      <Reveal as="section" className="space-y-6">
        <SectionHeading eyebrow={h.pdfEyebrow} title={h.pdfTitle} description={h.pdfDesc} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {pdf.map((x) => <ToolCard key={x.id} tool={x} />)}
        </div>
        <LocalLink href="/pdf" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
          {h.allPdf} <Icon name="chevron-right" className="size-4" />
        </LocalLink>
      </Reveal>

      <Reveal as="section" className="space-y-6">
        <SectionHeading eyebrow={h.moreEyebrow} title={h.moreTitle} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((x) => <ToolCard key={x.id} tool={x} />)}
        </div>
      </Reveal>

      <Reveal as="section">
        <ExtensionPromo locale={locale} />
      </Reveal>

      <section className="grid gap-3 md:grid-cols-3">
        {h.principles.map((p, i) => (
          <Reveal key={p.title} delay={i * 90}>
            <GlassCard className="h-full space-y-3 p-6">
              <span className="bg-grad grid size-10 place-items-center rounded-xl shadow-[0_10px_22px_-10px_var(--accent)]">
                <Icon name={PRINCIPLE_ICONS[i] ?? "check"} className="size-5" />
              </span>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{p.body}</p>
            </GlassCard>
          </Reveal>
        ))}
      </section>

      <Reveal as="section" className="space-y-6">
        <SectionHeading eyebrow={h.howEyebrow} title={h.howTitle} />
        <ol className="grid gap-3 md:grid-cols-3">
          {h.steps.map((s, i) => (
            <li key={s.title}>
              <GlassCard className="h-full space-y-2 p-6">
                <span className="text-grad-accent text-4xl font-bold">0{i + 1}</span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm text-muted">{s.body}</p>
              </GlassCard>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal as="section" className="mx-auto w-full max-w-3xl space-y-5">
        <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">{h.faqTitle}</h2>
        <div className="space-y-2">
          {faq.map((f) => (
            <details key={f.q} className="glass group rounded-2xl p-4 open:shadow-[var(--shadow)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {f.q}
                <Icon name="chevron-right" className="size-4 shrink-0 transition group-open:rotate-90" />
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>

      <Reveal>
        <GlassCard strong className="relative flex flex-col items-center gap-5 overflow-hidden p-10 text-center">
          <div className="bg-grad absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full opacity-25 blur-3xl" aria-hidden />
          <h2 className="relative text-2xl font-semibold tracking-tight sm:text-4xl">{h.ctaTitle}</h2>
          <p className="relative max-w-xl text-muted">{h.ctaBody}</p>
          <LinkButton href="/convert" size="lg" className="relative">{h.ctaBtn}</LinkButton>
        </GlassCard>
      </Reveal>

      <JsonLd data={[faqLd(faq), howToLd(h.howTitle, h.steps.map((s) => `${s.title}. ${s.body}`))]} />
    </div>
  );
}
