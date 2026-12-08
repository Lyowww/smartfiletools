"use client";

import { useTx } from "@/i18n/editor-strings";
import type { Chart } from "@/lib/workspace/xlsx-charts";

// Colour-blind-checked order; series take them in sequence.
const COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const W = 360;
const H = 200;

type Data = { labels: string[]; series: { name: string; values: number[] }[] };

const short = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

function Plot({ kind, data }: { kind: Chart["kind"]; data: Data }) {
  const count = Math.max(...data.series.map((s) => s.values.length), 0);
  const label = (i: number) => data.labels[i] || String(i + 1);
  if (kind === "pie") {
    const values = (data.series[0]?.values ?? []).map((v) => Math.max(0, v));
    // More than eight slices fold into one.
    const slices = values.length > 8 ? [...values.slice(0, 7).map((v, i) => [label(i), v] as const), ["…", values.slice(7).reduce((a, b) => a + b, 0)] as const] : values.map((v, i) => [label(i), v] as const);
    const total = slices.reduce((a, [, v]) => a + v, 0) || 1;
    const point = (f: number) => `${100 + 90 * Math.sin(f * 2 * Math.PI)},${100 - 90 * Math.cos(f * 2 * Math.PI)}`;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {slices.map(([name, v], i) => {
          const from = slices.slice(0, i).reduce((a, [, n]) => a + n, 0) / total;
          const to = from + v / total;
          const d = to - from > 0.999 ? "M100,10a90,90 0 1,1 -0.1,0Z" : `M100,100L${point(from)}A90,90 0 ${to - from > 0.5 ? 1 : 0},1 ${point(to)}Z`;
          return (
            <g key={i}>
              <path d={d} fill={COLORS[i]} stroke="#fff" strokeWidth="2">
                <title>{`${name}: ${v} (${Math.round(((to - from) * 100))}%)`}</title>
              </path>
              <rect x="210" y={14 + i * 22} width="10" height="10" rx="2" fill={COLORS[i]} />
              <text x="226" y={23 + i * 22} fontSize="11" fill="#191919">{name.slice(0, 20)}</text>
            </g>
          );
        })}
      </svg>
    );
  }

  const series = data.series.slice(0, 8);
  const all = series.flatMap((s) => s.values);
  const max = Math.max(0, ...all);
  const min = Math.min(0, ...all);
  const span = max - min || 1;
  const horizontal = kind === "bar";
  const left = horizontal ? 70 : 38;
  const bottom = horizontal ? 8 : 20;
  const width = W - left - 8;
  const height = H - bottom - 8;
  const at = (v: number) => (horizontal ? left + ((v - min) / span) * width : 8 + (1 - (v - min) / span) * height);
  const band = (horizontal ? height : width) / (count || 1);
  const every = Math.ceil(count / 8) || 1;
  const thick = Math.max(1, Math.min(24, (band * 0.7) / series.length - 2));
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[min, min + span / 2, max].map((v, i) =>
          horizontal ? null : (
            <g key={i}>
              <line x1={left} x2={W - 8} y1={at(v)} y2={at(v)} stroke="#e6e6e6" />
              <text x={left - 6} y={at(v) + 4} fontSize="10" textAnchor="end" fill="#666">{short(v)}</text>
            </g>
          ),
        )}
        {Array.from({ length: count }, (_, i) =>
          i % every ? null : horizontal ? (
            <text key={i} x={left - 6} y={8 + band * (i + 0.5) + 4} fontSize="10" textAnchor="end" fill="#666">{label(i).slice(0, 11)}</text>
          ) : (
            <text key={i} x={left + band * (i + 0.5)} y={H - 6} fontSize="10" textAnchor="middle" fill="#666">{label(i).slice(0, 10)}</text>
          ),
        )}
        {series.map((s, n) =>
          kind === "line" ? (
            <g key={n}>
              <polyline points={s.values.map((v, i) => `${left + band * (i + 0.5)},${at(v)}`).join(" ")} fill="none" stroke={COLORS[n]} strokeWidth="2" strokeLinejoin="round" />
              {count <= 60 && s.values.map((v, i) => (
                <circle key={i} cx={left + band * (i + 0.5)} cy={at(v)} r="4" fill={COLORS[n]} stroke="#fff" strokeWidth="2">
                  <title>{`${s.name} · ${label(i)}: ${v}`}</title>
                </circle>
              ))}
            </g>
          ) : (
            s.values.map((v, i) => {
              const offset = band * (i + 0.5) - (series.length * (thick + 2)) / 2 + n * (thick + 2);
              const length = Math.abs(at(v) - at(0));
              return (
                <rect key={`${n}-${i}`} rx="2" fill={COLORS[n]} {...(horizontal ? { x: Math.min(at(v), at(0)), y: 8 + offset, width: length, height: thick } : { x: left + offset, y: Math.min(at(v), at(0)), width: thick, height: length })}>
                  <title>{`${s.name} · ${label(i)}: ${v}`}</title>
                </rect>
              );
            })
          ),
        )}
      </svg>
      {series.length > 1 && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-700">
          {series.map((s, n) => (
            <li key={n} className="flex items-center gap-1">
              <span className="size-2.5 rounded-sm" style={{ background: COLORS[n] }} />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Charts of the workbook, drawn from the current cell values. */
export function ChartPanel({ charts, read, sheetName, onTitle, onRemove }: {
  charts: Chart[];
  read: (chart: Chart, ref: string) => unknown[];
  sheetName: (sheetId: string) => string | null;
  onTitle: (id: string, title: string) => void;
  onRemove: (id: string) => void;
}) {
  const tx = useTx();
  const shown = charts.filter((c) => sheetName(c.sheetId) !== null);
  if (!shown.length) return null;
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {shown.map((c) => {
        const data: Data = {
          labels: c.series[0]?.categoriesRef ? read(c, c.series[0].categoriesRef).map((v) => String(v ?? "")) : [],
          series: c.series.map((s, i) => ({
            name: (s.nameRef && String(read(c, s.nameRef)[0] ?? "")) || `${tx("Series")} ${i + 1}`,
            values: read(c, s.valuesRef).map((v) => Number(v) || 0),
          })),
        };
        return (
          <figure key={c.id} className="rounded-2xl border border-neutral-200 bg-white p-3">
            <div className="mb-2 flex items-center gap-2">
              <input value={c.title} onChange={(e) => onTitle(c.id, e.target.value)} readOnly={Boolean(c.xml)} placeholder={tx("Chart title")} aria-label={tx("Chart title")} className="min-w-0 flex-1 bg-transparent text-sm font-medium text-neutral-900 outline-none placeholder:text-neutral-400" />
              <span className="text-[11px] text-neutral-500">{sheetName(c.sheetId)}</span>
              <button type="button" onClick={() => onRemove(c.id)} aria-label={tx("Remove chart")} title={tx("Remove chart")} className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100">
                <span aria-hidden className="block size-5 text-center text-base leading-5">×</span>
              </button>
            </div>
            {c.kind === "other" || !data.series.some((s) => s.values.length) ? (
              <p className="py-8 text-center text-xs text-neutral-500">{tx("This chart type has no preview here. It stays in the file and opens in Excel.")}</p>
            ) : (
              <Plot kind={c.kind} data={data} />
            )}
          </figure>
        );
      })}
    </div>
  );
}
