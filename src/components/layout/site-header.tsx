"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/core/cn";
import { Icon, WithArrows } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { splitLocale } from "@/i18n/config";
import { designStrings } from "@/i18n/design-pages";
import { LocalLink, useLocale, useT } from "@/i18n/provider";
import { AccountButton } from "./account-button";
import { LanguageChips, LanguageSwitcher } from "./language-switcher";
import type { Section } from "@/config/sections";
import { mobileTabs } from "./nav-data";
import { SnowToggle } from "./snow";
import { ThemeToggle } from "./theme";

export { Logo };

function useActive() {
  const path = splitLocale(usePathname() ?? "/").rest;
  return (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
}

export interface HeaderProps {
  sections: Section[];
  labels: { allTools: string; allToolsNav: string; seeAll: string };
}

function ItemTile({ color, icon }: { color: string; icon: Section["icon"] }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: color }}>
      <Icon name={icon} className="size-[18px]" />
    </span>
  );
}

const PDF_GROUPS = [
  { id: "organize", hrefs: ["/pdf/merge", "/pdf/split", "/pdf/reorder", "/pdf/rotate", "/pdf/extract"] },
  { id: "optimize", hrefs: ["/pdf/compress", "/pdf/watermark", "/pdf/metadata"] },
  { id: "convert", hrefs: ["/pdf/images-to-pdf", "/pdf/pdf-to-images", "/pdf/pdf-to-text"] },
] as const;

function MenuItem({ item, color }: { item: Section["items"][number]; color: string }) {
  return (
    <li>
      <LocalLink href={item.href} className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-accent-soft">
        <ItemTile color={color} icon={item.icon} />
        <span className="min-w-0">
          <span className="block text-sm font-semibold"><WithArrows text={item.label} /></span>
        </span>
      </LocalLink>
    </li>
  );
}

export function SiteHeader({ sections, labels }: HeaderProps) {
  const t = useT();
  const groupNames = designStrings(useLocale()).menu;
  const pathname = usePathname();
  const isActive = useActive();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const main = sections.filter((s) => s.id !== "developers" && s.id !== "workspace");
  const files = sections.find((s) => s.id === "workspace");
  const sectionActive = (s: Section) => s.items.some((i) => isActive(i.href)) || isActive(s.href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A new page closes every menu (adjusting state while rendering, as React recommends over an effect).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMenu(null);
    setOpen(false);
  }

  useEffect(() => {
    if (!open && !menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMenu(null);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (menu && navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, menu]);

  const stopTimer = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  // The first menu opens at once. Switching waits a moment, so brushing past a neighbouring
  // button on the way down to the open menu doesn't swap it.
  const hoverOpen = (id: string) => {
    stopTimer();
    if (!menu) setMenu(id);
    else if (menu !== id) closeTimer.current = setTimeout(() => setMenu(id), 140);
  };
  // Generous, so a pointer that strays outside for a moment can come back.
  const hoverClose = () => {
    stopTimer();
    closeTimer.current = setTimeout(() => setMenu(null), 450);
  };
  const current = main.find((s) => s.id === menu);

  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className={cn("glass-bar relative mx-auto flex h-14 max-w-6xl items-center gap-1 rounded-2xl px-2 transition-shadow duration-300 sm:gap-2 sm:px-3", scrolled && "shadow-[0_16px_40px_-22px_rgb(0_0_0/0.5)]")}>
        <Logo className="shrink-0 pr-1" />
        <nav ref={navRef} aria-label="Main" className="ml-2 hidden min-w-0 items-center gap-0.5 xl:flex" onMouseLeave={hoverClose}>
          {main.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-expanded={menu === s.id}
              aria-controls="section-menu"
              // A mouse click keeps the menu that hovering just opened; Enter or Space toggles it.
              onClick={(e) => {
                stopTimer();
                setMenu((m) => (m === s.id && e.detail === 0 ? null : s.id));
              }}
              onMouseEnter={() => hoverOpen(s.id)}
              className={cn(
                "flex items-center gap-1 rounded-xl px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                menu === s.id || sectionActive(s) ? "bg-accent-soft text-fg" : "text-muted hover:bg-accent-soft hover:text-fg",
              )}
            >
              {s.navName}
              <Icon name="chevron-down" className={cn("size-3.5 opacity-60 transition", menu === s.id && "rotate-180")} />
            </button>
          ))}
          <LocalLink
            href="/tools"
            aria-current={isActive("/tools") ? "page" : undefined}
            onMouseEnter={hoverClose}
            className={cn("rounded-xl px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors", isActive("/tools") ? "bg-accent-soft text-fg" : "text-muted hover:bg-accent-soft hover:text-fg")}
          >
            {labels.allToolsNav}
          </LocalLink>
          {/* The see-through padding on top bridges the gap between the buttons and the panel. */}
          {current && (
            <div onMouseEnter={stopTimer} className="absolute top-[calc(100%-10px)] left-1/2 -translate-x-1/2 pt-[18px]">
            <div
              id="section-menu"
              className={cn("menu-surface animate-pop grid max-h-[calc(100dvh-6rem)] gap-2 overflow-y-auto rounded-3xl p-2", current.id === "pdf" ? "w-[min(940px,calc(100vw-2rem))] grid-cols-[1fr_200px]" : "w-[min(760px,calc(100vw-2rem))] grid-cols-[1fr_220px]")}
            >
              {current.id === "pdf" ? (
                <div className="grid grid-cols-3 gap-1 p-1">
                  {PDF_GROUPS.map((group) => (
                    <div key={group.id}>
                      <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold text-subtle">{groupNames[group.id]}</p>
                      <ul className="space-y-0.5">
                        {group.hrefs.flatMap((href) => current.items.filter((i) => i.href === href)).map((item) => (
                          <MenuItem key={item.href} item={item} color={current.color} />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-0.5 p-1">
                  {current.items.map((item) => (
                    <MenuItem key={item.href} item={item} color={current.color} />
                  ))}
                </ul>
              )}
              <div className="flex flex-col gap-3 rounded-2xl bg-[var(--line)] p-4">
                <ItemTile color={current.color} icon={current.icon} />
                <p className="font-semibold">{current.name}</p>
                <p className="text-sm leading-relaxed text-muted">{current.purpose}</p>
                <LocalLink href={current.href} className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-fg hover:underline">
                  {labels.seeAll} <Icon name="arrow-right" className="size-4" />
                </LocalLink>
              </div>
            </div>
            </div>
          )}
        </nav>
        <div className="ml-auto flex shrink-0 items-center sm:gap-1">
          <LocalLink href="/developers" className="hidden rounded-xl px-2.5 py-2 text-[13px] font-medium text-muted transition hover:bg-accent-soft hover:text-fg 2xl:inline-flex">
            {sections.find((s) => s.id === "developers")?.navName}
          </LocalLink>
          {/* Phones have no room for every button: snow and account live in the menu, and so does language on the narrowest. */}
          <span className="max-[359px]:hidden">
            <LanguageSwitcher />
          </span>
          <span className="hidden sm:contents">
            <SnowToggle />
          </span>
          <ThemeToggle />
          {files && (
            <LocalLink href={files.href} aria-label={files.name} title={files.name} aria-current={isActive(files.href) ? "page" : undefined} className="hidden size-10 place-items-center rounded-xl text-muted transition hover:bg-accent-soft hover:text-fg sm:grid">
              <Icon name={files.icon} />
            </LocalLink>
          )}
          <span className="hidden sm:contents">
            <AccountButton />
          </span>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-xl text-muted transition hover:bg-accent-soft hover:text-fg sm:size-10 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="glass-bar animate-pop mx-auto mt-2 max-h-[calc(100dvh-11rem)] max-w-6xl space-y-3 overflow-y-auto overscroll-contain rounded-3xl p-3 xl:hidden">
          <LocalLink href="/tools" className="flex min-h-12 items-center justify-between rounded-2xl bg-[var(--line)] px-4 font-semibold">
            {labels.allTools} <Icon name="arrow-right" className="size-4" />
          </LocalLink>
          {sections.map((s) => (
            <section key={s.id} aria-label={s.name} className="space-y-1">
              <p className="flex items-center gap-2 px-2 pt-1 text-xs font-bold tracking-[0.14em] text-subtle uppercase">
                <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.name}
              </p>
              <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                {s.items.map((item) => (
                  <li key={item.href}>
                    <LocalLink
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn("flex min-h-12 items-center gap-3 rounded-xl px-2 text-[15px] font-medium", isActive(item.href) ? "bg-accent-soft" : "hover:bg-accent-soft")}
                    >
                      <ItemTile color={s.color} icon={item.icon} />
                      <span className="min-w-0 truncate"><WithArrows text={item.label} /></span>
                    </LocalLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-1 pt-3">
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
