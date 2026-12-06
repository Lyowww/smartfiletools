"use client";

import { useEffect, useState } from "react";
import { Button, GlassCard } from "@/components/ui/primitives";
import { useLocale, useT } from "@/i18n/provider";
import { LOCALE_META } from "@/i18n/config";
import { clearActivity, readActivity, type ActivityItem } from "@/lib/core/history";

function ago(ts: number, lang: string) {
  const fmt = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const s = Math.round((ts - Date.now()) / 1000);
  if (Math.abs(s) < 60) return fmt.format(s, "second");
  if (Math.abs(s) < 3600) return fmt.format(Math.round(s / 60), "minute");
  if (Math.abs(s) < 86400) return fmt.format(Math.round(s / 3600), "hour");
  return fmt.format(Math.round(s / 86400), "day");
}

export function RecentActivity() {
  const t = useT();
  const d = t.app.dash;
  const lang = LOCALE_META[useLocale()].htmlLang;
  const [items, setItems] = useState<ActivityItem[] | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
  useEffect(() => setItems(readActivity()), []);

  return (
    <GlassCard className="space-y-3 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{d.recent}</h2>
        {items && items.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => { clearActivity(); setItems([]); }}>
            {t.ui.clear}
          </Button>
        )}
      </div>
      {items === null ? (
        <p className="text-sm text-subtle">{d.loading}</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">{d.emptyRecent}</p>
      ) : (
        <ul className="divide-y divide-[var(--line)]">
          {items.slice(0, 12).map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0 truncate">
                {a.label}
                {a.fileName && <span className="text-subtle"> · {a.fileName}</span>}
              </span>
              <span className="shrink-0 text-xs text-subtle">{ago(a.at, lang)}</span>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
