"use client";

import { useEffect } from "react";
import { useTx } from "@/i18n/editor-strings";
import { SITE_TEMPLATES, type SiteTemplate } from "@/lib/workspace/site-templates";

/** Full-screen template picker with a live thumbnail of each design. */
export function TemplateGallery({ onPick, onClose }: { onPick: (t: SiteTemplate) => void; onClose: () => void }) {
  const tx = useTx();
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
        <div className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3 overflow-auto px-5 pb-5">
          {SITE_TEMPLATES.map((t) => (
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
