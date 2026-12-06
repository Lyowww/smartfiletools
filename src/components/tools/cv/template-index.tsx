import { Reveal } from "@/components/ui/reveal";
import type { Locale } from "@/i18n/config";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { TEMPLATES } from "@/lib/cv/templates";

/** Crawlable list of every CV template page (internal linking for SEO). */
export function TemplateIndex({ locale, exclude }: { locale: Locale; exclude?: string }) {
  const t = getDict(locale);
  return (
    <Reveal as="section" className="mt-16 space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{t.cv.templatesTitle}</h2>
      <p className="max-w-2xl text-muted">{t.cv.templatesLead}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.filter((x) => x.id !== exclude).map((def) => (
          <li key={def.id}>
            <LocalLink href={`/cv-builder/templates/${def.id}`} className="glass block h-full rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_var(--accent)]">
              <p className="font-semibold">{fmt(t.cv.tplH1, { name: def.name })}</p>
              <p className="mt-1 text-sm text-muted">{def.desc[locale]}</p>
            </LocalLink>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
