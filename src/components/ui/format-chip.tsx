import { cn } from "@/lib/core/cn";
import { FORMAT_INFO, type Format, type FormatGroup } from "@/lib/convert/registry";

/** Each format group gets its own colour so people learn the families at a glance. */
export const GROUP_STYLE: Record<FormatGroup, { chip: string; dot: string }> = {
  document: { chip: "bg-indigo-500/12 text-indigo-800 dark:text-indigo-300", dot: "bg-indigo-500" },
  presentation: { chip: "bg-orange-500/12 text-orange-800 dark:text-orange-300", dot: "bg-orange-500" },
  spreadsheet: { chip: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300", dot: "bg-emerald-500" },
  web: { chip: "bg-cyan-500/12 text-cyan-800 dark:text-cyan-300", dot: "bg-cyan-500" },
  data: { chip: "bg-fuchsia-500/12 text-fuchsia-800 dark:text-fuchsia-300", dot: "bg-fuchsia-500" },
  image: { chip: "bg-pink-500/12 text-pink-800 dark:text-pink-300", dot: "bg-pink-500" },
};

export const GROUP_ORDER: FormatGroup[] = ["document", "presentation", "spreadsheet", "data", "web", "image"];

export function FormatChip({ format, className }: { format: Format; className?: string }) {
  const info = FORMAT_INFO[format];
  return (
    <span className={cn("inline-grid h-10 min-w-12 place-items-center rounded-xl px-2 text-xs font-bold tracking-wide ring-1 ring-[var(--line)]", GROUP_STYLE[info.group].chip, className)}>
      {info.label}
    </span>
  );
}

