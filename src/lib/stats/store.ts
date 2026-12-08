import { promises as fs } from "node:fs";
import path from "node:path";
import { STAT_EVENTS, type StatEvent } from "./events";

/** Anonymous, aggregate-only usage counters. No identifiers, file names or contents are ever stored. */

export interface StatsSnapshot {
  counts: Record<StatEvent, number>;
  total: number;
  since: string;
  /** Actions per day for the last 30 days, oldest first (real counts). */
  daily: { date: string; count: number }[];
  /** Per-counter daily series (same 30 days, oldest first). */
  series: Record<StatEvent, number[]>;
}

type Days = Record<string, number>;
type DaysBy = Record<string, Partial<Record<StatEvent, number>>>;
const DAYS_SHOWN = 30;
const today = () => new Date().toISOString().slice(0, 10);

function lastDays(days: Days): { date: string; count: number }[] {
  const out: { date: string; count: number }[] = [];
  for (let i = DAYS_SHOWN - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    out.push({ date, count: days[date] ?? 0 });
  }
  return out;
}

function prune(days: Days): Days {
  const keep = new Set(lastDays(days).map((d) => d.date));
  return Object.fromEntries(Object.entries(days).filter(([d]) => keep.has(d)));
}

export interface StatsStore {
  increment(event: StatEvent): Promise<void>;
  snapshot(): Promise<StatsSnapshot>;
}

const empty = (): Record<StatEvent, number> => ({ conversion: 0, pdf: 0, cv: 0, ocr: 0, ai: 0, translate: 0 });

function seriesOf(by: DaysBy): Record<StatEvent, number[]> {
  const dates = lastDays({}).map((d) => d.date);
  return Object.fromEntries(STAT_EVENTS.map((e) => [e, dates.map((d) => by[d]?.[e] ?? 0)])) as Record<StatEvent, number[]>;
}

function toSnapshot(counts: Record<StatEvent, number>, since: string, days: Days = {}, by: DaysBy = {}): StatsSnapshot {
  return { counts, total: STAT_EVENTS.reduce((n, e) => n + counts[e], 0), since, daily: lastDays(days), series: seriesOf(by) };
}

export class MemoryStatsStore implements StatsStore {
  private counts = empty();
  private since = new Date().toISOString();
  private days: Days = {};
  private by: DaysBy = {};
  async increment(event: StatEvent) {
    this.counts[event] += 1;
    this.days[today()] = (this.days[today()] ?? 0) + 1;
    this.by[today()] = { ...this.by[today()], [event]: (this.by[today()]?.[event] ?? 0) + 1 };
  }
  async snapshot() {
    return toSnapshot({ ...this.counts }, this.since, this.days, this.by);
  }
}

/** Persists to a small JSON file so totals survive restarts (set STATS_FILE; defaults to .data/stats.json). */
export class FileStatsStore implements StatsStore {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private readonly file: string) {}

  private async read(): Promise<{ counts: Record<StatEvent, number>; since: string; days: Days; by: DaysBy }> {
    try {
      const raw = JSON.parse(await fs.readFile(this.file, "utf8")) as { counts?: Partial<Record<StatEvent, number>>; since?: string; days?: Record<string, unknown>; by?: Record<string, Record<string, unknown>> };
      const counts = empty();
      for (const e of STAT_EVENTS) {
        const v = raw.counts?.[e];
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) counts[e] = Math.floor(v);
      }
      const days: Days = {};
      for (const [d, v] of Object.entries(raw.days ?? {})) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && typeof v === "number" && v >= 0) days[d] = Math.floor(v);
      const by: DaysBy = {};
      for (const [d, row] of Object.entries(raw.by ?? {})) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !row || typeof row !== "object") continue;
        by[d] = {};
        for (const e of STAT_EVENTS) {
          const v = row[e];
          if (typeof v === "number" && v >= 0) by[d]![e] = Math.floor(v);
        }
      }
      return { counts, since: typeof raw.since === "string" ? raw.since : new Date().toISOString(), days, by };
    } catch {
      return { counts: empty(), since: new Date().toISOString(), days: {}, by: {} };
    }
  }

  increment(event: StatEvent) {
    const run = this.queue.then(async () => {
      const data = await this.read();
      data.counts[event] += 1;
      data.days[today()] = (data.days[today()] ?? 0) + 1;
      data.by[today()] = { ...data.by[today()], [event]: (data.by[today()]?.[event] ?? 0) + 1 };
      data.days = prune(data.days);
      data.by = Object.fromEntries(Object.entries(data.by).filter(([d]) => d in data.days));
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      await fs.writeFile(this.file, JSON.stringify(data));
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  async snapshot() {
    await this.queue;
    const d = await this.read();
    return toSnapshot(d.counts, d.since, d.days, d.by);
  }
}

export type Query = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

/**
 * Permanent, anonymous counters in Postgres (Neon). One row per day, kind, name and language:
 * "use" feeds the home page, "tool", "ai" and "translate" are for the admin panel.
 */
export class NeonStatsStore implements StatsStore {
  private ready: Promise<unknown> | null = null;
  constructor(private readonly query: Query) {}

  private setup() {
    this.ready ??= this.query(
      "CREATE TABLE IF NOT EXISTS sft_counts (day date NOT NULL, kind text NOT NULL, name text NOT NULL, locale text NOT NULL DEFAULT '', count bigint NOT NULL DEFAULT 0, PRIMARY KEY (day, kind, name, locale))",
    ).catch((err) => {
      this.ready = null;
      throw err;
    });
    return this.ready;
  }

  async record(kind: string, name: string, locale = "") {
    await this.setup();
    await this.query("INSERT INTO sft_counts (day, kind, name, locale, count) VALUES ($1, $2, $3, $4, 1) ON CONFLICT (day, kind, name, locale) DO UPDATE SET count = sft_counts.count + 1", [today(), kind, name, locale]);
  }

  increment(event: StatEvent) {
    return this.record("use", event);
  }

  /** Daily rows of the last `days` days, for the admin panel. */
  async rows(days: number): Promise<{ day: string; kind: string; name: string; locale: string; count: number }[]> {
    await this.setup();
    const from = new Date(Date.now() - (days - 1) * 86_400_000).toISOString().slice(0, 10);
    const rows = await this.query("SELECT to_char(day, 'YYYY-MM-DD') AS day, kind, name, locale, count FROM sft_counts WHERE day >= $1 ORDER BY day", [from]);
    return rows.map((r) => ({ day: String(r.day), kind: String(r.kind), name: String(r.name), locale: String(r.locale), count: Number(r.count) || 0 }));
  }

  async snapshot() {
    await this.setup();
    const [totals, first, recent] = await Promise.all([
      this.query("SELECT name, SUM(count) AS count FROM sft_counts WHERE kind = 'use' GROUP BY name"),
      this.query("SELECT to_char(MIN(day), 'YYYY-MM-DD') AS day FROM sft_counts WHERE kind = 'use'"),
      this.rows(DAYS_SHOWN),
    ]);
    const counts = empty();
    for (const r of totals) if (STAT_EVENTS.includes(r.name as StatEvent)) counts[r.name as StatEvent] = Number(r.count) || 0;
    const days: Days = {};
    const by: DaysBy = {};
    for (const r of recent) {
      if (r.kind !== "use" || !STAT_EVENTS.includes(r.name as StatEvent)) continue;
      days[r.day] = (days[r.day] ?? 0) + r.count;
      by[r.day] = { ...by[r.day], [r.name]: (by[r.day]?.[r.name as StatEvent] ?? 0) + r.count };
    }
    return toSnapshot(counts, first[0]?.day ? new Date(String(first[0].day)).toISOString() : new Date().toISOString(), days, by);
  }
}

let neonStore: NeonStatsStore | null = null;
/** The database, when DATABASE_URL (or Vercel's POSTGRES_URL) is set. */
export function getDatabase(): NeonStatsStore | null {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) return null;
  neonStore ??= new NeonStatsStore(async (text, params) => {
    const { neon } = await import("@neondatabase/serverless");
    return (await neon(url).query(text, params)) as Record<string, unknown>[];
  });
  return neonStore;
}

/** Counts something for the admin panel. Never fails the request it is part of. */
export async function track(kind: string, name: string, locale = ""): Promise<void> {
  await getDatabase()
    ?.record(kind, name, locale)
    .catch(() => undefined);
}

/**
 * Owner-supplied figures from your other site/analytics, added on top of the live counters.
 *   STATS_BASELINE        {"conversion":1200,"pdf":340,"cv":150,"ocr":80,"ai":60,"translate":20}
 *   STATS_BASELINE_DAILY  JSON array of daily totals, OR an object with one array per counter, e.g. {"conversion":[..],"pdf":[..]}
 *                         (oldest first, ending today, up to 30 numbers each)
 *   STATS_SINCE           ISO date the figures start from (e.g. 2025-01-01)
 */
export function applyBaseline(snap: StatsSnapshot, env: Record<string, string | undefined> = process.env): StatsSnapshot {
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  let counts = snap.counts;
  let daily = snap.daily;
  let series = snap.series;
  let since = snap.since;
  try {
    if (env.STATS_BASELINE) {
      const b = JSON.parse(env.STATS_BASELINE) as Record<string, unknown>;
      counts = { ...counts };
      for (const e of STAT_EVENTS) counts[e] += num(b[e]);
    }
    if (env.STATS_BASELINE_DAILY) {
      const raw = JSON.parse(env.STATS_BASELINE_DAILY) as unknown;
      const align = (arr: unknown): number[] => {
        const base = (Array.isArray(arr) ? arr : []).slice(-daily.length).map(num);
        return Array.from({ length: daily.length }, (_, i) => base[i - (daily.length - base.length)] ?? 0);
      };
      if (Array.isArray(raw)) {
        const base = align(raw);
        daily = daily.map((d, i) => ({ ...d, count: d.count + base[i]! }));
      } else if (raw && typeof raw === "object") {
        // {"conversion":[...],"pdf":[...]} — one series per counter; the total line is their sum.
        series = { ...series };
        for (const e of STAT_EVENTS) {
          const base = align((raw as Record<string, unknown>)[e]);
          series[e] = series[e].map((v, i) => v + base[i]!);
        }
        daily = daily.map((d, i) => ({ ...d, count: STAT_EVENTS.reduce((n, e) => n + series[e][i]!, 0) }));
      }
    }
    if (env.STATS_SINCE && !Number.isNaN(Date.parse(env.STATS_SINCE))) since = new Date(env.STATS_SINCE).toISOString();
  } catch {
    /* malformed env: ignore, show live counts only */
  }
  return { counts, total: STAT_EVENTS.reduce((n, e) => n + counts[e], 0), since, daily, series };
}

let store: StatsStore | null = null;
export function getStatsStore(): StatsStore {
  store ??= getDatabase() ?? new FileStatsStore(process.env.STATS_FILE ?? path.join(process.cwd(), ".data", "stats.json"));
  return store;
}

