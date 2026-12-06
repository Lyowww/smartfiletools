"use client";

import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { cn } from "@/lib/core/cn";
import { Icon } from "./icon";

interface Opt {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

const SEARCH_FROM = 10;

/** Custom dropdown (listbox) with the same API as a native <select>: glass panel, keyboard support, search for long lists. */
export function Select({ id, value, onChange, disabled, className, children }: SelectProps) {
  const options = useMemo<Opt[]>(
    () =>
      Children.toArray(children).flatMap((c) => {
        if (!isValidElement(c)) return [];
        const p = c.props as { value?: string; children?: ReactNode };
        const label = Children.toArray(p.children).join("");
        return [{ value: String(p.value ?? label), label }];
      }),
    [children],
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const searchable = options.length > SEARCH_FROM;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function openMenu() {
    if (disabled) return;
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function pick(o: Opt | undefined) {
    if (!o) return;
    onChange({ target: { value: o.value }, currentTarget: { value: o.value } } as unknown as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    const last = shown.length - 1;
    const go = (i: number) => {
      e.preventDefault();
      setActive(Math.max(0, Math.min(last, i)));
    };
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") go(active + 1);
    else if (e.key === "ArrowUp") go(active - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else if (e.key === "Enter") {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === "Tab") setOpen(false);
  }

  return (
    <div ref={root} className="relative" onKeyDown={onKey}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-2xl bg-[var(--glass-a)] px-4 text-left text-sm text-fg shadow-[inset_0_1px_0.5px_var(--glass-highlight),inset_0_0_0_0.5px_var(--glass-edge)] backdrop-blur-xl transition hover:bg-[var(--glass-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-60",
          open && "ring-2 ring-[var(--ring)]",
          className,
        )}
      >
        <span className="truncate">{current?.label ?? "—"}</span>
        <Icon name="chevron-down" className={cn("size-4 shrink-0 text-subtle transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="animate-fade-up absolute z-50 mt-2 w-full overflow-hidden rounded-3xl bg-[color-mix(in_oklab,var(--bg)_90%,var(--accent))]/95 p-2 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.5),inset_0_1px_0.5px_var(--glass-highlight)] backdrop-blur-2xl">
          {searchable && (
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              aria-label="Search"
              placeholder="Search…"
              className="mb-1.5 h-10 w-full rounded-xl bg-[var(--line)] px-3 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          )}
          <ul ref={list} id={listId} role="listbox" className="max-h-64 overflow-auto overscroll-contain">
            {shown.length === 0 && <li className="px-3 py-2 text-sm text-subtle">—</li>}
            {shown.map((o, i) => (
              <li
                key={o.value}
                data-i={i}
                role="option"
                aria-selected={o.value === value}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={cn("flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm", i === active && "bg-accent-soft", o.value === value && "font-semibold text-accent")}
              >
                <span className="truncate">{o.label}</span>
                {o.value === value && <Icon name="check" className="size-4 shrink-0" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
