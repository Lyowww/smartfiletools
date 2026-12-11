import { JsonLd } from "@/components/seo/json-ld";
import { Icon, type UiIcon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { SECTION_COLORS } from "@/config/section-colors";
import type { Locale } from "@/i18n/config";
import { designStrings } from "@/i18n/design-pages";
import { getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { sectionStrings } from "@/i18n/sections";
import { breadcrumbLd } from "@/lib/seo/meta";
import { HubHeader } from "./hub-parts";

/** The OCR & Translate page: a picture of a scan turning into text, then the three tools. */
export function OcrHub({ locale }: { locale: Locale }) {
  const s = designStrings(locale).ocr;
  const home = getDict(locale).toolPage.breadcrumbHome;
  const name = sectionStrings(locale).names.ocr;
  const color = SECTION_COLORS.ocr;
  const cards: { href: string; icon: UiIcon; title: string; body: string }[] = [
    { href: "/armenian-ocr", icon: "scan", ...s.cards.armenian },
    { href: "/translate", icon: "globe", ...s.cards.translate },
    { href: "/pdf/pdf-to-text", icon: "text", ...s.cards.pdfText },
  ];
  return (
    <div className="space-y-12">
      <HubHeader home={home} name={name} title={s.h1} lead={s.lead}>
        <div className="flex flex-wrap gap-3 pt-2">
          <LinkButton href="/image-to-text" size="lg">{s.imageToText}</LinkButton>
          <LinkButton href="/translate" size="lg" variant="secondary">{s.translate}</LinkButton>
        </div>
      </HubHeader>

      <div aria-hidden className="glass-strong grid gap-4 rounded-[28px] p-4 sm:p-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl bg-[var(--line)] p-4">
          <p className="flex items-center justify-between gap-3 text-xs text-subtle">
            <span className="truncate font-semibold text-muted">receipt-scan.jpg</span>
            <span className="shrink-0">{s.page}</span>
          </p>
          <div className="mx-auto w-4/5 space-y-3 rounded-lg bg-white p-5 shadow-lg">
            {[70, 100, 88, 94, 55, 100, 76].map((w, i) => (
              <span key={i} className="block h-2.5 rounded-full bg-slate-300" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl bg-[var(--line)] p-4">
          <p className="text-xs font-semibold text-muted">{s.extracted}</p>
          <p className="flex flex-wrap gap-1.5 text-xs font-medium">
            {["English", "Русский", "Հայերեն"].map((l, i) => (
              <span key={l} className={`rounded-full px-3 py-1 ${i === 0 ? "bg-primary text-primary-fg" : "bg-[var(--line)] text-muted"}`}>{l}</span>
            ))}
          </p>
          <p className="leading-relaxed text-muted">{s.sample}</p>
          <div className="mt-auto space-y-2">
            {[92, 80, 64].map((w) => (
              <span key={w} className="block h-2 rounded-full bg-[var(--line)]" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>

      <ul className="grid gap-3 md:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal as="li" key={c.href} delay={i * 80}>
            <LocalLink href={c.href} className="glass snow-roof group flex h-full flex-col gap-3 rounded-[var(--radius)] p-6 transition hover:-translate-y-1">
              <span className="grid size-11 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: color }}>
                <Icon name={c.icon} className="size-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">{c.title}</span>
              <span className="leading-relaxed text-muted">{c.body}</span>
              <Icon name="arrow-right" className="mt-auto size-4 text-subtle transition group-hover:translate-x-1 group-hover:text-fg" />
            </LocalLink>
          </Reveal>
        ))}
      </ul>

      <JsonLd data={breadcrumbLd([{ name: home, path: `/${locale}` }, { name, path: `/${locale}/ocr` }])} />
    </div>
  );
}
