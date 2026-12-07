"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icon";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";

type View =
  | { kind: "image"; url: string }
  | { kind: "pages"; urls: string[]; total: number }
  | { kind: "html"; html: string }
  | { kind: "text"; text: string }
  | { kind: "table"; rows: string[][] }
  | { kind: "slides"; slides: string[][] }
  | { kind: "none" };

const IMG = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "bmp",
  "avif",
  "svg",
  "ico",
]);
const TEXT = new Set([
  "txt",
  "md",
  "json",
  "xml",
  "srt",
  "vtt",
  "log",
  "yaml",
  "yml",
  "rtf",
]);
const MAX_PAGES = 6;
const MAX_ROWS = 200;
const MAX_TEXT = 200_000;

async function build(name: string, blob: Blob, urls: string[]): Promise<View> {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (IMG.has(ext)) {
    const url = URL.createObjectURL(
      blob.type
        ? blob
        : new Blob([blob], {
            type: ext === "svg" ? "image/svg+xml" : `image/${ext}`,
          }),
    );
    urls.push(url);
    return { kind: "image", url };
  }
  if (ext === "pdf") {
    const { renderPdfPages } = await import("@/lib/pdf/render");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const { PDFDocument } = await import("pdf-lib");
    const count = (
      await PDFDocument.load(bytes, { ignoreEncryption: true })
    ).getPageCount();
    const pages = await renderPdfPages(bytes, {
      scale: 1.2,
      format: "image/jpeg",
      quality: 0.8,
      pages: Array.from({ length: Math.min(count, MAX_PAGES) }, (_, i) => i),
    });
    const out = pages.map((p) => {
      const u = URL.createObjectURL(p.blob);
      urls.push(u);
      return u;
    });
    return out.length
      ? { kind: "pages", urls: out, total: out.length }
      : { kind: "none" };
  }
  if (ext === "html" || ext === "htm") {
    const { sanitizeHtml } = await import("@/lib/convert/html-tools");
    const raw = await blob.text();
    const style = /<style[\s\S]*?<\/style>/gi.exec(raw)?.[0] ?? "";
    const body = await sanitizeHtml(raw);
    return { kind: "html", html: `${style}${body}` };
  }
  if (ext === "docx") {
    const mammoth = await import("mammoth");
    const { sanitizeHtml } = await import("@/lib/convert/html-tools");
    const r = await mammoth.convertToHtml({
      arrayBuffer: await blob.arrayBuffer(),
    });
    return { kind: "html", html: await sanitizeHtml(r.value) };
  }
  if (ext === "csv" || ext === "tsv") {
    const { parseCsv } = await import("@/lib/convert/text-formats");
    return {
      kind: "table",
      rows: parseCsv(await blob.text(), ext === "tsv" ? "\t" : undefined).slice(
        0,
        MAX_ROWS,
      ),
    };
  }
  if (ext === "xlsx") {
    const { readXlsx } = await import("@/lib/convert/office-lite");
    return {
      kind: "table",
      rows: (await readXlsx(await blob.arrayBuffer())).slice(0, MAX_ROWS),
    };
  }
  if (ext === "pptx") {
    const { readPptxText } = await import("@/lib/convert/office-lite");
    return {
      kind: "slides",
      slides: await readPptxText(await blob.arrayBuffer()),
    };
  }
  if (TEXT.has(ext)) {
    let text = (await blob.text()).slice(0, MAX_TEXT);
    if (ext === "json") {
      try {
        text = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        /* show raw */
      }
    }
    return { kind: "text", text };
  }
  return { kind: "none" };
}

/** In-page preview of a generated file so the user can check it before downloading. */
export function OutputPreview({
  name,
  blob,
  defaultOpen = false,
}: {
  name: string;
  blob: Blob;
  defaultOpen?: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    const urls: string[] = [];
    build(name, blob, urls)
      .then((v) => alive && setView(v))
      .catch(() => alive && setView({ kind: "none" }));
    return () => {
      alive = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [open, name, blob]);

  return (
    <div className="w-full">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <Icon name="eye" className="size-4" />{" "}
        {open ? t.ui.preview.hide : t.ui.preview.show}
      </Button>
      {open && (
        <div
          className="mt-2 max-h-[28rem] overflow-auto rounded-2xl bg-[var(--line)] p-3"
          aria-live="polite"
        >
          {!view && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Icon name="spinner" className="size-4 animate-spin" />{" "}
              {t.ui.preview.loading}
            </p>
          )}
          {view?.kind === "none" && (
            <p className="text-sm text-muted">{t.ui.preview.none}</p>
          )}
          {view?.kind === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={view.url}
              alt={name}
              className="mx-auto max-h-[26rem] max-w-full rounded-lg bg-white object-contain"
            />
          )}
          {view?.kind === "pages" && (
            <div className="space-y-3">
              {view.urls.map((u, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={u}
                  src={u}
                  alt={`${t.ui.preview.page} ${i + 1}`}
                  className="mx-auto w-full max-w-2xl rounded-lg bg-white shadow"
                />
              ))}
              <p className="text-center text-xs text-subtle">
                {fmt(t.ui.preview.firstPages, { n: view.total })}
              </p>
            </div>
          )}
          {view?.kind === "html" && (
            <iframe
              title={name}
              sandbox=""
              srcDoc={`<base target="_blank"><body style="font:14px/1.5 system-ui;margin:12px;color:#111">${view.html}`}
              className="h-96 w-full rounded-lg bg-white"
            />
          )}
          {view?.kind === "text" && (
            <pre className="whitespace-pre-wrap break-words text-xs leading-relaxed">
              {view.text}
            </pre>
          )}
          {view?.kind === "table" && (
            <table className="w-full border-collapse text-xs">
              <tbody>
                {view.rows.map((r, i) => (
                  <tr key={i} className={i === 0 ? "font-semibold" : ""}>
                    {r.map((c, j) => (
                      <td
                        key={j}
                        className="whitespace-nowrap bg-[var(--line)] px-2 py-1"
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {view?.kind === "slides" && (
            <div className="grid gap-2 sm:grid-cols-2">
              {view.slides.map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white p-3 text-xs text-neutral-900"
                >
                  <p className="mb-1 font-semibold text-neutral-500">
                    {t.ui.preview.slide} {i + 1}
                  </p>
                  {s.map((l, k) => (
                    <p key={k}>{l}</p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
