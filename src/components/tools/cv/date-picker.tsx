"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useTx } from "@/i18n/editor-strings";
import { cn } from "@/lib/core/cn";
import { formatCvDate, MONTHS, parseCvDate } from "@/lib/cv/dates";
import type { CvLocale } from "@/lib/cv/model";

const THIS_YEAR = new Date().getFullYear();

/** Month-and-year picker for CVs. `onPresent` adds an "until now" choice that leaves the date empty. */
export function DatePicker({ id, value, locale, onChange, present }: { id: string; value: string; locale: CvLocale; onChange: (v: string) => void; present?: string }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"months" | "years">("months");
  const parsed = parseCvDate(value);
  const [year, setYear] = useState(parsed.year ?? THIS_YEAR);
  const root = useRef<HTMLDivElement>(null);
  const page = year - ((year - 1) % 12);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
  };
  const cell = "rounded-xl py-2 text-sm font-medium transition hover:bg-accent-soft";
  const on = "bg-[var(--accent)] text-white hover:bg-[var(--accent)]";

  return (
    <div ref={root} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setYear(parsed.year ?? THIS_YEAR);
          setView("months");
          setOpen((v) => !v);
        }}
        className="glass flex h-11 w-full items-center justify-between gap-2 rounded-2xl px-4 text-left text-[15px]"
      >
        <span className={cn("truncate", !value && !present && "text-subtle")}>{value || present || tx("Choose date")}</span>
        <Icon name="calendar" className="size-4 shrink-0 text-accent" />
      </button>
      {open && (
        <div role="dialog" aria-label={tx("Choose date")} className="menu-surface animate-pop absolute z-30 mt-2 w-64 max-w-[calc(100vw-3rem)] space-y-2 rounded-3xl p-3">
          <div className="flex items-center justify-between">
            <button type="button" aria-label={tx("Earlier")} className={cn(cell, "grid size-9 place-items-center py-0")} onClick={() => setYear(year - (view === "years" ? 12 : 1))}><Icon name="chevron-left" className="size-4" /></button>
            <button type="button" className={cn(cell, "inline-flex items-center gap-1 px-3")} onClick={() => setView(view === "years" ? "months" : "years")}>
              {view === "years" ? `${page} – ${page + 11}` : year} <Icon name="chevron-down" className="size-3.5 text-subtle" />
            </button>
            <button type="button" aria-label={tx("Later")} className={cn(cell, "grid size-9 place-items-center py-0")} onClick={() => setYear(year + (view === "years" ? 12 : 1))}><Icon name="chevron-right" className="size-4" /></button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {view === "years"
              ? Array.from({ length: 12 }, (_, i) => page + i).map((y) => (
                  <button key={y} type="button" className={cn(cell, parsed.year === y && on)} onClick={() => { setYear(y); setView("months"); }}>{y}</button>
                ))
              : MONTHS[locale].map((m, i) => (
                  <button key={m} type="button" className={cn(cell, parsed.year === year && parsed.month === i && on)} onClick={() => choose(formatCvDate(year, i, locale))}>{m}</button>
                ))}
          </div>
          <div className="flex flex-wrap gap-1 border-t border-line pt-2 text-xs">
            <button type="button" className={cn(cell, "px-3 py-1.5 text-xs")} onClick={() => choose(String(year))}>{tx("Only the year {year}", { year })}</button>
            {present && <button type="button" className={cn(cell, "px-3 py-1.5 text-xs text-accent", !value && "bg-accent-soft")} onClick={() => choose("")}>{present}</button>}
            {!present && value && <button type="button" className={cn(cell, "px-3 py-1.5 text-xs")} onClick={() => choose("")}>{tx("Clear")}</button>}
          </div>
        </div>
      )}
    </div>
  );
}
