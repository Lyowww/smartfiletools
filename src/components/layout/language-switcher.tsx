"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/core/cn";
import { LOCALE_META, LOCALES, localePath, splitLocale, type Locale } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/provider";

/** Globe dropdown: switches language while staying on the same page, and remembers the choice. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useT();
  const path = usePathname() ?? "/";
  const rest = splitLocale(path).rest;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function remember(l: Locale) {
    // eslint-disable-next-line react-hooks/immutability -- persisting the language choice is an event-handler side effect
    document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.nav.language}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold whitespace-nowrap text-muted transition hover:bg-accent-soft hover:text-fg"
      >
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z" />
        </svg>
        {LOCALE_META[locale].short}
      </button>
      {open && (
        <ul role="listbox" aria-label={t.nav.language} className="menu-surface animate-pop absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl p-1">
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              {/* Plain anchors: each language is a real, crawlable URL. */}
              <a
                href={localePath(l, rest)}
                hrefLang={LOCALE_META[l].htmlLang}
                lang={LOCALE_META[l].htmlLang}
                onClick={() => remember(l)}
                className={cn("flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition hover:bg-accent-soft", l === locale && "bg-accent-soft font-semibold")}
              >
                {LOCALE_META[l].label}
                <span className="text-xs text-subtle">{LOCALE_META[l].short}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Inline language links for the mobile menu. */
export function LanguageChips() {
  const locale = useLocale();
  const t = useT();
  const rest = splitLocale(usePathname() ?? "/").rest;
  return (
    <div role="group" aria-label={t.nav.language} className="flex flex-wrap gap-1">
      {LOCALES.map((l) => (
        <a
          key={l}
          href={localePath(l, rest)}
          hrefLang={LOCALE_META[l].htmlLang}
          lang={LOCALE_META[l].htmlLang}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={cn("rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition", l === locale ? "bg-accent text-accent-fg" : "text-muted hover:bg-accent-soft hover:text-fg")}
        >
          {LOCALE_META[l].label}
        </a>
      ))}
    </div>
  );
}
