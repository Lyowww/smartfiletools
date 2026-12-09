"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Badge, GlassCard } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { splitLocale } from "@/i18n/config";
import { LocalLink } from "@/i18n/provider";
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
  return (
    <>
      <GlassCard strong className="flex items-center gap-3 p-4 lg:flex-col lg:items-stretch lg:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent to-fuchsia-500 text-xl font-semibold text-white shadow-md">{shown.slice(0, 1).toUpperCase() || "?"}</span>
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
      </GlassCard>
      <nav aria-label={tx("Dashboard")} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {NAV.map((n) => {
          const active = n.href === "/dashboard" ? path === "/dashboard" : path.startsWith(n.href);
          return (
            <LocalLink
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={cn("flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition", active ? "bg-accent text-accent-fg shadow-md" : "text-muted hover:bg-accent-soft hover:text-fg")}
            >
              <Icon name={n.icon} className="size-[18px]" />
              {tx(n.label)}
              {n.href.endsWith("plans") && <span className="rounded-full bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-300 uppercase">{tx("New")}</span>}
            </LocalLink>
          );
        })}
      </nav>
      <div className="lg:hidden">
        <SignOutButton />
      </div>
    </>
  );
}

/** Frame for every dashboard page: side menu on desktop, scrolling tabs on a phone. */
export function DashboardShell({ userId, email, children }: { userId: string; email: string; children: ReactNode }) {
  return (
    <AccountProvider userId={userId} email={email}>
      <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <aside className="space-y-3 lg:sticky lg:top-24">
          <Menu />
        </aside>
        <div className="min-w-0 space-y-5">{children}</div>
      </div>
    </AccountProvider>
  );
}
