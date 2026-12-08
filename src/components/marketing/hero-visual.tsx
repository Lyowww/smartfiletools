"use client";

import { Icon, ArrowTo } from "@/components/ui/icon";
import { FormatChip } from "@/components/ui/format-chip";
import { useT } from "@/i18n/provider";
import type { Format } from "@/lib/convert/registry";

const FLOATERS: { f: Format; cls: string; delay: string; rot: string }[] = [
  { f: "docx", cls: "left-[2%] top-[6%]", delay: "0s", rot: "-8deg" },
  { f: "xlsx", cls: "left-[10%] bottom-[2%]", delay: "1.2s", rot: "6deg" },
  { f: "png", cls: "right-[4%] top-[2%]", delay: "0.6s", rot: "9deg" },
  { f: "html", cls: "right-[9%] bottom-[8%]", delay: "1.8s", rot: "-6deg" },
  { f: "pptx", cls: "left-[34%] -top-[4%] hidden sm:grid", delay: "2.4s", rot: "4deg" },
  { f: "md", cls: "right-[30%] -bottom-[4%] hidden sm:grid", delay: "3s", rot: "-5deg" },
];

/** Decorative hero art: a glass "conversion in progress" card surrounded by floating format tiles. */
export function HeroVisual() {
  const t = useT();
  return (
    <div className="relative mx-auto mt-14 h-72 w-full max-w-3xl" aria-hidden>
      <div className="absolute inset-x-[8%] top-1/2 h-40 -translate-y-1/2 rounded-full bg-grad opacity-30 blur-3xl" />
      {FLOATERS.map(({ f, cls, delay, rot }) => (
        <div key={f} className={`animate-float glass snow-cap absolute z-0 grid rounded-2xl p-2 ${cls}`} style={{ animationDelay: delay, ["--r" as string]: rot }}>
          <FormatChip format={f} className="h-11 min-w-14 text-sm" />
        </div>
      ))}
      <div className="glass-strong snow-roof border-glow absolute top-1/2 left-1/2 z-10 w-[min(26rem,86%)] -translate-x-1/2 -translate-y-1/2 space-y-4 rounded-[26px] p-5 text-left">
        <div className="flex items-center gap-3">
          <FormatChip format="pdf" className="h-12 min-w-14 text-sm" />
          <div className="flex flex-1 items-center gap-1 text-accent">
            <span className="h-px flex-1 bg-accentient-to-r from-transparent via-[var(--accent)] to-transparent" />
            <Icon name="convert" className="size-5" />
            <span className="h-px flex-1 bg-accentient-to-r from-transparent via-[var(--accent)] to-transparent" />
          </div>
          <FormatChip format="docx" className="h-12 min-w-14 text-sm" />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>annual-report.pdf<ArrowTo />.docx</span>
            <span className="inline-flex items-center gap-1 font-medium text-success">
              <Icon name="check" className="size-3.5" /> {t.ui.done}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-accent-soft">
            <div className="bg-grad h-full w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
