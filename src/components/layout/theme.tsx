"use client";

import { Icon } from "@/components/ui/icon";
import { useT } from "@/i18n/provider";

const KEY = "sft-theme";

/** Inline script that sets the theme class before paint (prevents a flash). */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export function ThemeToggle() {
  const t = useT();
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      /* storage unavailable — theme still applies for this visit */
    }
  }

  return (
    <button type="button" onClick={toggle} className="grid size-9 shrink-0 sm:size-10 place-items-center rounded-xl text-muted transition hover:bg-accent-soft hover:text-fg" aria-label={t.nav.theme}>
      <Icon name="moon" className="size-5 dark:hidden" />
      <Icon name="sun" className="hidden size-5 dark:block" />
    </button>
  );
}
