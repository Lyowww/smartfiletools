import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ConverterTool } from "@/components/tools/converter-tool";
import { FormatChip } from "@/components/ui/format-chip";
import { Icon, ArrowTo } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { pairContent } from "@/content/pairs";
import { LOCALES } from "@/i18n/config";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { ALL_PAIRS, pairSlug, parsePair, relatedPairs } from "@/lib/convert/pairs";
import { FORMAT_INFO } from "@/lib/convert/registry";
import { breadcrumbLd, faqLd, howToLd, pageMetadata, webAppLd } from "@/lib/seo/meta";
import { pairTitle } from "@/lib/seo/pair-title";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; pair: string }> };

export const dynamicParams = false;

/** 156 conversions × 3 languages = 468 static, indexable landing pages. */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ALL_PAIRS.map((c) => ({ locale, pair: pairSlug(c.from, c.to) })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { pair } = await params;
  const locale = await resolveLocale(params);
  const conv = parsePair(pair);
  if (!conv) return {};
  const t = getDict(locale);
  const v = { a: FORMAT_INFO[conv.from].label, b: FORMAT_INFO[conv.to].label };
  return pageMetadata({
    locale,
    path: `/convert/${pair}`,
    title: pairTitle(t.pair.title, conv.from, conv.to),
    description: fmt(t.pair.description, v),
    absoluteTitle: true,
    keywords: [`${v.a} to ${v.b}`, `${v.a} ${v.b} converter`, `convert ${v.a} to ${v.b} online`, `${v.a} to ${v.b} free`, v.a, v.b],
  });
}

export default async function PairPage({ params }: Params) {
  const { pair } = await params;
  const locale = await resolveLocale(params);
  const conv = parsePair(pair);
  if (!conv) notFound();
  const t = getDict(locale);
  const a = FORMAT_INFO[conv.from].label;
  const b = FORMAT_INFO[conv.to].label;
  const v = { a, b };
  const content = pairContent(locale, conv.from, conv.to);
  const faqs = [...content.faq, ...t.pair.faq.map((f) => ({ q: fmt(f.q, v), a: fmt(f.a, v) }))];
  const steps = t.pair.steps.map((s) => fmt(s, v));
  const path = `/convert/${pair}`;
  const { same, target } = relatedPairs(conv.from, conv.to);
  const ld = [
    webAppLd({ name: fmt(t.pair.h1, v), description: fmt(t.pair.description, v), path, locale }),
    breadcrumbLd([
      { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
      { name: t.nav.convert, path: `/${locale}/convert` },
      { name: `${a} → ${b}`, path: `/${locale}${path}` },
    ]),
    faqLd(faqs),
    howToLd(fmt(t.pair.howTitle, v), steps),
  ];

  return (
    <div className="space-y-14">
      <header className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-subtle">
          <LocalLink href="/" className="hover:text-fg">{t.toolPage.breadcrumbHome}</LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          <LocalLink href="/convert" className="hover:text-fg">{t.nav.convert}</LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          <span className="text-muted" aria-current="page">{a}<ArrowTo />{b}</span>
        </nav>
        <div className="flex items-center gap-3">
          <FormatChip format={conv.from} className="h-12 min-w-14 text-sm" />
          <Icon name="convert" className="size-6 text-accent" />
          <FormatChip format={conv.to} className="h-12 min-w-14 text-sm" />
        </div>
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{fmt(t.pair.h1, v)}</h1>
        <p className="max-w-2xl text-lg text-muted">{fmt(t.pair.lead, v)}</p>
        <p className="free-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.free.badge}
        </p>
      </header>

      <section aria-label="Converter">
        <ConverterTool fixedFrom={conv.from} fixedTo={conv.to} />
      </section>

      <Reveal as="section" className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">{content.useTitle}</h2>
        <p className="max-w-3xl leading-relaxed text-muted">{content.use}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <FactList title={content.keptTitle} icon="check" tone="text-accent" items={content.kept} />
          <FactList title={content.lostTitle} icon="info" tone="text-subtle" items={content.lost} />
        </div>
      </Reveal>

      <Reveal as="section" className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <h2 className="text-xl font-semibold tracking-tight">{fmt(t.pair.whatIs, v)}</h2>
          <p className="leading-relaxed text-muted"><strong className="text-fg">{a}</strong>: {t.formats[conv.from].full}. {t.formats[conv.from].about}</p>
          <p className="leading-relaxed text-muted"><strong className="text-fg">{b}</strong>: {t.formats[conv.to].full}. {t.formats[conv.to].about}</p>
        </div>
        <div className="glass-strong snow-roof space-y-3 rounded-[28px] p-6 lg:col-span-2">
          <h2 className="font-semibold">{fmt(t.pair.howTitle, v)}</h2>
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm">
                <span className="bg-grad grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold">{i + 1}</span>
                <span className="pt-0.5 text-muted">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal as="section" className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">{fmt(t.pair.faqTitle, v)}</h2>
        <div className="space-y-2">
          {faqs.map((f) => (
            <details key={f.q} className="glass group rounded-2xl p-4 open:pb-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="grid gap-6 sm:grid-cols-2">
        <RelatedList title={fmt(t.pair.fromSame, { a })} items={same} />
        <RelatedList title={fmt(t.pair.toSame, { b })} items={target} />
      </Reveal>

      <JsonLd data={ld} />
    </div>
  );
}

function FactList({ title, icon, tone, items }: { title: string; icon: "check" | "info"; tone: string; items: string[] }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-3 text-sm font-bold">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-muted">
            <Icon name={icon} className={`mt-1 size-4 shrink-0 ${tone}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RelatedList({ title, items }: { title: string; items: { from: keyof typeof FORMAT_INFO; to: keyof typeof FORMAT_INFO }[] }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h2 className="mb-3 text-sm font-bold">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((c) => (
          <li key={pairSlug(c.from, c.to)}>
            <LocalLink href={`/convert/${pairSlug(c.from, c.to)}`} className="inline-block rounded-full bg-[var(--line)] px-2.5 py-1.5 text-sm text-muted transition hover:bg-accent-soft hover:text-fg">
              {FORMAT_INFO[c.from].label}<ArrowTo />{FORMAT_INFO[c.to].label}
            </LocalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
