"use client";

import { useEffect, useId, useState } from "react";
import { Button, Field, Input, Notice, Segmented } from "@/components/ui/primitives";
import { pdfBlob } from "@/lib/core/download";
import { formatBytes, withExtension } from "@/lib/core/files";
import { extractPages, optimizePdf, readMetadata, rotatePages, splitPdf, watermarkPdf, writeMetadata, type PdfMetadata } from "@/lib/pdf/operations";
import { chunkPages, parsePageRanges } from "@/lib/pdf/page-ranges";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { useT } from "@/i18n/provider";
import { JobStatus, useJob } from "../shared/job";
import { OptionsCard, SinglePdfShell } from "./pdf-shell";
import type { LoadedPdf } from "./use-pdf-file";

const stem = (name: string) => name.replace(/\.pdf$/i, "");

/* ── Split ───────────────────────────────────────────────────────────── */
export function SplitTool() {
  return <SinglePdfShell>{(pdf) => <SplitOptions pdf={pdf} />}</SinglePdfShell>;
}

function SplitOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const id = useId();
  const [mode, setMode] = useState<"ranges" | "every">("ranges");
  const [ranges, setRanges] = useState("");
  const [every, setEvery] = useState("1");
  const job = useJob("pdf-split");

  const groups = (): { ok: true; groups: number[][] } | { ok: false; message: string } => {
    if (mode === "every") {
      const n = Number(every);
      if (!Number.isInteger(n) || n < 1) return { ok: false, message: p.errWhole };
      return { ok: true, groups: chunkPages(pdf.pageCount, n) };
    }
    const out: number[][] = [];
    for (const part of ranges.split(",").map((s) => s.trim()).filter(Boolean)) {
      const r = parsePageRanges(part, pdf.pageCount);
      if (!r.ok) return r;
      out.push(r.pages);
    }
    return out.length ? { ok: true, groups: out } : { ok: false, message: p.errRange };
  };

  return (
    <>
      <OptionsCard>
        <Segmented label={p.splitMode} value={mode} onChange={setMode} options={[{ value: "ranges", label: p.byRanges }, { value: "every", label: p.everyN }]} />
        {mode === "ranges" ? (
          <Field label={p.rangesLabel} htmlFor={id} hint={fmt(p.rangesHint, { n: pdf.pageCount })}>
            <Input id={id} value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1-3, 4-6, 7-" inputMode="numeric" />
          </Field>
        ) : (
          <Field label={p.perFile} htmlFor={id}>
            <Input id={id} type="number" min={1} max={pdf.pageCount} value={every} onChange={(e) => setEvery(e.target.value)} className="max-w-32" />
          </Field>
        )}
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.splitting, async () => {
              const g = groups();
              if (!g.ok) throw new Error(g.message);
              const parts = await splitPdf(pdf.bytes, g.groups);
              return {
                outputs: parts.map((b, i) => ({ name: `${stem(pdf.file.name)}-part-${i + 1}.pdf`, blob: pdfBlob(b) })),
                message: fmt(p.splitDone, { n: parts.length }),
              };
            }, pdf.file.name)
          }
        >
          {p.splitBtn}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Extract ─────────────────────────────────────────────────────────── */
export function ExtractTool() {
  return <SinglePdfShell>{(pdf) => <ExtractOptions pdf={pdf} />}</SinglePdfShell>;
}

function ExtractOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const id = useId();
  const [pages, setPages] = useState("1");
  const job = useJob("pdf-extract");
  return (
    <>
      <OptionsCard>
        <Field label={p.keep} htmlFor={id} hint={fmt(p.keepHint, { n: pdf.pageCount })}>
          <Input id={id} value={pages} onChange={(e) => setPages(e.target.value)} inputMode="numeric" />
        </Field>
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.extracting, async () => {
              const r = parsePageRanges(pages, pdf.pageCount);
              if (!r.ok) throw new Error(r.message);
              const out = await extractPages(pdf.bytes, r.pages);
              return { outputs: [{ name: `${stem(pdf.file.name)}-extract.pdf`, blob: pdfBlob(out) }], message: fmt(p.extractDone, { n: r.pages.length }) };
            }, pdf.file.name)
          }
        >
          {p.extractBtn}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Rotate ──────────────────────────────────────────────────────────── */
export function RotateTool() {
  return <SinglePdfShell>{(pdf) => <RotateOptions pdf={pdf} />}</SinglePdfShell>;
}

function RotateOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const id = useId();
  const [angle, setAngle] = useState<"90" | "180" | "270">("90");
  const [which, setWhich] = useState("");
  const job = useJob("pdf-rotate");
  return (
    <>
      <OptionsCard>
        <Segmented label={p.angle} value={angle} onChange={setAngle} options={[{ value: "90", label: p.right90 }, { value: "180", label: "180°" }, { value: "270", label: p.left90 }]} />
        <Field label={p.pagesOpt} htmlFor={id} hint={fmt(p.pagesHint, { n: pdf.pageCount })}>
          <Input id={id} value={which} onChange={(e) => setWhich(e.target.value)} placeholder={p.allPages} inputMode="numeric" />
        </Field>
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.rotating, async () => {
              let indices: number[] | undefined;
              if (which.trim()) {
                const r = parsePageRanges(which, pdf.pageCount);
                if (!r.ok) throw new Error(r.message);
                indices = r.pages;
              }
              const out = await rotatePages(pdf.bytes, Number(angle) as 90 | 180 | 270, indices);
              return { outputs: [{ name: `${stem(pdf.file.name)}-rotated.pdf`, blob: pdfBlob(out) }] };
            }, pdf.file.name)
          }
        >
          {p.rotateBtn}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Optimize ────────────────────────────────────────────────────────── */
export function CompressTool() {
  return <SinglePdfShell>{(pdf) => <CompressOptions pdf={pdf} />}</SinglePdfShell>;
}

function CompressOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const [strip, setStrip] = useState(true);
  const job = useJob("pdf-compress");
  return (
    <>
      <OptionsCard>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={strip} onChange={(e) => setStrip(e.target.checked)} className="size-5 accent-[var(--accent)]" />
          {p.stripMeta}
        </label>
        <p className="text-sm text-muted">{p.lossless}</p>
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.optimizing, async () => {
              const r = await optimizePdf(pdf.bytes, { stripMetadata: strip });
              const pct = Math.round((1 - r.newSize / r.originalSize) * 100);
              return {
                outputs: [{ name: `${stem(pdf.file.name)}-optimized.pdf`, blob: pdfBlob(r.bytes) }],
                message: r.reduced
                  ? fmt(p.reduced, { a: formatBytes(r.originalSize), b: formatBytes(r.newSize), p: pct })
                  : fmt(p.notReduced, { a: formatBytes(r.originalSize) }),
              };
            }, pdf.file.name)
          }
        >
          {p.optimizeBtn}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Watermark ───────────────────────────────────────────────────────── */
export function WatermarkTool() {
  return <SinglePdfShell>{(pdf) => <WatermarkOptions pdf={pdf} />}</SinglePdfShell>;
}

function WatermarkOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const textId = useId();
  const opId = useId();
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(20);
  const [layout, setLayout] = useState<"diagonal" | "horizontal">("diagonal");
  const job = useJob("pdf-watermark");
  return (
    <>
      <OptionsCard>
        <Field label={p.wmText} htmlFor={textId} hint={p.wmHint}>
          <Input id={textId} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Field label={fmt(p.opacity, { n: opacity })} htmlFor={opId}>
          <input id={opId} type="range" min={5} max={80} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
        </Field>
        <Segmented label={p.layout} value={layout} onChange={setLayout} options={[{ value: "diagonal", label: p.diagonal }, { value: "horizontal", label: p.horizontal }]} />
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.wmRun, async () => {
              const out = await watermarkPdf(pdf.bytes, { text, opacity: opacity / 100, diagonal: layout === "diagonal" });
              return { outputs: [{ name: `${stem(pdf.file.name)}-watermarked.pdf`, blob: pdfBlob(out) }] };
            }, pdf.file.name)
          }
        >
          {p.wmBtn}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Metadata ────────────────────────────────────────────────────────── */
export function MetadataTool() {
  return <SinglePdfShell>{(pdf) => <MetadataOptions key={pdf.file.name + pdf.file.size} pdf={pdf} />}</SinglePdfShell>;
}

function MetadataOptions({ pdf }: { pdf: LoadedPdf }) {
  const t = useT();
  const p = t.app.pdf;
  const [meta, setMeta] = useState<PdfMetadata | null>(null);
  const [error, setError] = useState<string | null>(null);
  const job = useJob("pdf-metadata");
  const base = useId();

  useEffect(() => {
    readMetadata(pdf.bytes).then(setMeta, (e: unknown) => setError(e instanceof Error ? localizeMessage(e.message, t) : p.metaFail));
  }, [pdf.bytes, p.metaFail, t]);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!meta) return <p className="text-sm text-muted">{p.metaReading}</p>;

  const fields = ["title", "author", "subject", "keywords"] as const;
  return (
    <>
      <OptionsCard>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f} label={{ title: p.mTitle, author: p.mAuthor, subject: p.mSubject, keywords: p.mKeywords }[f]} htmlFor={`${base}-${f}`} hint={f === "keywords" ? p.keywordsHint : undefined}>
              <Input id={`${base}-${f}`} value={meta[f]} onChange={(e) => setMeta({ ...meta, [f]: e.target.value })} />
            </Field>
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-2 text-sm text-muted sm:grid-cols-4">
          <div><dt className="text-subtle">{p.creator}</dt><dd className="truncate">{meta.creator || "—"}</dd></div>
          <div><dt className="text-subtle">{p.producer}</dt><dd className="truncate">{meta.producer || "—"}</dd></div>
          <div><dt className="text-subtle">{p.created}</dt><dd>{meta.creationDate ? new Date(meta.creationDate).toLocaleDateString() : "—"}</dd></div>
          <div><dt className="text-subtle">{p.modified}</dt><dd>{meta.modificationDate ? new Date(meta.modificationDate).toLocaleDateString() : "—"}</dd></div>
        </dl>
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.saving, async () => {
              const out = await writeMetadata(pdf.bytes, meta);
              return { outputs: [{ name: withExtension(pdf.file.name, "pdf"), blob: pdfBlob(out) }] };
            }, pdf.file.name)
          }
        >
          {p.saveCopy}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}
