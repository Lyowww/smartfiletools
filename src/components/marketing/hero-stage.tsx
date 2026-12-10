import { Icon } from "@/components/ui/icon";
import type { Section } from "@/config/sections";
import { LocalLink } from "@/i18n/provider";

/**
 * The home page's hero picture: glass windows side by side over the animated backdrop, never covering each other. In the middle a
 * command palette lists real tools (they are links); around it a recent-files window, an AI card and a
 * progress pill hint at the rest of the product.
 */
const FILES = [
  { type: "PDF", color: "#ef4444", name: "contract-final.pdf", when: "2m" },
  { type: "DOCX", color: "#3b82f6", name: "cover-letter.docx", when: "18m" },
  { type: "JPG", color: "#f59e0b", name: "passport-scan.jpg", when: "1h" },
  { type: "XLSX", color: "#10b981", name: "budget.xlsx", when: "3h" },
  { type: "PNG", color: "#a855f7", name: "diagram.png", when: "1d" },
];

export function HeroStage({ sections, searchLabel }: { sections: Section[]; searchLabel: string }) {
  const by = (id: string) => sections.find((s) => s.id === id);
  const pdf = by("pdf");
  const convert = by("convert");
  const ocr = by("ocr");
  const ai = by("ai");
  const files = by("workspace");
  const groups = [
    pdf && { section: pdf, items: pdf.items.slice(0, 3) },
    ocr && { section: ocr, items: ocr.items.slice(0, 2) },
    convert && { section: convert, items: convert.items.slice(0, 2) },
  ].filter((g): g is { section: Section; items: Section["items"] } => Boolean(g));
  const win = "glass-strong rounded-2xl";

  return (
    <div className="mx-auto mt-14 grid max-w-5xl items-start gap-4 text-left md:grid-cols-[1fr_1.7fr] lg:grid-cols-[1fr_1.8fr_1fr]">
      {/* Recent files, with the progress pill under them */}
      <div aria-hidden className="mt-6 hidden min-w-0 space-y-4 md:block">
      <div className={`${win} p-3`}>
        <div className="flex items-center justify-between px-1 pb-2">
          <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-[var(--line)]" /><i className="size-2.5 rounded-full bg-[var(--line)]" /><i className="size-2.5 rounded-full bg-[var(--line)]" /></span>
          <span className="text-xs text-subtle">{files?.items[0]?.label}</span>
        </div>
        <ul className="space-y-0.5">
          {FILES.map((f) => (
            <li key={f.name} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[13px]">
              <span className="w-9 shrink-0 rounded-[5px] py-1 text-center text-[9px] font-bold tracking-wide text-white" style={{ background: f.color }}>{f.type}</span>
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-[11px] text-subtle">{f.when}</span>
            </li>
          ))}
        </ul>
      </div>
      {ocr?.items[1] && (
        <div className={`${win} flex h-12 items-center gap-3 overflow-hidden px-2`}>
          <span className="absolute inset-y-0 left-0 w-[38%] bg-[color-mix(in_oklab,var(--success)_14%,transparent)]" />
          <span className="relative shrink-0 rounded-lg bg-[var(--line)] px-2 py-1 text-xs font-semibold text-success tabular-nums">3 / 8</span>
          <span className="relative truncate text-[13px] font-semibold">{ocr.items[1].label}</span>
        </div>
      )}
      </div>

      {/* Command palette (real links) */}
      <div className="min-w-0 rounded-2xl">
        <div className="menu-surface overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4">
            <span className="flex items-center gap-2.5 text-[15px] text-subtle"><Icon name="search" className="size-4" />{searchLabel}</span>
            <span className="flex gap-1 text-[11px] text-muted"><kbd className="rounded-md border border-line px-1.5 py-0.5">⌘</kbd><kbd className="rounded-md border border-line px-1.5 py-0.5">K</kbd></span>
          </div>
          <div className="p-2">
            {groups.map((g) => (
              <div key={g.section.id}>
                <p className="px-2.5 pt-2 pb-1 text-[11px] font-semibold text-subtle">{g.section.name}</p>
                {g.items.map((item, i) => (
                  <LocalLink key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition hover:bg-accent-soft ${g.section.id === "pdf" && i === 0 ? "bg-accent-soft" : ""}`}>
                    <span className="grid size-6 place-items-center rounded-md text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: g.section.color }}>
                      <Icon name={item.icon} className="size-3.5" />
                    </span>
                    <span className="font-semibold">{item.label}</span>
                    <span className="ml-auto hidden text-xs text-subtle sm:inline">{g.section.name}</span>
                  </LocalLink>
                ))}
              </div>
            ))}
          </div>
          <div aria-hidden className="flex items-center justify-end gap-2 border-t border-line bg-[var(--line)] px-4 py-2.5 text-xs text-muted">
            <kbd className="rounded-md border border-line px-1.5 py-0.5">↵</kbd>
            <span className="mx-1 h-3.5 w-px bg-[var(--line)]" />
            <kbd className="rounded-md border border-line px-1.5 py-0.5">⌘</kbd>
            <kbd className="rounded-md border border-line px-1.5 py-0.5">K</kbd>
          </div>
        </div>
      </div>

      {/* AI card */}
      {ai?.items[0] && (
        <div aria-hidden className={`${win} mt-10 hidden min-w-0 space-y-3 p-4 lg:block`}>
          <span className="grid size-9 place-items-center rounded-[10px] text-white" style={{ background: ai.color }}><Icon name="sparkles" className="size-[18px]" /></span>
          <p className="font-semibold">{ai.items[0].label}</p>
          <p className="text-[13px] leading-relaxed text-muted">{ai.items[0].short}</p>
          <div className="space-y-1.5 pt-1">
            <div className="h-2 w-full rounded-full bg-[var(--line)]" />
            <div className="h-2 w-4/5 rounded-full bg-[var(--line)]" />
            <div className="h-2 w-3/5 rounded-full bg-[var(--line)]" />
          </div>
        </div>
      )}

    </div>
  );
}
