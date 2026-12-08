"use client";

import { useState } from "react";
import { useTx } from "@/i18n/editor-strings";
import { FONTS, PALETTES, readTheme, writeTheme, type Theme } from "@/lib/workspace/site-theme";

const field = "mt-1 w-full rounded-lg bg-[var(--line)] p-2 text-xs text-fg outline-none";

const retitle = (doc: Document, value: string) => {
  doc.title = value;
};

/** Colours, font and page information for the whole site. */
export function DesignPanel({ doc, onChange }: { doc: Document; onChange: () => void }) {
  const tx = useTx();
  const [theme, setTheme] = useState(() => readTheme(doc));
  const [title, setTitle] = useState(() => doc.title);
  const [about, setAbout] = useState(() => doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "");

  const apply = (patch: Partial<Theme>) => {
    writeTheme(doc, patch);
    setTheme(readTheme(doc));
    onChange();
  };
  const describe = (value: string) => {
    setAbout(value);
    let meta = doc.querySelector('meta[name="description"]');
    if (!value.trim()) meta?.remove();
    else {
      if (!meta) {
        meta = doc.createElement("meta");
        meta.setAttribute("name", "description");
        doc.head.appendChild(meta);
      }
      meta.setAttribute("content", value);
    }
    onChange();
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1 text-[11px] text-subtle">{tx("Colour themes")}</p>
        <div className="grid grid-cols-2 gap-1.5">
          {PALETTES.map((p) => (
            <button key={p.name} type="button" onClick={() => apply(p)} className="flex items-center gap-2 rounded-lg border border-[var(--line)] px-2 py-1.5 text-xs hover:bg-[var(--line)]">
              <span className="grid size-5 shrink-0 place-items-center rounded-full border border-black/10" style={{ background: p.background }}>
                <span className="size-2.5 rounded-full" style={{ background: p.accent }} />
              </span>
              {tx(p.name)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-[11px] text-subtle">
        {(
          [
            ["accent", "Accent", "#4f46e5"],
            ["background", "Background", "#ffffff"],
            ["text", "Text", "#1f2937"],
          ] as const
        ).map(([key, label, initial]) => (
          <label key={key} className="flex flex-col items-start gap-1">
            {tx(label)}
            <input type="color" value={theme[key] ?? initial} onChange={(e) => apply({ [key]: e.target.value })} className="h-8 w-full cursor-pointer rounded bg-transparent" />
          </label>
        ))}
      </div>
      <label className="block text-[11px] text-subtle">
        {tx("Font")}
        <select value={theme.font ?? ""} onChange={(e) => apply({ font: e.target.value })} className={field}>
          {FONTS.map(([value, label]) => (
            <option key={label} value={value}>
              {tx(label)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-[11px] text-subtle">
        {tx("Page title")}
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            retitle(doc, e.target.value);
            onChange();
          }}
          className={field}
        />
      </label>
      <label className="block text-[11px] text-subtle">
        {tx("Description for search engines")}
        <textarea value={about} onChange={(e) => describe(e.target.value)} rows={3} maxLength={300} className={field} />
      </label>
    </div>
  );
}
