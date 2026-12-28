"use client";

import { applyDeckOps } from "@/lib/ai/edit-deck";
import { parseOps } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { useTx } from "@/i18n/editor-strings";
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
} from "react";
import { FileDropArea } from "@/components/ui/file-drop-area";
import { Select } from "@/components/ui/select";
import {
  FONTS,
  LAYOUTS,
  THEMES,
  applyTheme,
  deckToPptx,
  makeShape,
  makeSlide,
  makeTable,
  makeText,
  pptxToDeck,
  uid,
  type Deck,
  type El,
  type LayoutId,
  type ShapeKind,
  type Slide,
  type TextStyle,
} from "@/lib/workspace/deck";
import { DirtyCtx, EditorFrame, Loading, type EditorProps } from "./frame";
import { ColorBtn, Group, RB, Sep } from "./doc-icons";

type Tab = "home" | "insert" | "design" | "arrange" | "view";
type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/* ── Element renderer (canvas, thumbnails, present mode) ─────────────── */

function textCss(st: TextStyle): CSSProperties {
  return {
    fontFamily: `"${st.font}", sans-serif`,
    fontSize: st.size,
    color: st.color,
    fontWeight: st.bold ? 700 : 400,
    fontStyle: st.italic ? "italic" : "normal",
    textDecoration: st.underline ? "underline" : "none",
    textAlign: st.align,
    lineHeight: 1.2,
  };
}

function ShapeSvg({ el }: { el: Extract<El, { type: "shape" }> }) {
  const { w, h } = el;
  const common = { fill: el.fill ?? "none", stroke: el.stroke ?? "none", strokeWidth: el.strokeW, vectorEffect: "non-scaling-stroke" as const };
  const sw = el.strokeW / 2;
  let node;
  switch (el.shape) {
    case "ellipse":
      node = <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - sw} ry={h / 2 - sw} {...common} />;
      break;
    case "round":
      node = <rect x={sw} y={sw} width={w - el.strokeW} height={h - el.strokeW} rx={Math.min(w, h) * 0.15} {...common} />;
      break;
    case "triangle":
      node = <polygon points={`${w / 2},${sw} ${w - sw},${h - sw} ${sw},${h - sw}`} {...common} />;
      break;
    case "arrow":
      node = <polygon points={`0,${h * 0.28} ${w * 0.62},${h * 0.28} ${w * 0.62},0 ${w},${h / 2} ${w * 0.62},${h} ${w * 0.62},${h * 0.72} 0,${h * 0.72}`} {...common} />;
      break;
    case "star": {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 0.4 : 1;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${w / 2 + (Math.cos(a) * r * w) / 2},${h / 2 + (Math.sin(a) * r * h) / 2}`;
      }).join(" ");
      node = <polygon points={pts} {...common} />;
      break;
    }
    case "line":
      node = <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={el.stroke ?? "#000"} strokeWidth={el.strokeW || 2} strokeLinecap="round" />;
      break;
    default:
      node = <rect x={sw} y={sw} width={w - el.strokeW} height={h - el.strokeW} {...common} />;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {node}
    </svg>
  );
}

function Paras({ text, st }: { text: string; st: TextStyle }) {
  return (
    <>
      {text.split("\n").map((l, i) => (
        <div key={i} style={{ display: "flex", minHeight: st.size * 1.2 }}>
          {st.bullets && <span style={{ width: st.size * 0.9, flexShrink: 0 }}>•</span>}
          <span style={{ flex: 1, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{l}</span>
        </div>
      ))}
    </>
  );
}

function Box({ el, children, style }: { el: El; children: React.ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        left: el.x,
        top: el.y,
        width: el.w,
        height: el.h,
        transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function ElView({ el, editing, onText, onCell }: { el: El; editing?: boolean; onText?: (v: string) => void; onCell?: (r: number, c: number, v: string) => void }) {
  if (el.type === "image")
    return (
      <Box el={el}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={el.src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }} />
      </Box>
    );
  if (el.type === "table")
    return (
      <Box el={el}>
        <table style={{ width: "100%", height: "100%", borderCollapse: "collapse", tableLayout: "fixed", ...textCss(el.style) }}>
          <tbody>
            {el.cells.map((row, r) => (
              <tr key={r}>
                {row.map((c, ci) => {
                  const head = el.header && r === 0;
                  return (
                    <td
                      key={ci}
                      contentEditable={editing}
                      suppressContentEditableWarning
                      onBlur={(e) => editing && onCell?.(r, ci, e.currentTarget.innerText.replace(/\n+$/, ""))}
                      style={{
                        border: `1px solid ${el.border}`,
                        padding: "2px 8px",
                        verticalAlign: "middle",
                        background: head ? el.headerFill : undefined,
                        color: head ? "#fff" : undefined,
                        fontWeight: head ? 700 : undefined,
                        outline: "none",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {c}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    );
  const st = el.style;
  const wrap: CSSProperties = {
    ...textCss(st),
    display: "flex",
    flexDirection: "column",
    justifyContent: st.valign === "middle" ? "center" : st.valign === "bottom" ? "flex-end" : "flex-start",
    padding: 4,
    overflow: "hidden",
    boxSizing: "border-box",
  };
  if (el.type === "shape")
    return (
      <Box el={el}>
        <ShapeSvg el={el} />
        {(el.text || editing) && (
          <div style={{ ...wrap, position: "absolute", inset: 0 }}>
            {editing ? <Editable text={el.text} onCommit={onText} /> : <Paras text={el.text} st={st} />}
          </div>
        )}
      </Box>
    );
  return (
    <Box el={el} style={{ background: el.fill ?? undefined, border: el.stroke ? `1px solid ${el.stroke}` : undefined, ...wrap }}>
      {editing ? <Editable text={el.text} onCommit={onText} /> : <Paras text={el.text} st={st} />}
    </Box>
  );
}

function Editable({ text, onCommit }: { text: string; onCommit?: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const n = ref.current;
    if (!n) return;
    n.focus();
    const r = document.createRange();
    r.selectNodeContents(n);
    const s = getSelection();
    s?.removeAllRanges();
    s?.addRange(r);
  }, []);
  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onCommit?.(e.currentTarget.innerText.replace(/\n+$/, ""))}
      onPointerDown={(e) => e.stopPropagation()}
      style={{ outline: "none", whiteSpace: "pre-wrap", minHeight: "1em", cursor: "text" }}
    >
      {text}
    </div>
  );
}

function SlideView({ slide, deck, scale, children }: { slide: Slide; deck: Deck; scale: number; children?: React.ReactNode }) {
  return (
    <div style={{ width: deck.w * scale, height: deck.h * scale, position: "relative", overflow: "hidden", background: slide.bg, flexShrink: 0 }}>
      <div style={{ width: deck.w, height: deck.h, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", left: 0, top: 0 }}>
        {slide.els.map((e) => (
          <ElView key={e.id} el={e} />
        ))}
        {children}
      </div>
    </div>
  );
}

/* ── Present mode ───────────────────────────────────────────────────── */

function Present({ deck, start, onExit }: { deck: Deck; start: number; onExit: () => void }) {
  const tx = useTx();
  const [i, setI] = useState(start);
  const [size, setSize] = useState({ w: 1280, h: 720 });
  useEffect(() => {
    const fit = () => setSize({ w: innerWidth, h: innerHeight });
    fit();
    addEventListener("resize", fit);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onExit();
      else if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) setI((n) => Math.min(deck.slides.length - 1, n + 1));
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) setI((n) => Math.max(0, n - 1));
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("resize", fit);
      removeEventListener("keydown", key);
    };
  }, [deck.slides.length, onExit]);
  const scale = Math.min(size.w / deck.w, size.h / deck.h);
  return (
    <div
      className="fixed inset-0 z-[200] grid cursor-pointer place-items-center bg-black"
      role="dialog"
      aria-label={tx("Slide show")}
      onClick={() => setI((n) => Math.min(deck.slides.length - 1, n + 1))}
    >
      <SlideView slide={deck.slides[i]!} deck={deck} scale={scale} />
      <div className="absolute bottom-3 end-4 flex items-center gap-3 text-xs text-white/70" onClick={(e) => e.stopPropagation()}>
        <span>
          {i + 1} / {deck.slides.length}
        </span>
        <button type="button" onClick={onExit} className="rounded-lg bg-white/15 px-3 py-1.5 hover:bg-white/25">
          {tx("Exit (Esc)")}
        </button>
      </div>
    </div>
  );
}

/* ── Editor ─────────────────────────────────────────────────────────── */

export default function SlidesEditor({ name, blob, onDone, onClose }: EditorProps) {
  const tx = useTx();
  const markDirty = useContext(DirtyCtx);
  const [deck, setDeckRaw] = useState<Deck | null>(null);
  const past = useRef<Deck[]>([]);
  const future = useRef<Deck[]>([]);
  const [cur, setCur] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [zoom, setZoom] = useState(100);
  const [present, setPresent] = useState(false);
  const [notes, setNotes] = useState(true);
  const [snap, setSnap] = useState(true);
  const [guides, setGuides] = useState<{ x?: number; y?: number }>({});
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 800, h: 450 });
  const clip = useRef<El[]>([]);
  const [hist, setHist] = useState({ undo: false, redo: false });
  const syncHist = () => setHist({ undo: past.current.length > 0, redo: future.current.length > 0 });
  const deckRef = useRef<Deck | null>(null);
  useEffect(() => {
    deckRef.current = deck;
  });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await pptxToDeck(await blob.arrayBuffer());
        if (alive) setDeckRaw(d);
      } catch (e) {
        if (alive) setErr(e instanceof Error ? e.message : "Couldn't open this presentation.");
      }
    })();
    return () => {
      alive = false;
    };
  }, [blob]);

  // The stage appears once the file has loaded; editing the deck must not re-attach the observer.
  const loaded = deck !== null;
  useLayoutEffect(() => {
    const n = stageRef.current;
    if (!n || !loaded) return;
    const ro = new ResizeObserver(() => setBox({ w: n.clientWidth - 32, h: n.clientHeight - 32 }));
    ro.observe(n);
    setBox({ w: n.clientWidth - 32, h: n.clientHeight - 32 });
    return () => ro.disconnect();
  }, [loaded]);

  /** Applies a change and records it for undo. */
  const commit = useCallback(
    (fn: (d: Deck) => Deck, record = true) => {
      const d = deckRef.current;
      if (!d) return;
      const next = fn(clone(d));
      if (record) {
        past.current.push(d);
        if (past.current.length > 100) past.current.shift();
        future.current = [];
      }
      setDeckRaw(next);
      setHist({ undo: past.current.length > 0, redo: future.current.length > 0 });
      markDirty();
    },
    [markDirty],
  );
  const undo = () => {
    const p = past.current.pop();
    if (!p || !deckRef.current) return;
    future.current.push(deckRef.current);
    setDeckRaw(p);
    setCur((c) => Math.min(c, p.slides.length - 1));
    setSel([]);
    setEditing(null);
    syncHist();
    markDirty();
  };
  const redo = () => {
    const n = future.current.pop();
    if (!n || !deckRef.current) return;
    past.current.push(deckRef.current);
    setDeckRaw(n);
    setSel([]);
    syncHist();
    markDirty();
  };

  const save = async () => {
    if (!deck) throw new Error(tx("Editor isn't ready."));
    onDone(await deckToPptx(deck));
  };

  if (err)
    return (
      <EditorFrame title={name} onSave={save} onClose={onClose} canSave={false}>
        <p className="py-10 text-center text-sm text-muted">{err}</p>
      </EditorFrame>
    );
  if (!deck)
    return (
      <EditorFrame title={name} onSave={save} onClose={onClose} canSave={false}>
        <Loading />
      </EditorFrame>
    );

  const slide = deck.slides[Math.min(cur, deck.slides.length - 1)]!;
  const scale = Math.max(0.1, Math.min(box.w / deck.w, box.h / deck.h) * (zoom / 100));
  const selEls = slide.els.filter((e) => sel.includes(e.id));
  const one = selEls.length === 1 ? selEls[0]! : null;
  const styled = selEls.filter((e): e is Extract<El, { style: TextStyle }> => "style" in e);
  const st = styled[0]?.style;

  const patch = (ids: string[], p: Record<string, unknown>) =>
    commit((d) => {
      const s = d.slides[cur]!;
      s.els = s.els.map((e) => (ids.includes(e.id) ? ({ ...e, ...p } as El) : e));
      return d;
    });
  const patchStyle = (p: Partial<TextStyle>) =>
    commit((d) => {
      const s = d.slides[cur]!;
      s.els = s.els.map((e) => (sel.includes(e.id) && "style" in e ? ({ ...e, style: { ...e.style, ...p } } as El) : e));
      return d;
    });
  const addEl = (e: El) => {
    commit((d) => {
      d.slides[cur]!.els.push(e);
      return d;
    });
    setSel([e.id]);
  };
  const del = () => {
    if (!sel.length) return;
    commit((d) => {
      const s = d.slides[cur]!;
      s.els = s.els.filter((e) => !sel.includes(e.id));
      return d;
    });
    setSel([]);
  };
  const dup = () => {
    if (!selEls.length) return;
    const copies = selEls.map((e) => ({ ...clone(e), id: uid(), x: e.x + 20, y: e.y + 20 }));
    commit((d) => {
      d.slides[cur]!.els.push(...copies);
      return d;
    });
    setSel(copies.map((c) => c.id));
  };
  const order = (mode: "front" | "back" | "up" | "down") =>
    commit((d) => {
      const els = d.slides[cur]!.els;
      const picked = els.filter((e) => sel.includes(e.id));
      const rest = els.filter((e) => !sel.includes(e.id));
      if (mode === "front") d.slides[cur]!.els = [...rest, ...picked];
      else if (mode === "back") d.slides[cur]!.els = [...picked, ...rest];
      else {
        const arr = [...els];
        const idx = arr.findIndex((e) => sel.includes(e.id));
        const to = mode === "up" ? Math.min(arr.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (idx >= 0 && one) {
          const [m] = arr.splice(idx, 1);
          arr.splice(to, 0, m!);
          d.slides[cur]!.els = arr;
        }
      }
      return d;
    });
  const alignTo = (how: "l" | "c" | "r" | "t" | "m" | "b") =>
    commit((d) => {
      const s = d.slides[cur]!;
      s.els = s.els.map((e) => {
        if (!sel.includes(e.id)) return e;
        if (how === "l") return { ...e, x: 0 };
        if (how === "c") return { ...e, x: (d.w - e.w) / 2 };
        if (how === "r") return { ...e, x: d.w - e.w };
        if (how === "t") return { ...e, y: 0 };
        if (how === "m") return { ...e, y: (d.h - e.h) / 2 };
        return { ...e, y: d.h - e.h };
      });
      return d;
    });

  const addSlide = (layout: LayoutId) => {
    commit((d) => {
      d.slides.splice(cur + 1, 0, makeSlide(d.theme, layout, d.h));
      return d;
    });
    setCur(cur + 1);
    setSel([]);
  };
  const dupSlide = () => {
    commit((d) => {
      const c = clone(d.slides[cur]!);
      c.id = uid();
      c.els.forEach((e) => (e.id = uid()));
      d.slides.splice(cur + 1, 0, c);
      return d;
    });
    setCur(cur + 1);
  };
  const delSlide = () => {
    if (deck.slides.length < 2) return;
    commit((d) => {
      d.slides.splice(cur, 1);
      return d;
    });
    setCur(Math.max(0, cur - 1));
    setSel([]);
  };
  const moveSlide = (from: number, to: number) => {
    if (from === to || to < 0 || to >= deck.slides.length) return;
    commit((d) => {
      const [m] = d.slides.splice(from, 1);
      d.slides.splice(to, 0, m!);
      return d;
    });
    setCur(to);
  };

  const addImage = async (f: File) => {
    const src = await new Promise<string>((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(r.error);
      r.readAsDataURL(f);
    });
    const dim = await new Promise<{ w: number; h: number }>((res) => {
      const im = new window.Image();
      im.onload = () => res({ w: im.naturalWidth || 400, h: im.naturalHeight || 300 });
      im.onerror = () => res({ w: 400, h: 300 });
      im.src = src;
    });
    const k = Math.min((deck.w * 0.6) / dim.w, (deck.h * 0.7) / dim.h, 1.5);
    const w = dim.w * k;
    const h = dim.h * k;
    addEl({ id: uid(), type: "image", x: (deck.w - w) / 2, y: (deck.h - h) / 2, w, h, rot: 0, src });
  };

  /* pointer interaction */
  const startDrag = (e: RPointerEvent, id: string) => {
    if (editing === id) return;
    e.stopPropagation();
    let ids = sel;
    if (e.shiftKey) {
      ids = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
      setSel(ids);
      return;
    }
    if (!sel.includes(id)) {
      ids = [id];
      setSel(ids);
    }
    setEditing(null);
    const els = slide.els.filter((x) => ids.includes(x.id));
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = new Map(els.map((x) => [x.id, { x: x.x, y: x.y }]));
    const bx0 = Math.min(...els.map((x) => x.x));
    const by0 = Math.min(...els.map((x) => x.y));
    const bx1 = Math.max(...els.map((x) => x.x + x.w));
    const by1 = Math.max(...els.map((x) => x.y + x.h));
    const others = slide.els.filter((x) => !ids.includes(x.id));
    const xs = [0, deck.w / 2, deck.w, ...others.flatMap((o) => [o.x, o.x + o.w / 2, o.x + o.w])];
    const ys = [0, deck.h / 2, deck.h, ...others.flatMap((o) => [o.y, o.y + o.h / 2, o.y + o.h])];
    let recorded = false;
    const move = (ev: PointerEvent) => {
      let dx = (ev.clientX - startX) / scale;
      let dy = (ev.clientY - startY) / scale;
      if (!recorded && Math.abs(dx) + Math.abs(dy) < 3 / scale) return;
      const g: { x?: number; y?: number } = {};
      if (snap && !ev.altKey) {
        const T = 6 / scale;
        const trySnap = (pts: number[], targets: number[]) => {
          let best: { d: number; t: number } | null = null;
          for (const p of pts) for (const t of targets) if (Math.abs(t - p) < T && (!best || Math.abs(t - p) < Math.abs(best.d))) best = { d: t - p, t };
          return best;
        };
        const sx = trySnap([bx0 + dx, (bx0 + bx1) / 2 + dx, bx1 + dx], xs);
        const sy = trySnap([by0 + dy, (by0 + by1) / 2 + dy, by1 + dy], ys);
        if (sx) {
          dx += sx.d;
          g.x = sx.t;
        }
        if (sy) {
          dy += sy.d;
          g.y = sy.t;
        }
      }
      setGuides(g);
      const first = !recorded;
      recorded = true;
      commit((d) => {
        const s = d.slides[cur]!;
        s.els = s.els.map((x) => (orig.has(x.id) ? { ...x, x: Math.round(orig.get(x.id)!.x + dx), y: Math.round(orig.get(x.id)!.y + dy) } : x));
        return d;
      }, first);
    };
    const up = () => {
      setGuides({});
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  };

  const startResize = (e: RPointerEvent, el: El, h: Handle) => {
    e.stopPropagation();
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const o = { x: el.x, y: el.y, w: el.w, h: el.h };
    const ratio = o.w / o.h;
    let recorded = false;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / scale;
      const dy = (ev.clientY - sy) / scale;
      let { x, y, w, h: hh } = o;
      if (h.includes("e")) w = o.w + dx;
      if (h.includes("s")) hh = o.h + dy;
      if (h.includes("w")) {
        w = o.w - dx;
        x = o.x + dx;
      }
      if (h.includes("n")) {
        hh = o.h - dy;
        y = o.y + dy;
      }
      if ((el.type === "image" || ev.shiftKey) && h.length === 2) {
        hh = w / ratio;
        if (h.includes("n")) y = o.y + o.h - hh;
      }
      if (w < 12 || hh < 12) return;
      const first = !recorded;
      recorded = true;
      commit((d) => {
        const s = d.slides[cur]!;
        s.els = s.els.map((q) => (q.id === el.id ? { ...q, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) } : q));
        return d;
      }, first);
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (editing) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if (mod && e.key.toLowerCase() === "y") {
      e.preventDefault();
      redo();
    } else if (mod && e.key.toLowerCase() === "d") {
      e.preventDefault();
      dup();
    } else if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault();
      setSel(slide.els.map((x) => x.id));
    } else if (mod && (e.key.toLowerCase() === "c" || e.key.toLowerCase() === "x")) {
      clip.current = clone(selEls);
      if (e.key.toLowerCase() === "x") del();
    } else if (mod && e.key.toLowerCase() === "v" && clip.current.length) {
      e.preventDefault(); // copied slide elements win over whatever is on the system clipboard
      const copies = clip.current.map((x) => ({ ...clone(x), id: uid(), x: x.x + 20, y: x.y + 20 }));
      commit((d) => {
        d.slides[cur]!.els.push(...copies);
        return d;
      });
      setSel(copies.map((c) => c.id));
    } else if ((e.key === "Delete" || e.key === "Backspace") && sel.length) {
      e.preventDefault();
      del();
    } else if (e.key === "Escape") setSel([]);
    else if (e.key === "Enter" && one && one.type !== "image") {
      e.preventDefault();
      setEditing(one.id);
    } else if (e.key.startsWith("Arrow") && sel.length) {
      e.preventDefault();
      const n = e.shiftKey ? 10 : 1;
      const dx = e.key === "ArrowLeft" ? -n : e.key === "ArrowRight" ? n : 0;
      const dy = e.key === "ArrowUp" ? -n : e.key === "ArrowDown" ? n : 0;
      commit((d) => {
        const s = d.slides[cur]!;
        s.els = s.els.map((x) => (sel.includes(x.id) ? { ...x, x: x.x + dx, y: x.y + dy } : x));
        return d;
      });
    } else if (e.key === "PageDown") setCur((c) => Math.min(deck.slides.length - 1, c + 1));
    else if (e.key === "PageUp") setCur((c) => Math.max(0, c - 1));
  };

  const tableEl = one?.type === "table" ? one : null;
  const tabs: [Tab, string][] = [
    ["home", "Home"],
    ["insert", "Insert"],
    ["design", "Design"],
    ["arrange", "Arrange"],
    ["view", "View"],
  ];
  const num = (v: number) => String(Math.round(v));
  const numField = (label: string, v: number | undefined, key: "x" | "y" | "w" | "h" | "rot") => (
    <label className="flex items-center gap-1 text-[11px] text-subtle">
      {label}
      <input
        type="number"
        value={v === undefined ? "" : num(v)}
        disabled={!one}
        onChange={(e) => one && patch([one.id], { [key]: Number(e.target.value) })}
        className="h-8 w-16 rounded-lg bg-[var(--line)] px-1.5 text-xs text-fg outline-none disabled:opacity-40"
      />
    </label>
  );

  const ai: AiAdapter = {
    kind: "slides",
    read: () =>
      JSON.stringify({
        current: cur + 1,
        theme: deck.theme,
        slides: deck.slides.map((s, i) => ({ slide: i + 1, bg: s.bg, notes: s.notes, elements: s.els.map((e) => (e.type === "image" ? { id: e.id, type: e.type, x: e.x, y: e.y, w: e.w, h: e.h } : e)) })),
      }),
    apply: (answer) => {
      const { ops, note } = parseOps(answer);
      const before = deckRef.current!;
      const result = applyDeckOps(before, ops);
      if (!result.changed) {
        if (ops.length) throw new Error(tx("The AI didn't return a change. Try saying it differently."));
        return { note };
      }
      commit(() => result.deck);
      setSel([]);
      setEditing(null);
      setCur((c) => Math.min(c, result.deck.slides.length - 1));
      return { note, undo: () => commit(() => before) };
    },
  };

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} ai={ai}>
      <div className="overflow-hidden rounded-2xl border border-[var(--line)]">
        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] px-2 pt-1.5">
          {tabs.map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-t-lg px-3 py-1.5 text-xs font-semibold ${tab === k ? "bg-[var(--line)] text-fg" : "text-muted hover:text-fg"}`}>
              {tx(l)}
            </button>
          ))}
          <span className="ms-auto flex items-center gap-1 pe-1">
            <RB label="Undo (Ctrl+Z)" icon="undo" disabled={!hist.undo} onClick={undo} />
            <RB label="Redo (Ctrl+Y)" icon="redo" disabled={!hist.redo} onClick={redo} />
            <RB label="Present from this slide" icon="play" text="Present" wide onClick={() => setPresent(true)} />
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-y-2 bg-[var(--line)]/40 px-1.5 py-2">
          {tab === "home" && (
            <>
              <Group title="Slides">
                <div className="w-44">
                  <Select value="+" onChange={(e) => e.target.value !== "+" && addSlide(e.target.value as LayoutId)}>
                    <option value="+">{tx("＋ New slide…")}</option>
                    {LAYOUTS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {tx(l.label)}
                      </option>
                    ))}
                  </Select>
                </div>
                <RB label="Duplicate slide" icon="copy" onClick={dupSlide} />
                <RB label="Delete slide" icon="trash" disabled={deck.slides.length < 2} onClick={delSlide} />
              </Group>
              <Sep />
              <Group title="Font">
                <div className="w-36">
                  <Select value={st?.font ?? deck.theme.font} onChange={(e) => patchStyle({ font: e.target.value })}>
                    {FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </Select>
                </div>
                <input
                  type="number"
                  min={6}
                  max={200}
                  aria-label={tx("Font size")}
                  value={st?.size ?? ""}
                  disabled={!st}
                  onChange={(e) => patchStyle({ size: Math.max(6, Number(e.target.value) || 6) })}
                  className="h-8 w-14 rounded-lg bg-[var(--line)] px-1.5 text-xs outline-none disabled:opacity-40"
                />
                <RB label="Bold" icon="bold" active={!!st?.bold} disabled={!st} onClick={() => patchStyle({ bold: !st?.bold })} />
                <RB label="Italic" icon="italic" active={!!st?.italic} disabled={!st} onClick={() => patchStyle({ italic: !st?.italic })} />
                <RB label="Underline" icon="underline" active={!!st?.underline} disabled={!st} onClick={() => patchStyle({ underline: !st?.underline })} />
                <ColorBtn label="Text colour" icon="text" value={st?.color ?? "#111111"} onChange={(v) => patchStyle({ color: v })} />
              </Group>
              <Sep />
              <Group title="Paragraph">
                <RB label="Bullets" icon="ul" active={!!st?.bullets} disabled={!st} onClick={() => patchStyle({ bullets: !st?.bullets })} />
                <RB label="Align left" icon="alignLeft" active={st?.align === "left"} disabled={!st} onClick={() => patchStyle({ align: "left" })} />
                <RB label="Align centre" icon="alignCenter" active={st?.align === "center"} disabled={!st} onClick={() => patchStyle({ align: "center" })} />
                <RB label="Align right" icon="alignRight" active={st?.align === "right"} disabled={!st} onClick={() => patchStyle({ align: "right" })} />
                <RB label="Top" text="Top" wide active={st?.valign === "top"} disabled={!st} onClick={() => patchStyle({ valign: "top" })} />
                <RB label="Middle" text="Mid" wide active={st?.valign === "middle"} disabled={!st} onClick={() => patchStyle({ valign: "middle" })} />
                <RB label="Bottom" text="Bot" wide active={st?.valign === "bottom"} disabled={!st} onClick={() => patchStyle({ valign: "bottom" })} />
              </Group>
              <Sep />
              <Group title="Fill & line">
                <ColorBtn
                  label="Fill colour"
                  icon="palette"
                  value={(one && "fill" in one && one.fill) || "#ffffff"}
                  onChange={(v) => one && patch(selEls.filter((e) => e.type === "shape" || e.type === "text").map((e) => e.id), { fill: v })}
                />
                <RB label="No fill" icon="eraser" text="No fill" wide disabled={!one || !("fill" in one)} onClick={() => patch(sel, { fill: null })} />
                <ColorBtn
                  label="Outline colour"
                  icon="square"
                  value={(one && "stroke" in one && one.stroke) || "#000000"}
                  onChange={(v) => one && patch(selEls.filter((e) => e.type === "shape" || e.type === "text").map((e) => e.id), { stroke: v, strokeW: one.type === "shape" && !one.strokeW ? 2 : undefined })}
                />
              </Group>
            </>
          )}

          {tab === "insert" && (
            <>
              <Group title="Text">
                <RB label="Text box" icon="text" text="Text box" wide onClick={() => addEl(makeText(deck.theme, deck.w / 2 - 200, deck.h / 2 - 30, 400, 60, "Text", { size: 28 }))} />
              </Group>
              <Sep />
              <Group title="Shapes">
                {(
                  [
                    ["rect", "square", "Rectangle"],
                    ["round", "box", "Rounded rectangle"],
                    ["ellipse", "circle", "Ellipse"],
                    ["triangle", "triangle", "Triangle"],
                    ["arrow", "arrow", "Arrow"],
                    ["star", "star", "Star"],
                    ["line", "line", "Line"],
                  ] as [ShapeKind, string, string][]
                ).map(([k, ic, l]) => (
                  <RB key={k} label={l} icon={ic} onClick={() => addEl(makeShape(deck.theme, k, deck.w / 2 - 100, deck.h / 2 - 70, k === "line" ? 240 : 200, k === "line" ? 20 : 140))} />
                ))}
              </Group>
              <Sep />
              <Group title="Media & data">
                <RB label="Picture" icon="image" text="Picture" wide onClick={() => fileRef.current?.click()} />
                <RB label="Table" icon="table" text="Table" wide onClick={() => addEl(makeTable(deck.theme, 4, 3, deck.w * 0.1, deck.h * 0.3, deck.w * 0.8))} />
              </Group>
            </>
          )}

          {tab === "design" && (
            <>
              <Group title="Themes">
                {THEMES.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    title={t.name}
                    aria-label={`Theme ${t.name}`}
                    onClick={() => commit((d) => applyTheme(d, t))}
                    className={`flex h-9 w-14 flex-col justify-end overflow-hidden rounded-lg border ${deck.theme.name === t.name ? "border-[var(--accent,#6366f1)] ring-2 ring-[var(--accent,#6366f1)]/50" : "border-[var(--line)]"}`}
                    style={{ background: t.bg }}
                  >
                    <span className="block px-1 text-[9px] font-bold leading-3" style={{ color: t.fg, fontFamily: t.font }}>
                      Aa
                    </span>
                    <span className="flex h-1.5">
                      <i className="flex-1" style={{ background: t.accent }} />
                      <i className="flex-1" style={{ background: t.accent2 }} />
                    </span>
                  </button>
                ))}
              </Group>
              <Sep />
              <Group title="Background">
                <ColorBtn label="Slide background" icon="palette" value={slide.bg} onChange={(v) => commit((d) => ((d.slides[cur]!.bg = v), d))} />
                <RB label="Apply to all slides" text="Apply to all" wide onClick={() => commit((d) => (d.slides.forEach((s) => (s.bg = slide.bg)), d))} />
              </Group>
              <Sep />
              <Group title="Slide size">
                <RB label="Widescreen 16:9" text="16:9" wide active={deck.h === 540} onClick={() => commit((d) => ((d.h = 540), d))} />
                <RB label="Standard 4:3" text="4:3" wide active={deck.h === 720} onClick={() => commit((d) => ((d.h = 720), d))} />
              </Group>
            </>
          )}

          {tab === "arrange" && (
            <>
              <Group title="Order">
                <RB label="Bring to front" icon="front" text="Front" wide disabled={!sel.length} onClick={() => order("front")} />
                <RB label="Send to back" icon="back" text="Back" wide disabled={!sel.length} onClick={() => order("back")} />
                <RB label="Forward" icon="chevR" disabled={!one} onClick={() => order("up")} />
                <RB label="Backward" icon="chevL" disabled={!one} onClick={() => order("down")} />
              </Group>
              <Sep />
              <Group title="Align to slide">
                <RB label="Left" icon="alignLeft" disabled={!sel.length} onClick={() => alignTo("l")} />
                <RB label="Centre" icon="alignCenter" disabled={!sel.length} onClick={() => alignTo("c")} />
                <RB label="Right" icon="alignRight" disabled={!sel.length} onClick={() => alignTo("r")} />
                <RB label="Top" text="Top" wide disabled={!sel.length} onClick={() => alignTo("t")} />
                <RB label="Middle" text="Mid" wide disabled={!sel.length} onClick={() => alignTo("m")} />
                <RB label="Bottom" text="Bot" wide disabled={!sel.length} onClick={() => alignTo("b")} />
              </Group>
              <Sep />
              <Group title="Position & size (px)">
                {numField("X", one?.x, "x")}
                {numField("Y", one?.y, "y")}
                {numField("W", one?.w, "w")}
                {numField("H", one?.h, "h")}
                {numField("°", one?.rot, "rot")}
              </Group>
              <Sep />
              <Group title="Object">
                <RB label="Duplicate (Ctrl+D)" icon="copy" disabled={!sel.length} onClick={dup} />
                <RB label="Delete" icon="trash" disabled={!sel.length} onClick={del} />
              </Group>
              {tableEl && (
                <>
                  <Sep />
                  <Group title="Table">
                    <RB label="Add row" icon="plus" text="Row" wide onClick={() => patch([tableEl.id], { cells: [...tableEl.cells, Array(tableEl.cells[0]?.length ?? 1).fill("")], h: tableEl.h + 48 })} />
                    <RB label="Add column" icon="plus" text="Col" wide onClick={() => patch([tableEl.id], { cells: tableEl.cells.map((r) => [...r, ""]) })} />
                    <RB label="Remove row" icon="minus" text="Row" wide disabled={tableEl.cells.length < 2} onClick={() => patch([tableEl.id], { cells: tableEl.cells.slice(0, -1), h: Math.max(48, tableEl.h - 48) })} />
                    <RB label="Remove column" icon="minus" text="Col" wide disabled={(tableEl.cells[0]?.length ?? 0) < 2} onClick={() => patch([tableEl.id], { cells: tableEl.cells.map((r) => r.slice(0, -1)) })} />
                    <RB label="Header row" icon="table" text="Header" wide active={tableEl.header} onClick={() => patch([tableEl.id], { header: !tableEl.header })} />
                  </Group>
                </>
              )}
            </>
          )}

          {tab === "view" && (
            <>
              <Group title="Zoom">
                <RB label="Zoom out" icon="zoomOut" onClick={() => setZoom((z) => Math.max(40, z - 10))} />
                <span className="w-10 text-center text-xs tabular-nums">{zoom}%</span>
                <RB label="Zoom in" icon="zoomIn" onClick={() => setZoom((z) => Math.min(200, z + 10))} />
                <RB label="Fit" text="Fit" wide onClick={() => setZoom(100)} />
              </Group>
              <Sep />
              <Group title="Show">
                <RB label="Speaker notes" icon="note" text="Notes" wide active={notes} onClick={() => setNotes((v) => !v)} />
                <RB label="Snap & guides" icon="grid" text="Snap" wide active={snap} onClick={() => setSnap((v) => !v)} />
              </Group>
              <Sep />
              <Group title="Slide show">
                <RB label="Present from start" icon="play" text="From start" wide onClick={() => (setCur(0), setPresent(true))} />
                <RB label="Present from current slide" icon="play" text="From current" wide onClick={() => setPresent(true)} />
              </Group>
            </>
          )}
        </div>
      </div>

      <FileDropArea onFiles={(files) => files.filter((f) => /^image\/(png|jpeg|gif|webp)$/.test(f.type)).slice(0, 1).forEach((f) => void addImage(f))}>
      <div className="mt-3 flex gap-3" onKeyDown={onKey}>
        <div className="hidden max-h-[66vh] w-44 shrink-0 space-y-2 overflow-auto rounded-2xl border border-[var(--line)] p-2 sm:block" aria-label={tx("Slides")}>
          {deck.slides.map((s, i) => (
            <div
              key={s.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                moveSlide(Number(e.dataTransfer.getData("text/plain")), i);
              }}
              className="flex items-start gap-1.5"
            >
              <span className="w-4 pt-1 text-end text-[10px] text-subtle">{i + 1}</span>
              <button
                type="button"
                onClick={() => (setCur(i), setSel([]), setEditing(null))}
                aria-label={`Slide ${i + 1}`}
                className={`overflow-hidden rounded-md ${i === cur ? "ring-2 ring-[var(--accent,#6366f1)]" : "ring-1 ring-[var(--line)]"}`}
              >
                <SlideView slide={s} deck={deck} scale={136 / deck.w} />
              </button>
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div
            ref={stageRef}
            tabIndex={0}
            onPointerDown={() => (setSel([]), setEditing(null))}
            className="grid h-[52vh] place-items-center overflow-auto rounded-2xl bg-[#6b7280]/30 p-4 outline-none"
          >
            <div style={{ width: deck.w * scale, height: deck.h * scale, position: "relative", boxShadow: "0 8px 40px rgba(0,0,0,.4)", background: slide.bg, flexShrink: 0 }}>
              <div style={{ width: deck.w, height: deck.h, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
                {slide.els.map((e) => (
                  <ElView
                    key={e.id}
                    el={e}
                    editing={editing === e.id}
                    onText={(v) => {
                      setEditing(null);
                      if (e.type !== "table" && e.type !== "image" && e.text !== v) patch([e.id], { text: v });
                    }}
                    onCell={(r, c, v) => e.type === "table" && e.cells[r]?.[c] !== v && patch([e.id], { cells: e.cells.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? v : x)) : row)) })}
                  />
                ))}
                {guides.x !== undefined && <div style={{ position: "absolute", left: guides.x, top: 0, bottom: 0, width: 1 / scale, background: "#ec4899" }} />}
                {guides.y !== undefined && <div style={{ position: "absolute", top: guides.y, left: 0, right: 0, height: 1 / scale, background: "#ec4899" }} />}
              </div>
              {/* interaction layer in screen space */}
              <div style={{ position: "absolute", inset: 0 }}>
                {slide.els.map((e) => {
                  const on = sel.includes(e.id);
                  return (
                    <div
                      key={e.id}
                      onPointerDown={(ev) => startDrag(ev, e.id)}
                      onDoubleClick={() => e.type !== "image" && (setSel([e.id]), setEditing(e.id))}
                      style={{
                        position: "absolute",
                        left: e.x * scale,
                        top: e.y * scale,
                        width: e.w * scale,
                        height: e.h * scale,
                        transform: e.rot ? `rotate(${e.rot}deg)` : undefined,
                        outline: on ? "2px solid #6366f1" : undefined,
                        cursor: editing === e.id ? "text" : "move",
                        pointerEvents: editing === e.id ? "none" : "auto",
                      }}
                    >
                      {on && sel.length === 1 && editing !== e.id &&
                        HANDLES.map((h) => (
                          <span
                            key={h}
                            onPointerDown={(ev) => startResize(ev, e, h)}
                            style={{
                              position: "absolute",
                              width: 10,
                              height: 10,
                              background: "#fff",
                              border: "2px solid #6366f1",
                              borderRadius: 3,
                              left: h.includes("w") ? -6 : h.includes("e") ? "calc(100% - 4px)" : "calc(50% - 5px)",
                              top: h.includes("n") ? -6 : h.includes("s") ? "calc(100% - 4px)" : "calc(50% - 5px)",
                              cursor: `${h}-resize`,
                            }}
                          />
                        ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {notes && (
            <textarea
              value={slide.notes}
              onChange={(e) => commit((d) => ((d.slides[cur]!.notes = e.target.value), d), false)}
              placeholder={tx("Speaker notes")}
              aria-label={tx("Speaker notes")}
              rows={2}
              className="mt-2 w-full resize-y rounded-xl bg-[var(--line)] px-3 py-2 text-sm outline-none"
            />
          )}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 text-xs text-subtle">
            <span>
              {tx("Slide {a} of {b}", { a: cur + 1, b: deck.slides.length })}
            </span>
            <span>{tx("Double-click or press Enter to edit text · Shift-click to multi-select · Arrows nudge · Alt disables snapping")}</span>
          </p>
        </div>
      </div>

      </FileDropArea>

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void addImage(f);
        }}
      />
      {present && <Present deck={deck} start={cur} onExit={() => setPresent(false)} />}
    </EditorFrame>
  );
}
