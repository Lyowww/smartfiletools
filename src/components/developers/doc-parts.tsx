import type { ReactNode } from "react";
import { GlassCard } from "@/components/ui/primitives";

export function Code({ children, label }: { children: string; label?: string }) {
  return (
    <figure className="min-w-0 space-y-1">
      {label && <figcaption className="text-xs font-semibold text-subtle">{label}</figcaption>}
      <pre tabIndex={0} className="max-h-96 overflow-auto rounded-2xl bg-[var(--line)] p-4 font-mono text-xs leading-relaxed text-fg">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

export function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className="space-y-3">
      {items.map((s, i) => (
        <li key={s} className="flex gap-3 text-sm">
          <span className="bg-grad grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold">{i + 1}</span>
          <span className="pt-0.5 text-muted">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Panel({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <GlassCard className="min-w-0 scroll-mt-24 space-y-3 p-6" id={id}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </GlassCard>
  );
}

export function Table({ head, rows }: { head: readonly string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-subtle">
          <tr>
            {head.map((h) => (
              <th key={h} className="py-1.5 pr-4 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-[var(--line)] align-top">
              {row.map((cell, j) => (
                <td key={j} className="py-2 pr-4 text-muted">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
