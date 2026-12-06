"use client";

import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/primitives";
import { LOCALE_META } from "@/i18n/config";
import { fmt } from "@/i18n/dictionaries";
import { useLocale, useT } from "@/i18n/provider";
import { STAT_EVENTS, type StatEvent } from "@/lib/stats/events";

interface Snapshot {
  counts: Record<StatEvent, number>;
  total: number;
  since: string;
  daily?: { date: string; count: number }[];
  series: Record<StatEvent, number[]>;
}

/** Real totals only: the section appears as soon as the first real action has been counted. */
const MIN_TOTAL = 1;

/** Exact below 1,000; from 1,000 up, round DOWN to the hundred and add "+" so it is always true. */
export function roundedFloor(n: number): { value: number; plus: boolean } {
  if (n < 1000) return { value: n, plus: false };
  const p = n < 10000 ? 100 : n < 100000 ? 1000 : 10000;
  return { value: Math.floor(n / p) * p, plus: true };
}

const SERIES_COLORS: Record<StatEvent, string> = {
  conversion: "#7a5cff",
  pdf: "#2aa9f2",
  cv: "#f0668b",
  ocr: "#f5a524",
  ai: "#18b88a",
  translate: "#a855f7",
};

/** Smooth path through points (monotone-ish Catmull-Rom → Bezier). */
function smooth(pts: readonly (readonly [number, number])[]): string {
  if (pts.length < 2) return "";
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!, p1 = pts[i]!, p2 = pts[i + 1]!, p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function niceMax(v: number) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v))));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

/** Multi-line activity chart with gridlines, value axis, legend and hover tooltip. */
function ActivityChart({ snap, lang, label, names }: { snap: Snapshot; lang: string; label: string; names: Record<StatEvent, string> }) {
  const daily = snap.daily!;
  const [hover, setHover] = useState<number | null>(null);
  const active = STAT_EVENTS.filter((e) => snap.series?.[e]?.some((v) => v > 0));
  const multi = active.length >= 2;
  const lines: { key: string; color: string; name: string; values: number[] }[] = multi
    ? active.map((e) => ({ key: e, color: SERIES_COLORS[e], name: names[e], values: snap.series[e] }))
    : [{ key: "total", color: "var(--accent)", name: label, values: daily.map((d) => d.count) }];
  const W = 900, H = 260, L = 38, R = 12, T = 12, B = 26;
  const max = niceMax(Math.max(1, ...lines.flatMap((l) => l.values)));
  const x = (i: number) => L + (i / (daily.length - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const fmtDay = (d: string) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).format(new Date(d));
  const num = new Intl.NumberFormat(lang);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const xTicks = [0, 7, 14, 21, daily.length - 1];

  return (
    <GlassCard className="space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        {multi && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {lines.map((l) => (
              <li key={l.key} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: l.color }} /> {l.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-pan-y"
          role="img"
          aria-label={label}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * W;
            setHover(Math.max(0, Math.min(daily.length - 1, Math.round(((px - L) / (W - L - R)) * (daily.length - 1)))));
          }}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            {lines.map((l) => (
              <linearGradient key={l.key} id={`a-${l.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={l.color} stopOpacity={multi ? 0.14 : 0.3} />
                <stop offset="100%" stopColor={l.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v === 0 ? undefined : "3 4"} />
              <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">
                {num.format(v)}
              </text>
            </g>
          ))}
          {xTicks.map((i) => (
            <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === daily.length - 1 ? "end" : "middle"} fontSize="10" fill="var(--fg-subtle)">
              {fmtDay(daily[i]!.date)}
            </text>
          ))}
          {lines.map((l) => {
            const pts = l.values.map((v, i) => [x(i), y(v)] as const);
            const d = smooth(pts);
            return (
              <g key={l.key}>
                <path d={`${d} L${x(daily.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#a-${l.key})`} />
                <path d={d} fill="none" stroke={l.color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="var(--fg-subtle)" strokeDasharray="3 3" />
              {lines.map((l) => (
                <circle key={l.key} cx={x(hover)} cy={y(l.values[hover]!)} r="4" fill={l.color} stroke="var(--bg)" strokeWidth="2" />
              ))}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-32 rounded-2xl bg-[color-mix(in_oklab,var(--bg)_90%,var(--accent))]/95 backdrop-blur-xl px-3 py-2 text-xs shadow-lg"
            style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 64px), calc(100% - 140px))` }}
          >
            <p className="mb-1 font-semibold">{fmtDay(daily[hover]!.date)}</p>
            {lines.map((l) => (
              <p key={l.key} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-muted">
                  <span className="size-2 rounded-full" style={{ background: l.color }} />
                  {l.name}
                </span>
                <span className="font-medium">{num.format(l.values[hover]!)}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/** Line chart through the totals of each counter, with value axis, gridlines, markers and value labels. */
function TotalsChart({ snap, lang, label, names }: { snap: Snapshot; lang: string; label: string; names: Record<StatEvent, string> }) {
  const items = STAT_EVENTS.filter((e) => snap.counts[e] > 0);
  const [hover, setHover] = useState<StatEvent | null>(null);
  const num = new Intl.NumberFormat(lang);
  const W = 900, H = 300, L = 52, R = 14, T = 22, B = 56;
  const max = niceMax(Math.max(1, ...items.map((e) => snap.counts[e])) * 1.08);
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const slot = (W - L - R) / Math.max(1, items.length);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const words = (s: string) => {
    const w = s.split(" ");
    const mid = Math.ceil(w.length / 2);
    return w.length > 2 ? [w.slice(0, mid).join(" "), w.slice(mid).join(" ")] : [s];
  };
  return (
    <GlassCard className="space-y-3 p-5">
      <p className="text-sm font-medium text-muted">{label}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
        <defs>
          <linearGradient id="tot-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v === 0 ? undefined : "3 4"} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--fg-subtle)">
              {num.format(v)}
            </text>
          </g>
        ))}
        {(() => {
          const pts = items.map((e, i) => [L + slot * i + slot / 2, y(snap.counts[e])] as const);
          const d = smooth(pts);
          return (
            <g>
              <path d={`${d} L${pts[pts.length - 1]![0]},${y(0)} L${pts[0]![0]},${y(0)} Z`} fill="url(#tot-area)" />
              <path d={d} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })()}
        {items.map((e, i) => {
          const cx = L + slot * i + slot / 2;
          const top = y(snap.counts[e]);
          const on = hover === e;
          return (
            <g key={e} onPointerEnter={() => setHover(e)} onPointerLeave={() => setHover(null)}>
              <rect x={cx - slot / 2} y={T} width={slot} height={H - T - B} fill="transparent" />
              {on && <line x1={cx} x2={cx} y1={top} y2={y(0)} stroke="var(--fg-subtle)" strokeDasharray="3 3" />}
              <circle cx={cx} cy={top} r={on ? 7 : 5} fill={SERIES_COLORS[e]} stroke="var(--bg)" strokeWidth="2.5" style={{ transition: "r .15s" }} />
              <text x={cx} y={top - 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--fg)">
                {num.format(snap.counts[e])}
              </text>
              {words(names[e]).map((line, k) => (
                <text key={k} x={cx} y={H - B + 20 + k * 14} textAnchor="middle" fontSize="11.5" fill="var(--fg-muted)">
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </GlassCard>
  );
}

function CountUp({ to, lang }: { to: number; lang: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1100);
          setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{new Intl.NumberFormat(lang).format(n)}</span>;
}

export function LiveStats() {
  const t = useT();
  const lang = LOCALE_META[useLocale()].htmlLang;
  const [snap, setSnap] = useState<Snapshot | null>(null);

  useEffect(() => {
    let off = false;
    fetch("/api/stats")
      .then((r) => (r.ok ? (r.json() as Promise<Snapshot>) : null))
      .then((s) => !off && s && setSnap(s))
      .catch(() => undefined);
    return () => {
      off = true;
    };
  }, []);

  if (!snap || snap.total < MIN_TOTAL) return null;
  const items = STAT_EVENTS.filter((e) => snap.counts[e] > 0);
  const hasSeries = STAT_EVENTS.filter((e) => snap.series?.[e]?.some((v) => v > 0)).length >= 2;
  const since = new Intl.DateTimeFormat(lang, { year: "numeric", month: "long" }).format(new Date(snap.since));

  return (
    <section aria-label={t.app.live.title} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          {t.app.live.title}
        </h2>
        <p className="text-xs text-subtle">{fmt(t.app.live.since, { date: since })}</p>
      </div>
      {hasSeries && snap.daily && snap.daily.filter((d) => d.count > 0).length >= 2 ? (
        <ActivityChart snap={snap} lang={lang} label={t.app.live.chart} names={t.app.live} />
      ) : (
        <TotalsChart snap={snap} lang={lang} label={t.app.live.totals} names={t.app.live} />
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {items.map((e) => (
          <GlassCard key={e} className="p-5">
            <p className="text-grad-accent text-3xl font-bold tracking-tight">
              <CountUp to={roundedFloor(snap.counts[e]).value} lang={lang} />{roundedFloor(snap.counts[e]).plus && "+"}
            </p>
            <p className="mt-1 text-sm text-muted">{t.app.live[e]}</p>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}
