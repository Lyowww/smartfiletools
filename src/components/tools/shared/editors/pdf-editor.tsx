"use client";

import { moveItems } from "@/lib/core/reorder";
import { useSortable } from "../use-sortable";
import { parseOps } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input, Notice, Segmented } from "@/components/ui/primitives";
import { fmt } from "@/i18n/dictionaries";
import { useTx } from "@/i18n/editor-strings";
import type { TextLine } from "@/lib/pdf/render";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, type EditorProps } from "./frame";

type Tool = "select" | "edit" | "text" | "box" | "highlight";
interface Annot {
  id: number;
  page: number;
  kind: "text" | "box" | "highlight";
  x: number; // fractions of the displayed page (top-left origin)
  y: number;
  w: number;
  h: number;
  text: string;
  size: number;
  color: string;
}
interface Pg {
  url: string;
  w: number; // displayed size in pt
  h: number;
}

const MAX_PAGES = 150;
const DISP = 520;

/** Display-frame point (pt, top-left origin) → PDF user space for a page with /Rotate = r. */
function toUser(
  r: number,
  W: number,
  H: number,
  dx: number,
  dy: number,
): [number, number] {
  if (r === 90) return [dy, dx];
  if (r === 180) return [W - dx, dy];
  if (r === 270) return [W - dy, H - dx];
  return [dx, H - dy];
}

const hex = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];

async function bake(bytes: Uint8Array, annots: Annot[]): Promise<Uint8Array> {
  if (!annots.length) return bytes;
  const { PDFDocument, rgb, degrees } = await import("pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  doc.registerFontkit(fontkit);
  const cache = new Map<string, Awaited<ReturnType<typeof doc.embedFont>>>();
  const font = async (text: string) => {
    const f = /\p{Script=Armenian}/u.test(text)
      ? "NotoSansArmenian"
      : /\p{Script=Georgian}/u.test(text)
        ? "NotoSansGeorgian"
        : "NotoSans";
    if (!cache.has(f)) {
      const res = await fetch(`/fonts/${f}.ttf`);
      if (!res.ok) throw new Error("Couldn't load the PDF font.");
      cache.set(
        f,
        await doc.embedFont(await res.arrayBuffer(), { subset: false }),
      );
    }
    return cache.get(f)!;
  };
  for (const a of annots) {
    const page = doc.getPage(a.page);
    const { width: W, height: H } = page.getSize();
    const r = ((page.getRotation().angle % 360) + 360) % 360;
    const dW = r % 180 ? H : W;
    const dH = r % 180 ? W : H;
    const [cr, cg, cb] = hex(a.color);
    if (a.kind === "text") {
      const f = await font(a.text);
      a.text.split("\n").forEach((line, i) => {
        if (!line) return;
        const [x, y] = toUser(
          r,
          W,
          H,
          a.x * dW,
          a.y * dH + a.size * 0.85 + i * a.size * 1.2,
        );
        page.drawText(line, {
          x,
          y,
          size: a.size,
          font: f,
          color: rgb(cr, cg, cb),
          rotate: degrees(r),
        });
      });
    } else {
      const [x1, y1] = toUser(r, W, H, a.x * dW, a.y * dH);
      const [x2, y2] = toUser(r, W, H, (a.x + a.w) * dW, (a.y + a.h) * dH);
      page.drawRectangle({
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1),
        color: rgb(cr, cg, cb),
        opacity: a.kind === "highlight" ? 0.35 : 1,
      });
    }
  }
  return doc.save();
}

/** The paper colour just left of a line, so the cover blends in. */
async function sampleColour(url: string, x: number, y: number): Promise<string> {
  const image = new Image();
  image.src = url;
  await image.decode().catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx || !image.width) return "#ffffff";
  ctx.drawImage(image, Math.max(0, x * image.width - 4), y * image.height, 1, 1, 0, 0, 1, 1);
  return `#${[...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Page-level PDF editor: add text, cover or highlight areas, rotate, delete and reorder pages. */
export default function PdfEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const e = t.ui.edit;
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<Pg[] | null>(null);
  const [annots, setAnnots] = useState<Annot[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [tool, setTool] = useState<Tool>("text");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState<{
    page: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  } | null>(null);
  const [tooMany, setTooMany] = useState(false);
  const [lines, setLines] = useState<TextLine[][]>([]);
  const tx = useTx();
  const urls = useRef<string[]>([]);
  const nextId = useRef(1);

  const render = useCallback(async (b: Uint8Array) => {
    const { PDFDocument } = await import("pdf-lib");
    const { renderPdfPages } = await import("@/lib/pdf/render");
    const doc = await PDFDocument.load(b, { ignoreEncryption: true });
    if (doc.getPageCount() > MAX_PAGES) {
      setTooMany(true);
      return;
    }
    const rendered = await renderPdfPages(b, {
      scale: 1.3,
      format: "image/jpeg",
      quality: 0.82,
    });
    const { pdfTextLines } = await import("@/lib/pdf/render");
    setLines(await pdfTextLines(b));
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = rendered.map((p) => URL.createObjectURL(p.blob));
    setPages(
      rendered.map((p, i) => {
        const pg = doc.getPage(i);
        const { width, height } = pg.getSize();
        const odd = pg.getRotation().angle % 180 !== 0;
        return {
          url: urls.current[i]!,
          w: odd ? height : width,
          h: odd ? width : height,
          ...(p.width ? {} : {}),
        };
      }),
    );
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const b = new Uint8Array(await blob.arrayBuffer());
      if (!alive) return;
      setBytes(b);
      await render(b);
    })().catch(() => setTooMany(true));
    return () => {
      alive = false;
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [blob, render]);

  /** Apply pending annotations, then a structural change, then re-render. */
  const structural = async (
    fn: (
      doc: import("pdf-lib").PDFDocument,
    ) => Promise<import("pdf-lib").PDFDocument | void>,
  ) => {
    if (!bytes) return;
    setBusy(true);
    try {
      const baked = await bake(bytes, annots);
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(baked, { ignoreEncryption: true });
      const out = (await fn(doc)) ?? doc;
      const nb = await out.save();
      setAnnots([]);
      setSel(null);
      setBytes(nb);
      await render(nb);
    } finally {
      setBusy(false);
    }
  };

  const reorder = (order: number[]) =>
    structural(async (doc) => {
      const { PDFDocument } = await import("pdf-lib");
      const nd = await PDFDocument.create();
      (await nd.copyPages(doc, order)).forEach((p) => nd.addPage(p));
      return nd;
    });

  // Pages are reordered in the thumbnail strip; the large page is for drawing.
  const sortable = useSortable((from, to) => pages && void reorder(moveItems(pages.map((_, k) => k), [from], to)));

  const rotate = (i: number) =>
    structural(async (doc) => {
      const { degrees } = await import("pdf-lib");
      const p = doc.getPage(i);
      p.setRotation(degrees((p.getRotation().angle + 90) % 360));
    });

  const save = async () => {
    if (!bytes) return;
    const out = await bake(bytes, annots);
    onDone(new Blob([out as BlobPart], { type: "application/pdf" }));
  };

  const frac = (ev: React.PointerEvent<HTMLDivElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)),
    };
  };

  const up = (ev: React.PointerEvent<HTMLDivElement>, i: number, pg: Pg) => {
    if (!drag || drag.page !== i) return;
    const p = frac(ev);
    const x = Math.min(drag.x0, p.x),
      y = Math.min(drag.y0, p.y),
      w = Math.abs(p.x - drag.x0),
      h = Math.abs(p.y - drag.y0);
    setDrag(null);
    const id = nextId.current++;
    if (tool === "text") {
      setAnnots((a) => [
        ...a,
        {
          id,
          page: i,
          kind: "text",
          x: drag.x0,
          y: drag.y0,
          w: 0,
          h: 0,
          text: "Text",
          size: Math.max(12, Math.round(pg.w / 45)),
          color: "#d33a3a",
        },
      ]);
      setSel(id);
    } else if (
      (tool === "box" || tool === "highlight") &&
      w * DISP > 6 &&
      h * DISP > 6
    ) {
      setAnnots((a) => [
        ...a,
        {
          id,
          page: i,
          kind: tool,
          x,
          y,
          w,
          h,
          text: "",
          size: 12,
          color: tool === "box" ? "#ffffff" : "#ffd400",
        },
      ]);
      setSel(id);
    }
  };

  /** Covers a line with the page colour around it and puts an editable copy on top. */
  const rewrite = async (i: number, pg: Pg, line: TextLine, replacement = line.text) => {
    const paper = await sampleColour(pg.url, line.x, line.y);
    const cover = nextId.current++;
    const text = nextId.current++;
    setAnnots((a) => [
      ...a,
      { id: cover, page: i, kind: "box", x: line.x - 0.003, y: line.y, w: line.w + 0.006, h: line.h, text: "", size: 12, color: paper },
      { id: text, page: i, kind: "text", x: line.x, y: line.baseline - (line.size * 0.85) / pg.h, w: 0, h: 0, text: replacement, size: line.size, color: "#111111" },
    ]);
    setSel(text);
    setTool("select");
    return [cover, text];
  };

  const ai: AiAdapter = {
    kind: "pdf",
    read: () => {
      if (!lines.some((l) => l.length)) throw new Error(tx("This page has no selectable text (it may be a scan)."));
      return JSON.stringify(lines.flatMap((page, p) => page.map((l, i) => ({ id: `${p + 1}-${i}`, text: l.text }))));
    },
    apply: async (answer) => {
      const { ops, note } = parseOps(answer);
      const added: number[] = [];
      for (const o of ops) {
        const [p, i] = String(o.id ?? "").split("-").map(Number);
        const line = lines[p! - 1]?.[i!];
        const page = pages?.[p! - 1];
        if (o.op !== "replace" || !line || !page || typeof o.text !== "string") continue;
        added.push(...(await rewrite(p! - 1, page, line, o.text)));
      }
      if (!added.length) {
        if (ops.length) throw new Error(tx("The AI didn't return a change. Try saying it differently."));
        return { note };
      }
      setSel(null);
      return { note, undo: () => setAnnots((a) => a.filter((x) => !added.includes(x.id))) };
    },
  };

  const cur = annots.find((a) => a.id === sel);
  const upd = (p: Partial<Annot>) =>
    setAnnots((a) => a.map((x) => (x.id === sel ? { ...x, ...p } : x)));

  return (
    <EditorFrame
      ai={ai}
      title={name}
      onSave={save}
      onClose={onClose}
      canSave={!!pages && !busy && !tooMany}
      hint={e.clickHint}
    >
      {tooMany ? (
        <Notice tone="warning">{e.tooMany}</Notice>
      ) : !pages ? (
        <Loading />
      ) : (
        <div className="space-y-3">
          <div className="sticky top-0 z-10 space-y-2 rounded-2xl bg-[var(--glass-strong)] p-2 backdrop-blur-xl">
            <Segmented
              label="Tool"
              value={tool}
              onChange={setTool}
              options={[
                { value: "select", label: e.toolSelect },
                { value: "edit", label: tx("Edit text") },
                { value: "text", label: e.toolText },
                { value: "box", label: e.toolBox },
                { value: "highlight", label: e.toolHighlight },
              ]}
            />
            {tool === "edit" && (
              <p className="text-xs text-muted">
                {lines.some((l) => l.length) ? tx("Click a line of text to rewrite it. The old text is covered, not erased from the file.") : tx("This page has no selectable text (it may be a scan).")}
              </p>
            )}
            {cur && (
              <div className="flex flex-wrap items-center gap-2">
                {cur.kind === "text" && (
                  <Input
                    value={cur.text}
                    onChange={(ev) => upd({ text: ev.target.value })}
                    aria-label={e.textVal}
                    className="h-9 w-56"
                  />
                )}
                {cur.kind === "text" && (
                  <input
                    type="range"
                    min={6}
                    max={200}
                    value={cur.size}
                    onChange={(ev) => upd({ size: +ev.target.value })}
                    aria-label={e.textSize}
                    className="w-28 accent-[var(--accent)]"
                  />
                )}
                <input
                  type="color"
                  value={cur.color}
                  onChange={(ev) => upd({ color: ev.target.value })}
                  aria-label={e.color}
                  className="size-9 cursor-pointer rounded-lg bg-transparent"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  icon="trash"
                  onClick={() => {
                    setAnnots((a) => a.filter((x) => x.id !== cur.id));
                    setSel(null);
                  }}
                >
                  {e.remove}
                </Button>
              </div>
            )}
          </div>
          {pages.length > 1 && (
            <div className="space-y-1.5">
              <p className="text-center text-xs text-subtle">{tx("Drag the small pages to reorder them. Click one to jump to it.")}</p>
              <ol className="flex max-h-44 flex-wrap justify-center gap-2 overflow-y-auto p-1">
                {pages.map((pg, i) => (
                  <li
                    key={pg.url}
                    {...(busy ? {} : sortable.item(i, "pdf"))}
                    onClick={() => document.getElementById(`pdf-page-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                    className={`w-16 cursor-grab select-none rounded-md border p-1 text-center ${sortable.drag?.from === i ? "opacity-40" : ""} ${sortable.drag && sortable.drag.over === i && sortable.drag.from !== i ? "outline outline-2 outline-dashed outline-[var(--accent)]" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pg.url} alt={fmt(e.pageN, { n: i + 1 })} draggable={false} className="w-full rounded bg-white" />
                    <span className="text-[11px] text-subtle">{i + 1}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-5">
            {pages.map((pg, i) => (
              <div key={pg.url} id={`pdf-page-${i}`} className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs text-subtle">
                    {fmt(e.pageN, { n: i + 1 })}
                  </span>
                  <div className="flex">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={e.rotate}
                      title={e.rotate}
                      disabled={busy}
                      icon="rotate"
                      onClick={() => rotate(i)}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={e.moveUp}
                      title={e.moveUp}
                      disabled={busy || i === 0}
                      icon="arrow-up"
                      onClick={() =>
                        reorder(
                          pages
                            .map((_, k) => k)
                            .map((k) =>
                              k === i ? i - 1 : k === i - 1 ? i : k,
                            ),
                        )
                      }
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={e.moveDown}
                      title={e.moveDown}
                      disabled={busy || i === pages.length - 1}
                      icon="arrow-down"
                      onClick={() =>
                        reorder(
                          pages
                            .map((_, k) => k)
                            .map((k) =>
                              k === i ? i + 1 : k === i + 1 ? i : k,
                            ),
                        )
                      }
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={e.deletePage}
                      title={e.deletePage}
                      disabled={busy || pages.length < 2}
                      icon="trash"
                      onClick={() =>
                        reorder(pages.map((_, k) => k).filter((k) => k !== i))
                      }
                    />
                  </div>
                </div>
                <div
                  className={`relative select-none overflow-hidden rounded-lg bg-white shadow ${tool === "select" ? "" : "cursor-crosshair"}`}
                  style={{
                    width: DISP,
                    height: (DISP * pg.h) / pg.w,
                    maxWidth: "100%",
                    touchAction: tool === "select" ? "auto" : "none",
                  }}
                  onPointerDown={(ev) => {
                    if (tool === "select" || tool === "edit") return;
                    const p = frac(ev);
                    try {
                      ev.currentTarget.setPointerCapture(ev.pointerId);
                    } catch {
                      /* pointer capture is best-effort */
                    }
                    setDrag({ page: i, x0: p.x, y0: p.y, x1: p.x, y1: p.y });
                  }}
                  onPointerMove={(ev) =>
                    drag?.page === i &&
                    setDrag({ ...drag, ...{ x1: frac(ev).x, y1: frac(ev).y } })
                  }
                  onPointerUp={(ev) => up(ev, i, pg)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pg.url}
                    alt={fmt(e.pageN, { n: i + 1 })}
                    draggable={false}
                    className="pointer-events-none size-full"
                  />
                  {annots
                    .filter((a) => a.page === i)
                    .map((a) =>
                      a.kind === "text" ? (
                        <span
                          key={a.id}
                          onPointerDown={(ev) => {
                            if (tool === "select") {
                              ev.stopPropagation();
                              setSel(a.id);
                            }
                          }}
                          className={`absolute whitespace-pre font-sans leading-[1.2] ${sel === a.id ? "outline outline-2 outline-[var(--accent)]" : ""}`}
                          style={{
                            left: `${a.x * 100}%`,
                            top: `${a.y * 100}%`,
                            color: a.color,
                            fontSize: (a.size * DISP) / pg.w,
                            cursor: tool === "select" ? "pointer" : undefined,
                          }}
                        >
                          {a.text}
                        </span>
                      ) : (
                        <div
                          key={a.id}
                          onPointerDown={(ev) => {
                            if (tool === "select") {
                              ev.stopPropagation();
                              setSel(a.id);
                            }
                          }}
                          className={
                            sel === a.id
                              ? "outline outline-2 outline-[var(--accent)]"
                              : ""
                          }
                          style={{
                            position: "absolute",
                            left: `${a.x * 100}%`,
                            top: `${a.y * 100}%`,
                            width: `${a.w * 100}%`,
                            height: `${a.h * 100}%`,
                            background: a.color,
                            opacity: a.kind === "highlight" ? 0.35 : 1,
                            cursor: tool === "select" ? "pointer" : undefined,
                          }}
                        />
                      ),
                    )}
                  {tool === "edit" &&
                    lines[i]?.map((line, k) => (
                      <button
                        key={k}
                        type="button"
                        aria-label={line.text}
                        title={line.text}
                        onClick={() => void rewrite(i, pg, line)}
                        className="absolute rounded-sm outline outline-1 outline-dashed outline-[var(--accent)]/50 hover:bg-[var(--accent)]/15"
                        style={{ left: `${line.x * 100}%`, top: `${line.y * 100}%`, width: `${line.w * 100}%`, height: `${line.h * 100}%` }}
                      />
                    ))}
                  {drag?.page === i &&
                    (tool === "box" || tool === "highlight") && (
                      <div
                        className="absolute border-2 border-dashed border-[var(--accent)]"
                        style={{
                          left: `${Math.min(drag.x0, drag.x1) * 100}%`,
                          top: `${Math.min(drag.y0, drag.y1) * 100}%`,
                          width: `${Math.abs(drag.x1 - drag.x0) * 100}%`,
                          height: `${Math.abs(drag.y1 - drag.y0) * 100}%`,
                        }}
                      />
                    )}
                </div>
              </div>
            ))}
          </div>
          {busy && <p className="text-center text-sm text-muted">{e.saving}</p>}
        </div>
      )}
    </EditorFrame>
  );
}
