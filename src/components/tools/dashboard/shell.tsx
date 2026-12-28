"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Badge, GlassCard } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { splitLocale } from "@/i18n/config";
import { LocalLink, useLocale } from "@/i18n/provider";
import { SECTION_COLORS } from "@/config/section-colors";
import { sectionStrings, type SectionId } from "@/i18n/sections";
import { cn } from "@/lib/core/cn";
import { AccountProvider, useAccount } from "./account";
import { SignOutButton } from "./sign-out";

const NAV: { href: string; label: string; icon: React.ComponentProps<typeof Icon>["name"] }[] = [
  { href: "/dashboard", label: "Overview", icon: "home" },
  { href: "/dashboard/websites", label: "Websites", icon: "share" },
  { href: "/dashboard/files", label: "Cloud files", icon: "download" },
  { href: "/dashboard/activity", label: "Activity", icon: "calendar" },
  { href: "/dashboard/plans", label: "Plans", icon: "sparkles" },
];

function Menu() {
  const tx = useTx();
  const a = useAccount();
  const path = splitLocale(usePathname()).rest.replace(/\/$/, "") || "/";
  const shown = a.name?.trim() || a.email.split("@")[0] || "";
  const names = sectionStrings(useLocale()).names;
  return (
    <GlassCard strong className="space-y-3 p-3">
      <div className="flex items-center gap-3 rounded-2xl p-2 lg:flex-col lg:items-stretch lg:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="bg-grad grid size-11 shrink-0 place-items-center rounded-[13px] text-lg font-semibold">{shown.slice(0, 1).toUpperCase() || "?"}</span>
          <div className="min-w-0">
            <p className={cn("truncate font-semibold", !a.ready && "h-5 w-28 animate-pulse rounded bg-accent-soft")}>{a.ready ? shown : ""}</p>
            <p className="truncate text-xs text-muted">{a.email}</p>
            <Badge tone={a.plan === "pro" ? "accent" : "neutral"} className="mt-1">
              {tx(a.plan === "pro" ? "Pro" : "Free plan")}
            </Badge>
          </div>
        </div>
        <div className="hidden lg:block">
          <SignOutButton />
        </div>
      </div>
      <nav aria-label={tx("Dashboard")} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {NAV.map((n) => {
          const active = n.href === "/dashboard" ? path === "/dashboard" : path.startsWith(n.href);
          return (
            <LocalLink
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={cn("flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition", active ? "bg-accent-soft text-fg shadow-[inset_0_0_0_1px_var(--glass-edge)]" : "text-muted hover:bg-accent-soft hover:text-fg")}
            >
              <Icon name={n.icon} className="size-[18px]" />
              {tx(n.label)}
              {n.href.endsWith("plans") && <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-accent uppercase">{tx("New")}</span>}
            </LocalLink>
          );
        })}
      </nav>
      <div className="hidden border-t border-line pt-3 lg:block">
        <p className="px-3.5 pb-1.5 text-[11px] font-bold tracking-[0.14em] text-subtle uppercase">{tx("Tools")}</p>
        {SHORTCUTS.map((s) => (
          <LocalLink key={s.id} href={s.href} className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-muted transition hover:bg-accent-soft hover:text-fg">
            <span className="size-2 rounded-full" style={{ background: SECTION_COLORS[s.id] }} aria-hidden />
            {names[s.id]}
          </LocalLink>
        ))}
      </div>
      <div className="lg:hidden">
        <SignOutButton />
      </div>
    </GlassCard>
  );
}

const SHORTCUTS: { id: SectionId; href: string }[] = [
  { id: "pdf", href: "/pdf" },
  { id: "convert", href: "/convert" },
  { id: "ocr", href: "/ocr" },
  { id: "ai", href: "/ai" },
  { id: "cv", href: "/cv" },
  { id: "websites", href: "/websites" },
  { id: "developers", href: "/developers" },
];

/** Frame for every dashboard page: side menu on desktop, scrolling tabs on a phone. */
export function DashboardShell({ userId, email, children }: { userId: string; email: string; children: ReactNode }) {
  return (
    <AccountProvider userId={userId} email={email}>
      <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <Menu />
        </aside>
        <div className="min-w-0 space-y-5">{children}</div>
      </div>
    </AccountProvider>
  );
}
