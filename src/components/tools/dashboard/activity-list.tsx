"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, GlassCard } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { LOCALE_META } from "@/i18n/config";
import { useLocale } from "@/i18n/provider";
import { clearActivity, readActivity, type ActivityItem } from "@/lib/core/history";
import { Empty, Skeleton } from "./overview";

/** The full history, grouped by day inside a box of fixed height, so a long list never stretches the page. */
export function ActivityList() {
  const tx = useTx();
  const locale = LOCALE_META[useLocale()].htmlLang;
  const [items, setItems] = useState<ActivityItem[] | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    Promise.resolve().then(() => {
      setNow(Date.now());
      setItems(readActivity());
    });
  }, []);

  const groups = useMemo(() => {
    const day = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });
    const today = new Date(now).toDateString();
    const yesterday = new Date(now - 86_400_000).toDateString();
    const out: { key: string; title: string; rows: ActivityItem[] }[] = [];
    for (const a of items ?? []) {
      const d = new Date(a.at);
      const key = d.toDateString();
      const title = key === today ? tx("Today") : key === yesterday ? tx("Yesterday") : day.format(d);
      const last = out.at(-1);
      if (last?.key === key) last.rows.push(a);
      else out.push({ key, title, rows: [a] });
    }
    return out;
  }, [items, locale, tx, now]);

  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  return (
    <GlassCard className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">{tx("Recent activity")}</h2>
          <p className="text-xs text-muted">{tx("Kept on this device only. File names, never contents.")}</p>
        </div>
        {items && items.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => { clearActivity(); setItems([]); }}>
            {tx("Clear")}
          </Button>
        )}
      </div>
      {items === null ? (
        <Skeleton rows={4} />
      ) : items.length === 0 ? (
        <Empty text={tx("Nothing yet. Tools you use on this device appear here (file names only, never contents).")} />
      ) : (
        <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-2">
          {groups.map((g) => (
            <section key={g.key}>
              <h3 className="sticky top-0 z-10 -mx-1 bg-[var(--surface-strong,#10112a)]/90 px-1 py-1 text-xs font-semibold tracking-wide text-subtle uppercase backdrop-blur">{g.title}</h3>
              <ul>
                {g.rows.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 border-b border-[var(--line)] py-2.5 text-sm last:border-0">
                    <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">
                      {a.label}
                      {a.fileName && <span className="text-subtle"> · {a.fileName}</span>}
                    </span>
                    <time className="shrink-0 text-xs text-subtle tabular-nums" dateTime={new Date(a.at).toISOString()}>
                      {time.format(a.at)}
                    </time>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
