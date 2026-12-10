"use client";

import { useEffect, useRef, useState } from "react";
import { useTx } from "@/i18n/editor-strings";
import { moveItems } from "@/lib/core/reorder";
import { trackFileProcessed } from "@/lib/gtag";
import { useSortable } from "../shared/use-sortable";
import { fmt } from "@/i18n/dictionaries";
import { LocalLink, useT } from "@/i18n/provider";
import { Dropzone } from "@/components/ui/dropzone";
import { Button, Notice, Segmented, Textarea } from "@/components/ui/primitives";
import { copyText, pdfBlob } from "@/lib/core/download";
import { imagesToPdf, reorderPages, type PageSize } from "@/lib/pdf/operations";
import { toEmbeddableImage } from "@/lib/convert/browser";
import { FileList, IconBtn, JobStatus, useJob } from "../shared/job";
import { OptionsCard, SinglePdfShell } from "./pdf-shell";
import { CLIENT_LIMITS, MAX_BYTES, type LoadedPdf } from "./use-pdf-file";

const stem = (name: string) => name.replace(/\.pdf$/i, "");

/* ── Reorder with thumbnails ─────────────────────────────────────────── */
export function ReorderTool() {
  return <SinglePdfShell>{(pdf) => <ReorderOptions key={pdf.file.name + pdf.file.size} pdf={pdf} />}</SinglePdfShell>;
}

const MAX_THUMBS = 200;

function ReorderOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const [order, setOrder] = useState(() => Array.from({ length: pdf.pageCount }, (_, i) => i));
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const job = useJob("pdf-reorder");
  const tx = useTx();
  // Pages picked to be moved together (by page number, so they survive reordering).
  const [picked, setPicked] = useState<number[]>([]);
  const anchor = useRef<number | null>(null);
  const group = (pos: number) => (picked.includes(order[pos]!) ? picked.map((page) => order.indexOf(page)) : [pos]);
  const { drag, item } = useSortable((from, to) => setOrder(moveItems(order, group(from), to)));
  const pick = (pos: number, e: { shiftKey: boolean }) => {
    const page = order[pos]!;
    if (e.shiftKey && anchor.current !== null) {
      const a = order.indexOf(anchor.current);
      setPicked([...new Set([...picked, ...order.slice(Math.min(a, pos), Math.max(a, pos) + 1)])]);
    } else setPicked(picked.includes(page) ? picked.filter((x) => x !== page) : [...picked, page]);
    anchor.current = page;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { renderThumbnail } = await import("@/lib/pdf/render");
      for (let i = 0; i < Math.min(pdf.pageCount, MAX_THUMBS) && !cancelled; i++) {
        try {
          const url = await renderThumbnail(pdf.bytes, i, 160);
          if (!cancelled) setThumbs((t) => ({ ...t, [i]: url }));
        } catch {
          /* thumbnail is optional */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdf]);

  const move = (pos: number, d: -1 | 1) => {
    const next = [...order];
    const j = pos + d;
    if (j < 0 || j >= next.length) return;
    [next[pos], next[j]] = [next[j]!, next[pos]!];
    setOrder(next);
  };
  const changed = order.some((v, i) => v !== i);

  return (
    <>
      <OptionsCard>
        <p className="text-sm text-muted">
          {tx("Drag pages to reorder them. Click pages to select several and drag them together.")}
          {picked.length > 0 && (
            <button type="button" onClick={() => setPicked([])} className="ms-2 underline">
              {tx("Clear selection ({n})", { n: picked.length })}
            </button>
          )}
        </p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {order.map((page, pos) => (
            <li
              key={page}
              {...item(pos)}
              className={`glass flex cursor-grab select-none flex-col items-center gap-2 rounded-2xl p-2 transition ${picked.includes(page) ? "ring-2 ring-[var(--accent)]" : ""} ${drag && group(drag.from).includes(pos) ? "scale-95 opacity-40" : ""} ${drag && drag.over === pos && drag.from !== pos ? "outline outline-2 outline-dashed outline-[var(--accent)]" : ""}`}
            >
              <div
                role="checkbox"
                tabIndex={0}
                aria-checked={picked.includes(page)}
                aria-label={fmt(p.pageWord, { n: page + 1 })}
                onClick={(e) => pick(pos, e)}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), pick(pos, e))}
                className="grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-lg bg-white/70"
              >
                {thumbs[page] ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local data URL thumbnail
                  <img src={thumbs[page]} alt={fmt(p.pageWord, { n: page + 1 })} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-subtle">{fmt(p.pageWord, { n: page + 1 })}</span>
                )}
              </div>
              <div className="flex w-full items-center justify-between">
                <IconBtn label={fmt(p.moveEarlier, { n: page + 1 })} icon="arrow-up" disabled={pos === 0} onClick={() => move(pos, -1)} />
                <span className="text-xs font-medium tabular-nums">{page + 1}</span>
                <IconBtn label={fmt(p.moveLater, { n: page + 1 })} icon="arrow-down" disabled={pos === order.length - 1} onClick={() => move(pos, 1)} />
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!changed}
            loading={job.busy}
            onClick={() =>
              job.run(p.savingOrder, async () => {
                const out = await reorderPages(pdf.bytes, order);
                return { outputs: [{ name: `${stem(pdf.file.name)}-reordered.pdf`, blob: pdfBlob(out) }] };
              }, pdf.file.name)
            }
          >
            {p.saveOrder}
          </Button>
          <Button variant="ghost" disabled={!changed} onClick={() => setOrder(order.map((_, i) => i))}>
            {p.reset}
          </Button>
          <Button variant="ghost" onClick={() => setOrder([...order].reverse())}>
            {p.reverse}
          </Button>
        </div>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── Images → PDF ────────────────────────────────────────────────────── */
export function ImagesToPdfTool() {
  const p = useT().app.pdf;
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState<PageSize>("a4");
  const job = useJob("pdf-images-to-pdf");
  return (
    <div className="space-y-4">
      <Dropzone accept={["image"]} multiple capture maxBytes={MAX_BYTES} maxFiles={CLIENT_LIMITS.maxFilesPerJob} onFiles={(f) => setFiles((c) => [...c, ...f])} />
      {files.length > 0 && (
        <>
          <FileList files={files} onChange={setFiles} />
          <OptionsCard>
            <Segmented label={p.pageSize} value={size} onChange={setSize} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "fit", label: p.fitImage }]} />
            <Button
              loading={job.busy}
              onClick={() =>
                job.run(p.creating, async (progress) => {
                  const imgs = [];
                  for (const [i, f] of files.entries()) {
                    imgs.push(await toEmbeddableImage(f));
                    progress((i + 1) / files.length, p.preparing);
                  }
                  const out = await imagesToPdf(imgs, { pageSize: size });
                  return { outputs: [{ name: "images.pdf", blob: pdfBlob(out) }], message: fmt(p.pagesMade, { n: files.length }) };
                })
              }
            >
              {p.createBtn}
            </Button>
          </OptionsCard>
        </>
      )}
      <JobStatus state={job.state} onReset={() => { job.reset(); setFiles([]); }} />
    </div>
  );
}

/* ── PDF → images ────────────────────────────────────────────────────── */
export function PdfToImagesTool() {
  return <SinglePdfShell>{(pdf) => <PdfToImagesOptions pdf={pdf} />}</SinglePdfShell>;
}

function PdfToImagesOptions({ pdf }: { pdf: LoadedPdf }) {
  const p = useT().app.pdf;
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [scale, setScale] = useState<"1" | "2" | "3">("2");
  const job = useJob("pdf-to-images");
  return (
    <>
      <OptionsCard>
        <Segmented label={p.format} value={format} onChange={setFormat} options={[{ value: "png", label: "PNG" }, { value: "jpg", label: "JPG" }]} />
        <Segmented label={p.resolution} value={scale} onChange={setScale} options={[{ value: "1", label: p.resStd }, { value: "2", label: p.resHigh }, { value: "3", label: p.resPrint }]} />
        <Button
          loading={job.busy}
          onClick={() =>
            job.run(p.rendering, async (progress) => {
              const { renderPdfPages } = await import("@/lib/pdf/render");
              const pages = await renderPdfPages(pdf.bytes, {
                scale: Number(scale),
                format: format === "png" ? "image/png" : "image/jpeg",
                onProgress: (d, t) => progress(d / t, fmt(p.renderingN, { d, t })),
              });
              return { outputs: pages.map((p) => ({ name: `${stem(pdf.file.name)}-page-${p.index + 1}.${format}`, blob: p.blob })) };
            }, pdf.file.name)
          }
        >
          {fmt(p.convertBtn, { pages: fmt(pdf.pageCount === 1 ? p.pageOne : p.pageMany, { n: pdf.pageCount }) })}
        </Button>
      </OptionsCard>
      <JobStatus state={job.state} />
    </>
  );
}

/* ── PDF → text ──────────────────────────────────────────────────────── */
export function PdfToTextTool() {
  return <SinglePdfShell>{(pdf) => <PdfToTextOptions key={pdf.file.name + pdf.file.size} pdf={pdf} />}</SinglePdfShell>;
}

function PdfToTextOptions({ pdf }: { pdf: LoadedPdf }) {
  const t = useT();
  const p = t.app.pdf;
  const [text, setText] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    import("@/lib/pdf/render")
      .then(({ extractPdfText }) => extractPdfText(pdf.bytes))
      .then((r) => {
        setText(r.pages.map((pg, i) => `[${fmt(p.pageWord, { n: i + 1 })}]\n${pg}`).join("\n\n"));
        setScanned(r.likelyScanned);
        if (r.pages.join("").trim()) trackFileProcessed("pdf-to-text");
      })
      .catch(() => setError(p.textFail));
  }, [pdf.bytes, p.pageWord, p.textFail]);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (text === null) return <p className="text-sm text-muted">{p.extractingText}</p>;

  return (
    <OptionsCard>
      {scanned && (
        <Notice tone="warning" title={p.scannedTitle}>
          {p.scannedA} <LocalLink className="text-accent underline" href="/image-to-text">{p.scannedLink}</LocalLink> {p.scannedB}
        </Notice>
      )}
      <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-80 font-mono text-[13px]" aria-label={p.extractedAria} />
      <div className="flex flex-wrap gap-2">
        <Button icon="copy" variant="secondary" onClick={async () => setCopied(await copyText(text))}>
          {copied ? t.ui.copied : p.copyText}
        </Button>
        <Button
          icon="download"
          onClick={async () => {
            const { downloadBlob } = await import("@/lib/core/download");
            downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), `${stem(pdf.file.name)}.txt`);
          }}
        >
          {p.downloadTxt}
        </Button>
      </div>
    </OptionsCard>
  );
}
