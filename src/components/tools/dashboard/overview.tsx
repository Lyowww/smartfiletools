"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { GlassCard } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { LOCALE_META } from "@/i18n/config";
import { LocalLink, useLocale } from "@/i18n/provider";
import { readActivity, type ActivityItem } from "@/lib/core/history";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { listFiles, type WsFile } from "@/lib/workspace/store";
import { sitesApi, type SitesList } from "../sites/sites-client";
import { useAccount } from "./account";

type IconName = React.ComponentProps<typeof Icon>["name"];

const ACTIONS: { href: string; icon: IconName; label: string; hint: string }[] = [
  { href: "/workspace", icon: "grid", label: "Build a website", hint: "Templates, 3D, publish" },
  { href: "/convert", icon: "convert", label: "Convert files", hint: "Popular file formats" },
  { href: "/pdf", icon: "pdf", label: "PDF tools", hint: "Merge, split, compress" },
  { href: "/cv-builder", icon: "cv", label: "CV Studio", hint: "33 templates, ATS check" },
  { href: "/translate", icon: "translate", label: "Translate", hint: "Text and documents" },
  { href: "/ai", icon: "sparkles", label: "AI assistant", hint: "Ask, summarise, rewrite" },
];

export function ago(ts: number, lang: string) {
  const f = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const s = Math.round((ts - Date.now()) / 1000);
  if (Math.abs(s) < 60) return f.format(s, "second");
  if (Math.abs(s) < 3600) return f.format(Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return f.format(Math.round(s / 3600), "hour");
  return f.format(Math.round(s / 86400), "day");
}

function Tile({ icon, value, label, sub, href }: { icon: IconName; value: string; label: string; sub?: string; href: string }) {
  return (
    <LocalLink href={href} className="group block">
      <GlassCard className="flex h-full items-start gap-3 p-4 transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <Icon name={icon} className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-2xl leading-none font-semibold tabular-nums">{value}</p>
          <p className="mt-1 text-sm leading-snug text-muted">{label}</p>
          {sub && <p className="text-xs leading-snug text-subtle">{sub}</p>}
        </div>
      </GlassCard>
    </LocalLink>
  );
}

function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-semibold">{title}</h2>
      {href && (
        <LocalLink href={href} className="text-sm text-accent hover:underline">
          {more}
        </LocalLink>
      )}
    </div>
  );
}

/** Everything at a glance, kept short: details live on their own pages. */
export function DashboardOverview() {
  const tx = useTx();
  const lang = LOCALE_META[useLocale()].htmlLang;
  const acc = useAccount();
  const [sites, setSites] = useState<SitesList | null>(null);
  const [files, setFiles] = useState<WsFile[] | null>(null);
  const [docs, setDocs] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityItem[] | null>(null);
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    let off = false;
    sitesApi.list().then((d) => !off && setSites(d)).catch(() => !off && setSites({ sites: [], rootDomain: "", domainsEnabled: false, limit: 3 }));
    listFiles().then((f) => !off && setFiles(f.filter((x) => !x.trashed))).catch(() => !off && setFiles([]));
    Promise.resolve(getSupabaseBrowser()?.from("documents").select("id", { count: "exact", head: true })).then((r) => !off && setDocs(r?.count ?? 0));
    Promise.resolve().then(() => {
      if (off) return;
      setActivity(readActivity());
      setHour(new Date().getHours()); // after hydration: server and visitor clocks differ
    });
    return () => {
      off = true;
    };
  }, []);

  const shown = acc.name?.trim() || acc.email.split("@")[0] || "";
  const greeting = hour === null ? "Welcome back" : hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const online = sites?.sites.filter((s) => s.published).length;
  const recent = [...(files ?? [])].sort((a, b) => b.openedAt - a.openedAt).slice(0, 4);
  const latestSites = (sites?.sites ?? []).slice(0, 3);

  return (
    <>
      <GlassCard strong className="relative overflow-hidden p-6 sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-12 size-72 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted">{tx(greeting)}</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{acc.ready ? shown : " "}</h1>
            <p className="mt-1 text-sm text-muted">{tx("Here is what is happening in your account.")}</p>
          </div>
          {acc.plan !== "pro" && (
            <LocalLink href="/dashboard/plans" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110">
              <Icon name="sparkles" className="size-4" /> {tx("See Pro, coming soon")}
            </LocalLink>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile href="/dashboard/websites" icon="share" value={online === undefined ? "–" : String(online)} label={tx("Websites online")} sub={sites ? tx("{n} of {max} used", { n: sites.sites.length, max: sites.limit }) : undefined} />
        <Tile href="/workspace" icon="home" value={files ? String(files.length) : "–"} label={tx("Files on this device")} sub={tx("Private, never uploaded")} />
        <Tile href="/dashboard/files" icon="download" value={docs === null ? "–" : String(docs)} label={tx("Saved in the cloud")} sub={tx("Documents in your account")} />
        <Tile href="/dashboard/activity" icon="check" value={activity ? String(activity.length) : "–"} label={tx("Tools used")} sub={tx("Recent, on this device")} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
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

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <GlassCard className="space-y-3 p-5">
          <SectionHead title={tx("Continue where you left off")} href="/workspace" more={tx("All files")} />
          {files === null ? (
            <Skeleton rows={3} />
          ) : recent.length === 0 ? (
            <Empty text={tx("No files yet. Drop a file into Files to start; it opens in the right editor.")} />
          ) : (
            <ul className="space-y-1">
              {recent.map((f) => (
                <li key={f.id}>
                  <LocalLink href={`/workspace/${f.id}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-accent-soft/60">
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

        <GlassCard className="space-y-3 p-5">
          <SectionHead title={tx("My websites")} href="/dashboard/websites" more={tx("Manage")} />
          {sites === null ? (
            <Skeleton rows={2} />
          ) : latestSites.length === 0 ? (
            <Empty text={tx("Nothing published yet. Open a website in your files, press Publish and it gets its own link.")} />
          ) : (
            <ul className="space-y-1">
              {latestSites.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-xl p-2">
                  <span className={`size-2.5 shrink-0 rounded-full ${s.published ? "bg-success" : "bg-subtle"}`} aria-label={tx(s.published ? "Online" : "Offline")} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.title || s.name}</span>
                    <a href={s.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-accent hover:underline">
                      {s.url.replace(/^https?:\/\//, "")}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>

      <GlassCard className="space-y-3 p-5">
        <SectionHead title={tx("Recent activity")} href="/dashboard/activity" more={tx("View all")} />
        {activity === null ? (
          <Skeleton rows={3} />
        ) : activity.length === 0 ? (
          <Empty text={tx("Nothing yet. Tools you use on this device appear here (file names only, never contents).")} />
        ) : (
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {activity.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 border-b border-[var(--line)] py-2 text-sm last:border-0">
                <span className="min-w-0 truncate">{a.label}</span>
                <span className="shrink-0 text-xs text-subtle">{ago(a.at, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </>
  );
}

export function Skeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl bg-accent-soft" />
      ))}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-[var(--line)] p-4 text-sm text-muted">{text}</p>;
}
