/** Draws slides of a deck onto canvases (for PPTX → PDF / PNG / JPG), and describes them as HTML. */
import type { Deck, El, ShapeEl, Slide, TextStyle } from "./deck";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

function shapePath(ctx: CanvasRenderingContext2D, el: ShapeEl) {
  const { w, h } = el;
  ctx.beginPath();
  switch (el.shape) {
    case "ellipse":
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    case "round":
      ctx.roundRect(0, 0, w, h, Math.min(w, h) * 0.15);
      break;
    case "triangle":
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      break;
    case "arrow":
      [[0, 0.28], [0.62, 0.28], [0.62, 0], [1, 0.5], [0.62, 1], [0.62, 0.72], [0, 0.72]].forEach(([x, y], i) => (i ? ctx.lineTo(x! * w, y! * h) : ctx.moveTo(x! * w, y! * h)));
      ctx.closePath();
      break;
    case "star":
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.4 : 1;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = w / 2 + (Math.cos(a) * r * w) / 2;
        const y = h / 2 + (Math.sin(a) * r * h) / 2;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      break;
    case "line":
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      break;
    default:
      ctx.rect(0, 0, w, h);
  }
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/(\s+)/)) {
    if (!word) continue;
    if (ctx.measureText(line + word).width <= maxW) {
      line += word;
      continue;
    }
    if (line.trim()) out.push(line.trimEnd());
    line = "";
    for (const ch of word.trimStart()) {
      if (line && ctx.measureText(line + ch).width > maxW) {
        out.push(line);
        line = "";
      }
      line += ch;
    }
  }
  out.push(line.trimEnd());
  return out;
}

function drawText(ctx: CanvasRenderingContext2D, text: string, st: TextStyle, x: number, y: number, w: number, h: number) {
  if (!text) return;
  ctx.font = `${st.italic ? "italic " : ""}${st.bold ? "700 " : ""}${st.size}px "${st.font}", Calibri, Arial, sans-serif`;
  ctx.fillStyle = st.color;
  ctx.textBaseline = "alphabetic";
  const pad = 4;
  const indent = st.bullets ? st.size * 0.9 : 0;
  const lines = text.split("\n").flatMap((p) => wrapLines(ctx, p, w - pad * 2 - indent).map((t, i) => ({ t, bullet: st.bullets && i === 0 && !!p })));
  const lh = st.size * 1.2;
  const total = lines.length * lh;
  let top = y + (st.valign === "middle" ? (h - total) / 2 : st.valign === "bottom" ? h - total - pad : pad);
  for (const l of lines) {
    const tw = ctx.measureText(l.t).width;
    const free = w - pad * 2 - indent - tw;
    const lx = x + pad + indent + (st.align === "center" ? free / 2 : st.align === "right" ? free : 0);
    const base = top + st.size * 0.92;
    if (l.bullet) ctx.fillText("•", x + pad, base);
    ctx.fillText(l.t, lx, base);
    if (st.underline) ctx.fillRect(lx, base + 2, tw, Math.max(1, st.size / 18));
    top += lh;
  }
}

async function drawEl(ctx: CanvasRenderingContext2D, el: El) {
  ctx.save();
  ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
  if (el.rot) ctx.rotate((el.rot * Math.PI) / 180);
  ctx.translate(-el.w / 2, -el.h / 2);
  if (el.type === "image") {
    const im = await loadImage(el.src);
    if (im) ctx.drawImage(im, 0, 0, el.w, el.h);
  } else if (el.type === "table") {
    const rows = el.cells.length;
    const cols = el.cells[0]?.length ?? 0;
    const cw = el.w / Math.max(1, cols);
    const rh = el.h / Math.max(1, rows);
    el.cells.forEach((row, r) =>
      row.forEach((cell, c) => {
        const head = el.header && r === 0;
        if (head) {
          ctx.fillStyle = el.headerFill;
          ctx.fillRect(c * cw, r * rh, cw, rh);
        }
        ctx.strokeStyle = el.border;
        ctx.lineWidth = 1;
        ctx.strokeRect(c * cw, r * rh, cw, rh);
        drawText(ctx, cell, { ...el.style, valign: "middle", bold: head || el.style.bold, color: head ? "#ffffff" : el.style.color }, c * cw + 4, r * rh, cw - 8, rh);
      }),
    );
  } else if (el.type === "shape") {
    shapePath(ctx, el);
    if (el.fill && el.shape !== "line") {
      ctx.fillStyle = el.fill;
      ctx.fill();
    }
    if (el.stroke || el.shape === "line") {
      ctx.strokeStyle = el.stroke ?? "#000";
      ctx.lineWidth = el.strokeW || (el.shape === "line" ? 2 : 1);
      ctx.stroke();
    }
    drawText(ctx, el.text, el.style, 0, 0, el.w, el.h);
  } else {
    if (el.fill) {
      ctx.fillStyle = el.fill;
      ctx.fillRect(0, 0, el.w, el.h);
    }
    if (el.stroke) {
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, el.w, el.h);
    }
    drawText(ctx, el.text, el.style, 0, 0, el.w, el.h);
  }
  ctx.restore();
}

export async function renderSlide(deck: Deck, slide: Slide, scale = 2): Promise<HTMLCanvasElement> {
  const c = document.createElement("canvas");
  c.width = Math.round(deck.w * scale);
  c.height = Math.round(deck.h * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.fillStyle = slide.bg;
  ctx.fillRect(0, 0, deck.w, deck.h);
  for (const el of slide.els) await drawEl(ctx, el);
  return c;
}

export async function renderDeck(deck: Deck, onProgress?: (done: number, total: number) => void): Promise<HTMLCanvasElement[]> {
  const out: HTMLCanvasElement[] = [];
  for (const [i, s] of deck.slides.entries()) {
    out.push(await renderSlide(deck, s));
    onProgress?.(i + 1, deck.slides.length);
  }
  return out;
}

/** Reading-order HTML of the deck (for PPTX → DOCX / HTML / MD / TXT). Keeps headings, lists, tables and pictures. */
export function deckToHtml(deck: Deck): string {
  return deck.slides
    .map((slide, i) => {
      const ordered = [...slide.els].sort((a, b) => a.y - b.y || a.x - b.x);
      const title = ordered.find((e) => (e.type === "text" || e.type === "shape") && e.text.trim() && e.style.size >= 30) ?? ordered.find((e) => e.type === "text" && e.text.trim());
      const parts = [`<h2>${title && "text" in title ? esc(title.text.replace(/\n/g, " ")) : `Slide ${i + 1}`}</h2>`];
      for (const e of ordered) {
        if (e === title) continue;
        if (e.type === "image") parts.push(`<p><img src="${e.src}" width="${Math.round(e.w * 0.65)}"></p>`);
        else if (e.type === "table")
          parts.push(`<table>${e.cells.map((r, ri) => `<tr>${r.map((c) => (e.header && ri === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join("")}</tr>`).join("")}</table>`);
        else if (e.text.trim()) {
          const lines = e.text.split("\n").filter((l) => l.trim());
          parts.push(e.style.bullets ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : lines.map((l) => `<p>${esc(l)}</p>`).join(""));
        }
      }
      if (slide.notes) parts.push(`<blockquote><p>${esc(slide.notes).replace(/\n/g, "<br>")}</p></blockquote>`);
      return parts.join("\n");
    })
    .join("\n<hr>\n");
}
