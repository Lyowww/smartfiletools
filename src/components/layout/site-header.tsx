"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/core/cn";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { splitLocale } from "@/i18n/config";
import { LocalLink, useT } from "@/i18n/provider";
import { AccountButton } from "./account-button";
import { LanguageChips, LanguageSwitcher } from "./language-switcher";
import { mobileTabs, primaryNav } from "./nav-data";
import { SnowToggle } from "./snow";
import { ThemeToggle } from "./theme";

export { Logo };

function useActive() {
  const path = splitLocale(usePathname() ?? "/").rest;
  return (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
}

export function SiteHeader() {
  const t = useT();
  const isActive = useActive();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = primaryNav(t);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className={cn("glass-bar snow-roof mx-auto flex h-14 max-w-6xl items-center gap-1 rounded-full px-2 transition-shadow duration-300 sm:gap-2 sm:px-3", scrolled && "shadow-[0_16px_40px_-22px_rgb(20_30_80/0.45)]")}>
        <Logo className="shrink-0 pr-1" />
        <nav aria-label="Main" className="ml-1 hidden min-w-0 items-center lg:flex xl:ml-3">
          {nav.map((item) => (
            <LocalLink
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn("rounded-full px-2 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors xl:px-2.5 xl:text-sm", isActive(item.href) ? "bg-accent-soft text-fg" : "text-muted hover:bg-accent-soft hover:text-fg")}
            >
              {item.label}
            </LocalLink>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center sm:gap-1">
          <span className="free-pill hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap xl:inline-flex">
            <span className="size-1.5 rounded-full bg-success" aria-hidden /> {t.free.pill}
          </span>
          {/* Phones have no room for every button: snow and account live in the menu, and so does language on the narrowest. */}
          <span className="max-[359px]:hidden">
            <LanguageSwitcher />
          </span>
          <span className="hidden sm:contents">
            <SnowToggle />
          </span>
          <ThemeToggle />
          <span className="hidden sm:contents">
            <AccountButton />
          </span>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-accent-soft hover:text-fg sm:size-10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>
      {/* Icicles hang from their own strip: drawn on the frosted bar they leave a seam. */}
      <div aria-hidden className="snow-icicles relative mx-auto h-0 max-w-6xl" />
      {open && (
        <div id="mobile-menu" className="glass-bar animate-pop mx-auto mt-2 max-h-[calc(100dvh-11rem)] max-w-6xl space-y-2 overflow-y-auto overscroll-contain rounded-[28px] p-2 lg:hidden">
          <nav aria-label="Mobile" className="grid grid-cols-2 gap-0.5">
            {nav.map((item) => (
              <LocalLink
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium", isActive(item.href) ? "bg-accent-soft" : "hover:bg-accent-soft")}
              >
                <Icon name={item.icon} className="size-5 shrink-0 text-accent" />
                <span className="min-w-0 truncate">{item.label}</span>
              </LocalLink>
            ))}
            <LocalLink href="/dashboard" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium hover:bg-accent-soft">
              <Icon name="user" className="size-5 shrink-0 text-accent" />
              <span className="min-w-0 truncate">{t.nav.dashboard}</span>
            </LocalLink>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-1 pt-2">
            <LanguageChips />
            <span className="sm:hidden">
              <SnowToggle />
            </span>
            <span className="free-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-success" aria-hidden /> {t.free.pill}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

/** Bottom tab bar for small screens — thumb-reachable primary destinations. */
export function MobileTabBar() {
  const t = useT();
  const isActive = useActive();
  return (
    <nav aria-label="Quick navigation" className="no-print fixed inset-x-3 bottom-3 z-40 sm:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <ul className="glass-bar grid grid-cols-5 rounded-2xl p-1">
        {mobileTabs(t).map((tab) => {
          const active = isActive(tab.href);
          return (
            <li key={tab.href}>
              <LocalLink href={tab.href} aria-current={active ? "page" : undefined} className={cn("flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[11px] font-medium transition", active ? "bg-accent-soft text-accent" : "text-muted")}>
                <Icon name={tab.icon} className="size-5" />
                <span className="w-full truncate text-center">{tab.label}</span>
              </LocalLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
