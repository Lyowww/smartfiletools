import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { sections, type SectionId } from "@/config/sections";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { sectionStrings } from "@/i18n/sections";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { TITLE_SUFFIX } from "@/lib/seo/pages";

/** Metadata for a section hub page (/ocr, /create). */
export function hubMetadata(id: "ocr" | "create", locale: Locale) {
  const s = sectionStrings(locale).hubs[id];
  return pageMetadata({ locale, path: `/${id}`, title: s.title + TITLE_SUFFIX, description: s.description, absoluteTitle: true });
}

/** A section's own page: what it is for, every tool in it, and the other sections. */
export function SectionHub({ id, locale }: { id: SectionId; locale: Locale }) {
  const t = getDict(locale);
  const ui = sectionStrings(locale).ui;
  const all = sections(locale);
  const sec = all.find((s) => s.id === id)!;
  return (
    <div className="space-y-14">
      <header className="flex flex-col items-center gap-4 pt-2 text-center">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-subtle">
          <LocalLink href="/" className="hover:text-fg">{t.toolPage.breadcrumbHome}</LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          <span className="text-muted" aria-current="page">{sec.name}</span>
        </nav>
        <span className="grid size-14 place-items-center rounded-2xl text-white" style={{ background: sec.color, boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.35), 0 18px 40px -16px ${sec.color}` }}>
          <Icon name={sec.icon} className="size-7" />
        </span>
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-6xl">{sec.name}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{sec.purpose}</p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {sec.items.map((item, i) => (
          <Reveal as="li" key={item.href} delay={(i % 2) * 80}>
            <LocalLink href={item.href} className="glass-strong snow-roof group flex h-full items-start gap-4 rounded-[var(--radius)] p-6 transition hover:-translate-y-1">
              <span className="grid size-12 shrink-0 place-items-center rounded-[14px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: sec.color }}>
                <Icon name={item.icon} className="size-6" />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="block text-lg font-semibold tracking-tight">{item.label}</span>
                {item.short && <span className="block leading-relaxed text-muted">{item.short}</span>}
                <Icon name="arrow-right" className="mt-1 size-4 text-subtle transition group-hover:translate-x-1 group-hover:text-fg" />
              </span>
            </LocalLink>
          </Reveal>
        ))}
      </ul>

      <Reveal as="section" className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{ui.allTools}</h2>
        <ul className="flex flex-wrap gap-2">
          {all.filter((s) => s.id !== id).map((s) => (
            <li key={s.id}>
              <LocalLink href={s.href} className="glass inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium transition hover:-translate-y-0.5">
                <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.name}
              </LocalLink>
            </li>
          ))}
        </ul>
      </Reveal>

      <JsonLd data={breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: sec.name, path: `/${locale}/${id}` }])} />
    </div>
  );
}
