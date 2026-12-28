"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Notice } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { useLocale } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";
import { SITE_TEMPLATES, type SiteTemplate, type TemplateCategory } from "@/lib/workspace/site-templates";
import * as store from "@/lib/workspace/store";

const CATEGORIES: ("All" | TemplateCategory)[] = ["All", "Business", "Personal", "Creative", "3D"];

/** Every website template. Picking one saves a copy in this browser and opens it in the builder. */
export function SitePicker() {
  const tx = useTx();
  const locale = useLocale();
  const router = useRouter();
  const [category, setCategory] = useState<"All" | TemplateCategory>("All");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shown = SITE_TEMPLATES.filter((t) => category === "All" || t.category === category);

  const pick = async (t: SiteTemplate) => {
    setBusy(t.id);
    setError(null);
    try {
      const file = await store.addFile(new Blob([t.html], { type: "text/html" }), `${tx(t.name)}.html`);
      router.push(`/${locale}/workspace/${file.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Storage error");
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className={cn("min-h-10 rounded-full px-4 text-sm font-medium transition", category === c ? "bg-primary text-primary-fg" : "glass text-muted hover:text-fg")}>
            {tx(c)}
          </button>
        ))}
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => void pick(t)} disabled={busy !== null} aria-busy={busy === t.id} className="glass block h-full w-full rounded-2xl p-2 text-start transition hover:-translate-y-1 disabled:opacity-60">
              <span aria-hidden className="relative block h-48 overflow-hidden rounded-xl bg-white [container-type:inline-size]">
                <iframe title={tx(t.name)} srcDoc={t.html} sandbox="" tabIndex={-1} loading="lazy" className="pointer-events-none absolute top-0 left-0 h-[900px] w-[1200px] origin-top-left border-0 [transform:scale(calc(100cqw/1200px))]" />
              </span>
              <span className="block px-1 pt-2 text-sm font-semibold">{tx(t.name)}</span>
              <span className="block px-1 pb-1 text-xs text-subtle">{tx(t.desc)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
