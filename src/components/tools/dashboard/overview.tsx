"use client";

import { useEffect, useState } from "react";
import { Badge, GlassCard } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";
import { useTx } from "@/i18n/editor-strings";
import { LOCALE_META } from "@/i18n/config";
import { LocalLink, useLocale } from "@/i18n/provider";
import { readActivity } from "@/lib/core/history";
import { getEntitlements, type PlanId } from "@/lib/plans/entitlements";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { listFiles, type WsFile } from "@/lib/workspace/store";
import { sitesApi, type SitesList } from "../sites/sites-client";
import { SignOutButton } from "./sign-out";

type IconName = React.ComponentProps<typeof Icon>["name"];

const ACTIONS: { href: string; icon: IconName; label: string; hint: string }[] = [
  { href: "/workspace", icon: "grid", label: "Build a website", hint: "Templates, 3D, publish" },
  { href: "/convert", icon: "convert", label: "Convert files", hint: "Any format to any" },
  { href: "/pdf", icon: "pdf", label: "PDF tools", hint: "Merge, split, compress" },
  { href: "/cv-builder", icon: "cv", label: "CV Studio", hint: "33 templates, ATS check" },
  { href: "/translate", icon: "translate", label: "Translate", hint: "Text and documents" },
  { href: "/ai", icon: "sparkles", label: "AI assistant", hint: "Ask, summarise, rewrite" },
];

function ago(ts: number, lang: string) {
  const f = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const s = Math.round((ts - Date.now()) / 1000);
  if (Math.abs(s) < 60) return f.format(s, "second");
  if (Math.abs(s) < 3600) return f.format(Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return f.format(Math.round(s / 3600), "hour");
  return f.format(Math.round(s / 86400), "day");
}

function Tile({ icon, value, label, sub }: { icon: IconName; value: string; label: string; sub?: string }) {
  return (
    <GlassCard className="flex items-center gap-4 p-4">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon name={icon} className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl leading-none font-semibold tabular-nums">{value}</p>
        <p className="mt-1 truncate text-sm text-muted">{label}</p>
        {sub && <p className="truncate text-xs text-subtle">{sub}</p>}
      </div>
    </GlassCard>
  );
}

/** Welcome, quick actions, key numbers, recent files and plan usage: the top of the dashboard. */
export function DashboardOverview({ email, name, plan, userId }: { email: string; name: string | null; plan: PlanId; userId: string | null }) {
  const tx = useTx();
  const lang = LOCALE_META[useLocale()].htmlLang;
  const ent = getEntitlements(plan);
  const [sites, setSites] = useState<SitesList | null>(null);
  const [files, setFiles] = useState<WsFile[] | null>(null);
  const [docs, setDocs] = useState<number | null>(null);
  const [activity, setActivity] = useState(0);
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    let off = false;
    sitesApi.list().then((d) => !off && setSites(d)).catch(() => {});
    listFiles().then((f) => !off && setFiles(f.filter((x) => !x.trashed))).catch(() => !off && setFiles([]));
    getSupabaseBrowser()
      ?.from("documents")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => !off && setDocs(count ?? 0));
    Promise.resolve().then(() => {
      if (off) return;
      setActivity(readActivity().length);
      setHour(new Date().getHours()); // after hydration: the server and the visitor have different clocks
    });
    return () => {
      off = true;
    };
  }, []);

  const shown = name?.trim() || email.split("@")[0] || "";
  const online = sites?.sites.filter((s) => s.published).length;
  const recent = [...(files ?? [])].sort((a, b) => b.openedAt - a.openedAt).slice(0, 5);
  const greeting = hour === null ? "Welcome back" : hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-5">
      <GlassCard strong className="relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent to-fuchsia-500 text-2xl font-semibold text-white shadow-lg">{shown.slice(0, 1).toUpperCase() || "?"}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">{tx(greeting)}</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{shown}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span className="truncate">{email}</span>
              <Badge tone={plan === "pro" ? "accent" : "neutral"}>{tx(plan === "pro" ? "Free+" : "Free plan")}</Badge>
            </p>
          </div>
          <SignOutButton />
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {ACTIONS.map((a) => (
          <LocalLink key={a.href} href={a.href} className="group glass snow-roof flex flex-col gap-2 rounded-[var(--radius)] p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-white">
              <Icon name={a.icon} className="size-5" />
            </span>
            <span className="text-sm leading-tight font-semibold">{tx(a.label)}</span>
            <span className="text-xs leading-snug text-subtle">{tx(a.hint)}</span>
          </LocalLink>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile icon="share" value={online === undefined ? "–" : String(online)} label={tx("Websites online")} sub={sites ? tx("{n} of {max} used", { n: sites.sites.length, max: sites.limit }) : undefined} />
        <Tile icon="home" value={files ? String(files.length) : "–"} label={tx("Files on this device")} sub={tx("Private, never uploaded")} />
        <Tile icon="download" value={userId ? (docs === null ? "–" : String(docs)) : "0"} label={tx("Saved in the cloud")} sub={tx("Documents in your account")} />
        <Tile icon="check" value={String(activity)} label={tx("Tools used")} sub={tx("Recent, on this device")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <GlassCard className="space-y-3 p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{tx("Continue where you left off")}</h2>
            <LocalLink href="/workspace" className="text-sm text-accent underline">
              {tx("All files")}
            </LocalLink>
          </div>
          {files === null ? (
            <p className="text-sm text-subtle">{tx("Loading…")}</p>
          ) : recent.length === 0 ? (
            <p className="text-sm text-muted">{tx("No files yet. Drop a file into Files to start; it opens in the right editor.")}</p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {recent.map((f) => (
                <li key={f.id}>
                  <LocalLink href={`/workspace/${f.id}`} className="flex items-center gap-3 rounded-xl py-2.5 transition hover:bg-accent-soft/60 sm:px-2">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-[11px] font-bold text-accent uppercase">{f.ext.slice(0, 4) || "file"}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{f.name}</span>
                      <span className="block text-xs text-subtle">{ago(f.openedAt || f.updatedAt, lang)}</span>
                    </span>
                    <Icon name="arrow-right" className="size-4 text-subtle" />
                  </LocalLink>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-5">
          <h2 className="font-semibold">{tx("Your limits")}</h2>
          <dl className="space-y-3 text-sm">
            {[
              [tx("AI requests per day"), String(ent.aiRequestsPerDay)],
              [tx("Largest file"), `${ent.maxFileMb} MB`],
              [tx("OCR pages per job"), String(ent.ocrPagesPerJob)],
              [tx("Files per job"), String(ent.maxFilesPerJob)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <dt className="text-muted">{k}</dt>
                <dd className="rounded-full bg-accent-soft px-2.5 py-0.5 font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-subtle">{tx("Everything is free. Your account only raises these limits.")}</p>
        </GlassCard>
      </div>
    </div>
  );
}
