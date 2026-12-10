"use client";

import { useEffect, useMemo, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { Badge, Button, GlassCard, Notice, Segmented } from "@/components/ui/primitives";
import { cn } from "@/lib/core/cn";
import { formatBytes, uniqueNames, type FileKind } from "@/lib/core/files";
import type { PageSize } from "@/lib/pdf/operations";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import {
  ALL_FORMATS,
  availableTargets,
  CONVERSIONS,
  findConversion,
  FORMAT_INFO,
  formatFromName,
  MAX_BATCH,
  type Format,
} from "@/lib/convert/registry";
import { FileList, JobStatus, useJob, type OutputFile } from "./shared/job";
import { FormatChip, GROUP_ORDER, GROUP_STYLE } from "@/components/ui/format-chip";
import { getEntitlements } from "@/lib/plans/entitlements";
import { MB } from "@/lib/core/files";

const MAX_BYTES = getEntitlements("anonymous").maxFileMb * MB;

export { FormatChip };

/** Which file kinds the drop zone should accept for a given source format. */
export function kindsForFormat(f: Format): FileKind[] {
  if (f === "pdf") return ["pdf"];
  if (f === "docx" || f === "xlsx" || f === "pptx" || f === "rtf") return [f];
  if (f === "csv" || f === "tsv") return ["csv"];
  if (f === "txt" || f === "md" || f === "json" || f === "html" || f === "svg") return ["text"];
  return ["image"];
}

const ALL_KINDS: FileKind[] = ["image", "pdf", "text", "csv", "rtf", "docx", "xlsx", "pptx"];

export function ConverterTool({ fixedFrom, fixedTo }: { fixedFrom?: Format; fixedTo?: Format } = {}) {
  const t = useT();
  const tr = t;
  const [files, setFiles] = useState<File[]>([]);
  const file = files[0] ?? null;
  const batch = files.length > 1;
  const [target, setTarget] = useState<Format | null>(null);
  const job = useJob("convert");
  const [combine, setCombine] = useState(true);
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [overLimit, setOverLimit] = useState(false);
  const from = file ? formatFromName(file.name) : null;
  const froms = useMemo(() => files.map((f) => formatFromName(f.name)), [files]);
  // With several files, only formats every file can become are offered.
  const targets = useMemo(() => {
    if (files.length === 0 || froms.some((f) => !f)) return [];
    // Among several files, a PDF can join the others in one PDF.
    const lists = froms.map((f) => (f === "pdf" && froms.some((x) => x !== "pdf") ? [...availableTargets(f), "pdf" as Format] : availableTargets(f as Format)));
    return lists[0]!.filter((x) => lists.every((l) => l.includes(x)));
  }, [files.length, froms]);
  const grouped = useMemo(() => GROUP_ORDER.map((g) => ({ group: g, items: targets.filter((t) => FORMAT_INFO[t].group === g) })).filter((x) => x.items.length), [targets]);
  const noteKey = from && target ? findConversion(from, target)?.note : undefined;
  const note = noteKey ? t.convert.notes[noteKey] : undefined;
  const canCombine = batch && target === "pdf";
  const combining = canCombine && combine;
  const allImages = froms.every((f) => f && FORMAT_INFO[f].group === "image");
  const mismatch = Boolean(file && fixedFrom && from && fixedTo && !targets.includes(fixedTo));

  // Dev-only hook so conversions can be exercised from the console / automated checks.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    (window as unknown as { __convert?: unknown }).__convert = async (f: File, a: Format, b: Format) => (await import("@/lib/convert/browser")).convertFile(f, a, b);
  }, []);

  function pick(picked: File[]) {
    setFiles(picked.slice(0, MAX_BATCH));
    const detected = picked[0] ? formatFromName(picked[0].name) : null;
    setTarget(fixedTo && detected && availableTargets(detected).includes(fixedTo) ? fixedTo : null);
    setOverLimit(picked.length > MAX_BATCH);
    job.reset();
  }

  /** More files, added below the ones already there. */
  function add(more: File[]) {
    if (files.length === 0) return pick(more);
    setOverLimit(files.length + more.length > MAX_BATCH);
    setFiles([...files, ...more].slice(0, MAX_BATCH));
    job.reset();
  }

  function reorder(next: File[]) {
    if (next.length === 0) return pick([]);
    setFiles(next);
    setOverLimit(false);
    job.reset();
  }

  const kinds = fixedFrom ? kindsForFormat(fixedFrom) : ALL_KINDS;
  // A chosen format that no longer suits every file doesn't count.
  const chosen = target && targets.includes(target) ? target : null;

  async function convert(progress: (p: number, label?: string) => void) {
    const to = chosen!;
    const { convertFile, combineToPdf } = await import("@/lib/convert/browser");
    const step = (i: number, name: string, part = 0) => progress((i + part) / files.length, fmt(t.app.batch.progress, { i: i + 1, n: files.length, name }));
    const note = (failed: string[]) => (failed.length ? fmt(t.app.batch.failed, { list: failed.join(", ") }) : undefined);
    if (combining) {
      const out = await combineToPdf(files.map((f, i) => ({ file: f, from: froms[i] as Format })), { pageSize, onProgress: step });
      return { outputs: [out.file], message: note(out.failed) };
    }
    const all: OutputFile[] = [];
    const failed: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i]!;
      const src = froms[i] as Format;
      try {
        if (src === to) all.push({ name: f.name, blob: f }); // a PDF that was only there to be joined
        else all.push(...(await convertFile(f, src, to, (d, n) => step(i, f.name, d / n))));
      } catch (err) {
        if (!batch) throw err;
        failed.push(f.name);
      }
    }
    if (all.length === 0) throw new Error("Something went wrong.");
    return { outputs: uniqueNames(all), message: note(failed) };
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <>
          <Dropzone
            accept={kinds}
            maxBytes={MAX_BYTES}
            multiple
            maxFiles={Infinity}
            title={fixedFrom ? fmt(t.pair.drop, { a: FORMAT_INFO[fixedFrom].label }) : t.convert.dropTitle}
            hint={t.convert.dropHint}
            onFiles={pick}
          />
          <div className="flex flex-wrap justify-center gap-2" aria-label="Supported formats">
            {ALL_FORMATS.map((f) => (
              <FormatChip key={f} format={f} className="h-8 min-w-10 text-[11px]" />
            ))}
          </div>
        </>
      ) : (
        <GlassCard strong className="space-y-6 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            {from ? <FormatChip format={from} className="h-12 min-w-14 text-sm" /> : <Badge>?</Badge>}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{batch ? fmt(t.app.batch.files, { n: files.length }) : file.name}</p>
              <p className="text-xs text-subtle">
                {batch ? formatBytes(files.reduce((a, f) => a + f.size, 0)) : `${formatBytes(file.size)} · ${from ? t.formats[from].full : t.convert.unknown}`}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => pick([])}>
              {t.ui.change}
            </Button>
          </div>

          {batch && <FileList files={files} onChange={reorder} />}
          {files.length < MAX_BATCH && !job.busy && <Dropzone variant="compact" accept={kinds} maxBytes={MAX_BYTES} multiple maxFiles={Infinity} title={t.app.batch.addMore} onFiles={add} />}
          {overLimit && <Notice tone="warning">{fmt(t.app.batch.max, { n: MAX_BATCH })}</Notice>}
          {targets.length === 0 ? (
            <Notice tone="warning" title={batch ? t.app.batch.noCommon : t.convert.noTargets} />
          ) : (
            <>
              <div className="space-y-4" role="radiogroup" aria-label="Target format">
                <p className="text-sm font-semibold">{t.convert.convertTo}</p>
                {grouped.map(({ group, items }) => (
                  <div key={group}>
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-subtle uppercase">
                      <span className={cn("size-1.5 rounded-full", GROUP_STYLE[group].dot)} /> {t.convert.groups[group]}
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                      {items.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={chosen === opt}
                          onClick={() => {
                            setTarget(opt);
                            job.reset();
                          }}
                          className={cn(
                            "glass group flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center transition hover:-translate-y-0.5",
                            chosen === opt && "ring-2 ring-[var(--ring)] shadow-[0_10px_30px_-12px_var(--accent)]",
                          )}
                        >
                          <FormatChip format={opt} />
                          <span className="text-[11px] leading-tight text-muted">{tr.formats[opt].full}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {note && <Notice tone="info">{note}</Notice>}
              {canCombine && (
                <div className="flex flex-wrap items-end gap-4">
                  <Segmented label={t.app.batch.result} value={combine ? "one" : "each"} onChange={(v) => (setCombine(v === "one"), job.reset())} options={[{ value: "one", label: t.app.batch.onePdf }, { value: "each", label: t.app.batch.eachPdf }]} />
                  {combining && allImages && (
                    <Segmented label={t.app.pdf.pageSize} value={pageSize} onChange={(v) => (setPageSize(v), job.reset())} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "fit", label: t.app.pdf.fitImage }]} />
                  )}
                </div>
              )}
              <Button
                size="lg"
                icon="convert"
                disabled={!chosen}
                loading={job.busy}
                className="w-full sm:w-auto"
                onClick={() => chosen && job.run(fmt(t.convert.converting, { fmt: FORMAT_INFO[chosen].label }), convert, batch ? `${files.length} files` : file.name)}
              >
                {!chosen ? t.convert.pickFormat : combining ? fmt(t.app.batch.combineBtn, { n: files.length }) : fmt(t.convert.convertBtn, { fmt: FORMAT_INFO[chosen].label })}
              </Button>
            </>
          )}
        </GlassCard>
      )}
      {mismatch && fixedFrom && <Notice tone="warning">{fmt(t.convert.wrongFile, { from: FORMAT_INFO[fixedFrom].label })}</Notice>}
      <JobStatus state={job.state} />
      {!fixedFrom && <SupportMatrix />}
    </div>
  );
}

function SupportMatrix() {
  const t = useT();
  const sources = ALL_FORMATS.filter((f) => CONVERSIONS.some((c) => c.from === f));
  return (
    <details className="glass rounded-2xl p-4">
      <summary className="cursor-pointer text-sm font-medium">{fmt(t.convert.all, { n: CONVERSIONS.length })}</summary>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {sources.map((f) => (
          <div key={f} className="flex items-start gap-3 rounded-2xl bg-[var(--line)] p-3">
            <FormatChip format={f} />
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-xs text-subtle">
                <Icon name="chevron-right" className="size-3" /> {t.convert.canBecome}
              </p>
              <p className="mt-0.5 text-sm text-muted">{availableTargets(f).map((x) => FORMAT_INFO[x].label).join(" · ")}</p>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
