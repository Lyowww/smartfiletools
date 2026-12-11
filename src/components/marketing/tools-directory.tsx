"use client";

import { useMemo, useState } from "react";
import { Icon, WithArrows } from "@/components/ui/icon";
import type { Section } from "@/config/sections";
import { LocalLink } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";

/** Every tool grouped by section, with a search box and section filters. */
export function ToolsDirectory({ sections, labels }: { sections: Section[]; labels: { all: string; search: string; noMatch: string; seeAll: string } }) {
  const [active, setActive] = useState<string>("all");
  const [query, setQuery] = useState("");
  const total = sections.reduce((n, s) => n + s.items.length, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections
      .filter((s) => active === "all" || s.id === active)
      .map((s) => ({ ...s, items: q ? s.items.filter((i) => `${i.label} ${i.short ?? ""} ${s.name}`.toLowerCase().includes(q)) : s.items }))
      .filter((s) => s.items.length > 0);
  }, [sections, active, query]);

  const pill = (on: boolean) =>
    cn("inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition", on ? "bg-primary text-primary-fg" : "glass text-muted hover:text-fg");

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <label className="glass-strong flex max-w-xl items-center gap-3 rounded-2xl px-4">
          <Icon name="search" className="size-5 text-subtle" />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
          />
        </label>
        <div role="group" aria-label={labels.all} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={active === "all"} onClick={() => setActive("all")} className={pill(active === "all")}>
            {labels.all} <span className="opacity-60">{total}</span>
          </button>
          {sections.map((s) => (
            <button key={s.id} type="button" aria-pressed={active === s.id} onClick={() => setActive(s.id)} className={pill(active === s.id)}>
              <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.name} <span className="opacity-60">{s.items.length}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <p className="text-muted">{labels.noMatch}</p>}

      {shown.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`sec-${s.id}`} className="scroll-mt-28 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]" style={{ background: s.color }}>
                <Icon name={s.icon} className="size-5" />
              </span>
              <div>
                <h2 id={`sec-${s.id}`} className="text-xl font-bold tracking-tight">{s.name}</h2>
                <p className="text-sm text-muted">{s.purpose}</p>
              </div>
            </div>
            <LocalLink href={s.href} className="glass inline-flex min-h-10 items-center gap-1 rounded-xl px-4 text-sm font-medium">
              {labels.seeAll} <Icon name="arrow-right" className="size-4" />
            </LocalLink>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {s.items.map((item) => (
              <li key={item.href}>
                <LocalLink href={item.href} className="glass group flex h-full items-center gap-3.5 rounded-2xl p-4 transition hover:-translate-y-0.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line" style={{ background: `${s.color}22`, color: s.color }}>
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold"><WithArrows text={item.label} /></span>
                    {item.short && <span className="line-clamp-2 block text-sm leading-snug text-muted">{item.short}</span>}
                  </span>
                </LocalLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
