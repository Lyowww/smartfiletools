"use client";

/**
 * List inputs for the CV form. Each list is stored as one string with an item per line,
 * so empty boxes being typed into survive and old saved CVs keep working.
 */
import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { cn } from "@/lib/core/cn";
import { moveItems } from "@/lib/core/reorder";
import { formatLanguage, listItems, parseLanguage, type CvLocale } from "@/lib/cv/model";
import { IconBtn } from "../shared/job";
import { useSortable } from "../shared/use-sortable";

const lines = (value: string) => (value ? value.split("\n") : [""]);
const addButton = "inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-medium transition hover:brightness-110";

/** One box per bullet point: Enter starts the next one, Backspace on an empty one removes it. */
export function PointList({ label, hint, value, onChange, examples, add, group }: { label: string; hint?: string; value: string; onChange: (v: string) => void; examples: string[]; add: string; group: string }) {
  const tx = useTx();
  const items = lines(value);
  const root = useRef<HTMLDivElement>(null);
  const write = (next: string[]) => onChange(next.join("\n"));
  const focus = (i: number) => requestAnimationFrame(() => root.current?.querySelectorAll("textarea")[i]?.focus());
  const insert = (after: number) => {
    // An empty value means one empty box, so a second one needs the separator written out.
    onChange([...items.slice(0, after + 1), "", ...items.slice(after + 1)].join("\n"));
    focus(after + 1);
  };
  const remove = (i: number) => write(items.filter((_, k) => k !== i));
  const { drag, item } = useSortable((from, to) => write(moveItems(items, [from], to)));

  return (
    <div ref={root} className="space-y-2" role="group" aria-label={label}>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="text-xs text-subtle">{hint}</p>}
      <ol className="space-y-2">
        {items.map((text, i) => (
          <li key={i} {...item(i, group)} className={cn("flex items-start gap-2 rounded-2xl", drag?.from === i && "opacity-40", drag && drag.over === i && drag.from !== i && "bg-accent-soft")}>
            <span aria-hidden title={tx("Drag to reorder")} className="mt-3 w-4 shrink-0 cursor-grab select-none text-subtle"><Icon name="grip" className="size-4" strokeWidth={2.6} /></span>
            <textarea
              rows={1}
              value={text}
              aria-label={`${label} ${i + 1}`}
              placeholder={examples[i % examples.length]}
              className="glass min-h-11 w-full resize-none rounded-2xl px-3.5 py-2.5 text-[15px] outline-none [field-sizing:content] placeholder:text-subtle"
              onChange={(e) => {
                // Pasting several lines fills several boxes.
                const parts = e.target.value.split("\n").map((p, k) => (k ? p.replace(/^\s*[-•*–]\s*/, "") : p));
                write([...items.slice(0, i), ...parts, ...items.slice(i + 1)]);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  insert(i);
                } else if (e.key === "Backspace" && !text && items.length > 1) {
                  e.preventDefault();
                  remove(i);
                  focus(Math.max(0, i - 1));
                }
              }}
            />
            {items.length > 1 && <IconBtn label={tx("Remove point")} icon="x" onClick={() => remove(i)} />}
          </li>
        ))}
      </ol>
      <button type="button" className={addButton} onClick={() => insert(items.length - 1)}>
        <Icon name="plus" className="size-4" /> {add}
      </button>
    </div>
  );
}

/** Type a value and press Enter (or comma) to add it as a tag. */
export function TagList({ label, hint, value, onChange, placeholder, suggestions = [] }: { label: string; hint: string; value: string; onChange: (v: string) => void; placeholder: string; suggestions?: string[] }) {
  const tx = useTx();
  const [draft, setDraft] = useState("");
  const items = listItems(value);
  const add = (text: string) => {
    const next = listItems(text).filter((x) => !items.includes(x));
    if (next.length) onChange([...items, ...next].join("\n"));
    setDraft("");
  };
  const { drag, item } = useSortable((from, to) => onChange(moveItems(items, [from], to).join("\n")));
  const unused = suggestions.filter((x) => !items.includes(x)).slice(0, 6);
  const key = (e: KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === ",") && !e.nativeEvent.isComposing) {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && items.length) onChange(items.slice(0, -1).join("\n"));
  };

  return (
    <div className="space-y-2" role="group" aria-label={label}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-subtle">{hint}</p>
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((x, i) => (
            <li key={`${x}-${i}`} {...item(i, label)} className={cn("flex max-w-full cursor-grab select-none items-center gap-1 rounded-full bg-accent-soft py-1 pr-1 pl-3 text-sm", drag?.from === i && "opacity-40", drag && drag.over === i && drag.from !== i && "outline outline-2 outline-dashed outline-[var(--accent)]")}>
              <span className="truncate">{x}</span>
              <button type="button" aria-label={`${tx("Remove")} ${x}`} className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-accent-soft" onClick={() => onChange(items.filter((_, k) => k !== i).join("\n"))}>
                <Icon name="x" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input value={draft} aria-label={label} placeholder={placeholder} onChange={(e) => (/[,\n]/.test(e.target.value) ? add(e.target.value) : setDraft(e.target.value))} onKeyDown={key} onBlur={() => draft.trim() && add(draft)} />
        <button type="button" className={cn(addButton, "shrink-0")} onClick={() => add(draft)}>
          <Icon name="plus" className="size-4" /> {tx("Add")}
        </button>
      </div>
      {unused.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {unused.map((x) => (
            <button key={x} type="button" onClick={() => add(x)} className="rounded-full border border-dashed border-line px-2.5 py-1 text-xs text-muted hover:bg-accent-soft hover:text-fg">+ {x}</button>
          ))}
        </div>
      )}
    </div>
  );
}

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const NATIVE: Record<CvLocale, string> = { en: "Native", hy: "Մայրենի", ru: "Родной" };
const COMMON: Record<CvLocale, string[]> = {
  en: ["Armenian", "English", "Russian", "French", "German", "Spanish"],
  hy: ["Հայերեն", "Անգլերեն", "Ռուսերեն", "Ֆրանսերեն", "Գերմաներեն", "Իսպաներեն"],
  ru: ["Армянский", "Английский", "Русский", "Французский", "Немецкий", "Испанский"],
};

/** A language per row, with its level chosen from buttons. */
export function LanguageList({ label, value, locale, onChange }: { label: string; value: string; locale: CvLocale; onChange: (v: string) => void }) {
  const tx = useTx();
  const items = (value ? value.split(value.includes("\n") ? "\n" : /,\s*(?![^()]*\))/) : []).map(parseLanguage);
  // A trailing newline keeps the "one per line" form even with a single row.
  const write = (next: { name: string; level: string }[]) => onChange(next.map((x) => formatLanguage(x.name, x.level)).join("\n") + (next.length === 1 ? "\n" : ""));
  const rows = value.endsWith("\n") && items.length === 2 && !items[1]!.name && !items[1]!.level ? items.slice(0, 1) : items;
  const used = rows.map((r) => r.name);

  return (
    <div className="space-y-2" role="group" aria-label={label}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-subtle">{tx("Add a language, then tap its level.")}</p>
      {rows.map((row, i) => {
        const native = row.level.toLowerCase() === NATIVE[locale].toLowerCase();
        const known = native || LEVELS.includes(row.level.toUpperCase());
        return (
          <div key={i} className="space-y-2 rounded-3xl bg-[var(--line)] p-3">
            <div className="flex items-center gap-2">
              <Input value={row.name} aria-label={`${label} ${i + 1}`} placeholder={COMMON[locale][i % COMMON[locale].length]} onChange={(e) => write(rows.map((r, k) => (k === i ? { ...r, name: e.target.value.replace(/[,\n]/g, "") } : r)))} />
              <IconBtn label={tx("Remove")} icon="trash" onClick={() => write(rows.filter((_, k) => k !== i))} />
            </div>
            <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={tx("Level")}>
              {[...LEVELS, NATIVE[locale], ...(row.level && !known ? [row.level] : [])].map((level) => {
                const active = level.toLowerCase() === row.level.toLowerCase();
                return (
                  <button key={level} type="button" role="radio" aria-checked={active} onClick={() => write(rows.map((r, k) => (k === i ? { ...r, level: active ? "" : level } : r)))} className={cn("rounded-full px-3 py-1 text-sm font-medium transition", active ? "bg-[var(--accent)] text-white" : "bg-accent-soft hover:brightness-110")}>
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={addButton} onClick={() => write([...rows, { name: "", level: "" }])}>
          <Icon name="plus" className="size-4" /> {tx("Add language")}
        </button>
        {COMMON[locale].filter((x) => !used.includes(x)).slice(0, 4).map((x) => (
          <button key={x} type="button" onClick={() => write([...rows.filter((r) => r.name || r.level), { name: x, level: "" }])} className="rounded-full border border-dashed border-line px-2.5 py-1 text-xs text-muted hover:bg-accent-soft hover:text-fg">+ {x}</button>
        ))}
      </div>
    </div>
  );
}
