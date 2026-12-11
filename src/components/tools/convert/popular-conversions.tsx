"use client";

import { useState } from "react";
import { FormatChip } from "@/components/ui/format-chip";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/core/cn";
import { designStrings } from "@/i18n/design-pages";
import { fmt } from "@/i18n/dictionaries";
import { LocalLink, useLocale, useT } from "@/i18n/provider";
import { pairSlug } from "@/lib/convert/pairs";
import { CONVERSIONS, type Format } from "@/lib/convert/registry";

const GROUPS: Record<"docs" | "images" | "sheets", [Format, Format][]> = {
  docs: [["pdf", "docx"], ["docx", "pdf"], ["pdf", "txt"], ["html", "pdf"], ["md", "pdf"], ["pptx", "pdf"]],
  images: [["jpg", "pdf"], ["pdf", "jpg"], ["png", "pdf"], ["pdf", "png"], ["webp", "png"], ["webp", "jpg"], ["png", "jpg"], ["svg", "png"]],
  sheets: [["xlsx", "pdf"], ["csv", "xlsx"], ["xlsx", "csv"], ["json", "csv"]],
};
const IDS = ["docs", "images", "sheets"] as const;

/** The conversions people want most, in three tabs. Every tab is in the page, so crawlers see all links. */
export function PopularConversions() {
  const locale = useLocale();
  const t = useT();
  const s = designStrings(locale).convert;
  const [active, setActive] = useState<(typeof IDS)[number]>("docs");
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{s.popular}</h2>
        <div role="tablist" aria-label={s.popular} className="flex flex-wrap gap-1.5">
          {IDS.map((id) => (
            <button key={id} type="button" role="tab" aria-selected={active === id} onClick={() => setActive(id)} className={cn("min-h-10 rounded-full px-4 text-sm font-medium transition", active === id ? "bg-grad" : "glass text-muted hover:text-fg")}>
              {s.groups[id]}
            </button>
          ))}
        </div>
      </div>
      {IDS.map((id) => (
        <ul key={id} role="tabpanel" hidden={active !== id} className={cn("gap-3 sm:grid-cols-2 lg:grid-cols-4", active === id && "grid")}>
          {GROUPS[id].map(([a, b]) => (
            <li key={`${a}-${b}`}>
              <LocalLink href={`/convert/${pairSlug(a, b)}`} className="glass flex h-full items-center justify-between gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5">
                <span className="flex items-center gap-2">
                  <FormatChip format={a} />
                  <Icon name="arrow-right" className="size-3.5 text-subtle" />
                  <FormatChip format={b} />
                </span>
                <span className="text-right text-xs font-medium text-muted">{t.formats[b].name}</span>
              </LocalLink>
            </li>
          ))}
        </ul>
      ))}
      <a href="#all-conversions" className="glass inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium transition hover:-translate-y-0.5">
        {fmt(s.seeAll, { n: CONVERSIONS.length })} <Icon name="arrow-right" className="size-4" />
      </a>
    </section>
  );
}
