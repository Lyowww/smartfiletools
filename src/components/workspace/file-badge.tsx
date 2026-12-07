import { capabilityFor } from "@/lib/workspace/registry";

const TONE: Record<string, string> = {
  docx: "bg-blue-500/20 text-blue-700 dark:text-blue-300",
  html: "bg-orange-500/20 text-orange-700 dark:text-orange-300",
  xlsx: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  csv: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  tsv: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
  pptx: "bg-amber-500/20 text-amber-700 dark:text-amber-300",
  pdf: "bg-red-500/20 text-red-700 dark:text-red-300",
  png: "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
  jpg: "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
  jpeg: "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
  webp: "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300",
  json: "bg-violet-500/20 text-violet-700 dark:text-violet-300",
  md: "bg-sky-500/20 text-sky-700 dark:text-sky-300",
};

export function FileBadge({
  ext,
  className = "size-11",
}: {
  ext: string;
  className?: string;
}) {
  const c = capabilityFor(ext);
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl text-[0.65rem] font-bold uppercase tracking-wide ${TONE[ext] ?? "bg-[var(--line)] text-muted"} ${className}`}
      title={c.label}
    >
      {ext.slice(0, 4) || "file"}
    </span>
  );
}
