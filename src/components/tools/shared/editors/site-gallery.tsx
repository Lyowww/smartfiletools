"use client";

import { useEffect, useMemo, useState } from "react";
import { useTx } from "@/i18n/editor-strings";
import { SITE_TEMPLATES, type SiteTemplate, type TemplateCategory } from "@/lib/workspace/site-templates";

const CATEGORIES: ("All" | TemplateCategory)[] = ["All", "3D", "Creative", "Business", "Personal"];

/** Full-screen template picker with a live thumbnail of each design. */
export function TemplateGallery({ onPick, onClose }: { onPick: (t: SiteTemplate) => void; onClose: () => void }) {
  const tx = useTx();
  const [category, setCategory] = useState<"All" | TemplateCategory>("All");
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITE_TEMPLATES.filter((t) => (category === "All" || t.category === category) && (!q || `${t.name} ${t.desc} ${t.category ?? ""}`.toLowerCase().includes(q)));
  }, [category, query]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={tx("Choose a template")} className="fixed inset-0 z-[200] grid place-items-center bg-black/65 p-3 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-strong flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h2 className="text-base font-semibold">{tx("Choose a template")}</h2>
          <button type="button" onClick={onClose} className="rounded-lg bg-[var(--line)] px-3 py-1.5 text-xs">
            {tx("Close")}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${category === c ? "bg-[var(--accent)] text-white" : "bg-[var(--line)] text-muted hover:text-fg"}`}>
              {tx(c)} {c === "All" ? `(${SITE_TEMPLATES.length})` : `(${SITE_TEMPLATES.filter((t) => t.category === c).length})`}
            </button>
          ))}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tx("Search templates")} aria-label={tx("Search templates")} className="ms-auto h-8 w-44 rounded-lg bg-[var(--line)] px-3 text-xs outline-none" />
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(230px,1fr))] content-start gap-3 overflow-auto px-5 pb-5">
          {shown.length === 0 && <p className="col-span-full p-6 text-center text-sm text-subtle">{tx("No templates match.")}</p>}
          {shown.map((t) => (
            <button key={t.id} type="button" onClick={() => onPick(t)} className="group rounded-2xl border border-[var(--line)] p-2 text-start transition hover:border-[var(--accent)] hover:bg-[var(--line)]">
              <span className="relative block h-40 w-full overflow-hidden rounded-xl bg-white [container-type:inline-size]">
                <iframe title={tx(t.name)} srcDoc={t.html} sandbox="" tabIndex={-1} loading="lazy" className="pointer-events-none absolute start-0 top-0 h-[900px] w-[1200px] origin-top-left border-0 [transform:scale(calc(100cqw/1200px))]" />
              </span>
              <span className="mt-2 block text-sm font-semibold">{tx(t.name)}</span>
              <span className="block text-xs text-subtle">{tx(t.desc)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
