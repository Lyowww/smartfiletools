/** Applies AI operations to the slide deck. Unknown or malformed values are ignored, never trusted. */
import type { Deck, El, ShapeKind, TextStyle } from "@/lib/workspace/deck";
import type { Op } from "./edit";

const SHAPES: ShapeKind[] = ["rect", "round", "ellipse", "triangle", "arrow", "line", "star"];
const colour = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined);
const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 5000) : undefined);
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
const id = () => Math.random().toString(36).slice(2, 10);

function styleOf(raw: Record<string, unknown>): Partial<TextStyle> {
  return clean<Partial<TextStyle>>({
    size: num(raw.size, 6, 200),
    font: str(raw.font),
    color: colour(raw.color),
    bold: typeof raw.bold === "boolean" ? raw.bold : undefined,
    italic: typeof raw.italic === "boolean" ? raw.italic : undefined,
    underline: typeof raw.underline === "boolean" ? raw.underline : undefined,
    align: ["left", "center", "right", "justify"].includes(raw.align as string) ? (raw.align as TextStyle["align"]) : undefined,
    bullets: typeof raw.bullets === "boolean" ? raw.bullets : undefined,
  });
}

// A bulleted box draws its own bullets; models often type them as well.
const unbulleted = <T extends El>(el: T): T => {
  if (el.type !== "image" && el.type !== "table" && el.style.bullets) el.text = el.text.replace(/^[ \t]*[•‣◦*-][ \t]+/gm, "");
  return el;
};

function newElement(raw: Record<string, unknown>, deck: Deck): El {
  const base = { id: id(), x: num(raw.x, -200, deck.w) ?? 80, y: num(raw.y, -200, deck.h) ?? 80, w: num(raw.w, 10, deck.w * 2) ?? 400, h: num(raw.h, 2, deck.h * 2) ?? 80, rot: 0 };
  const style: TextStyle = { size: 24, font: deck.theme.font, color: deck.theme.fg, bold: false, italic: false, underline: false, align: "left", valign: "top", bullets: false, ...styleOf((raw.style ?? {}) as Record<string, unknown>) };
  if (raw.type === "shape")
    return { ...base, type: "shape", shape: SHAPES.includes(raw.shape as ShapeKind) ? (raw.shape as ShapeKind) : "rect", fill: colour(raw.fill) ?? deck.theme.accent, stroke: null, strokeW: 2, text: str(raw.text) ?? "", style: { ...style, align: "center", valign: "middle" } };
  return unbulleted({ ...base, type: "text" as const, text: str(raw.text) ?? "", style, fill: colour(raw.fill) ?? null, stroke: null });
}

export function applyDeckOps(source: Deck, ops: Op[]): { deck: Deck; changed: number } {
  const deck = structuredClone(source);
  let changed = 0;
  // Slide numbers in the operations refer to the slides as they were sent.
  const original = [...deck.slides];
  const slideAt = (n: unknown) => (typeof n === "number" ? original[n - 1] : undefined);
  for (const o of ops) {
    const slide = slideAt(o.slide);
    const el = slide?.els.find((e) => e.id === o.id);
    if (o.op === "update" && el) {
      const set = (o.set ?? {}) as Record<string, unknown>;
      Object.assign(el, clean({ x: num(set.x, -200, deck.w), y: num(set.y, -200, deck.h), w: num(set.w, 10, deck.w * 2), h: num(set.h, 2, deck.h * 2) }));
      if (el.type === "text" || el.type === "shape") Object.assign(el, clean({ text: str(set.text), fill: colour(set.fill) }));
      if (el.type !== "image" && set.style) el.style = { ...el.style, ...styleOf(set.style as Record<string, unknown>) };
      unbulleted(el);
      if (el.type === "table" && Array.isArray(set.cells)) el.cells = (set.cells as unknown[][]).map((r) => r.map((c) => String(c ?? "")));
    } else if (o.op === "delete" && slide && el) slide.els = slide.els.filter((e) => e !== el);
    else if (o.op === "add" && slide) slide.els.push(newElement((o.element ?? {}) as Record<string, unknown>, deck));
    else if (o.op === "background" && slide && colour(o.color)) slide.bg = colour(o.color)!;
    else if (o.op === "notes" && slide && str(o.text) !== undefined) slide.notes = str(o.text)!;
    else if (o.op === "addSlide") {
      const after = slideAt(o.after);
      const at = after ? deck.slides.indexOf(after) + 1 : deck.slides.length;
      const els = Array.isArray(o.elements) ? (o.elements as Record<string, unknown>[]).slice(0, 30).map((e) => newElement(e, deck)) : [];
      deck.slides.splice(at, 0, { id: id(), bg: colour(o.bg) ?? deck.theme.bg, notes: str(o.notes) ?? "", els });
      if (after) original.splice(original.indexOf(after) + 1, 0);
    } else if (o.op === "deleteSlide" && slide && deck.slides.length > 1) deck.slides = deck.slides.filter((s) => s !== slide);
    else continue;
    changed++;
  }
  return { deck, changed };
}
