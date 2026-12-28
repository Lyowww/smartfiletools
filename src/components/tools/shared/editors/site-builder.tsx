"use client";

import { applyTextAnswer, hideDataUrls } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { useTx } from "@/i18n/editor-strings";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Select } from "@/components/ui/select";
import { BLOCKS, type Block } from "@/lib/workspace/site-templates";
import { DesignPanel } from "./site-design";
import { ArrangeFx, EffectsFx, ModelFx, TransformFx, ensureGlScript } from "./site-fx";
import { HANDLES, NO_CHILDREN, resizeBox, snapTo, track, type Handle } from "./site-drag";
import { TemplateGallery } from "./site-gallery";
import { PublishDialog } from "./site-publish";
import { exportSiteZip, importSiteZip, serializeDoc, stripEditorArtifacts } from "@/lib/workspace/site-export";
import { DirtyCtx, EditorFrame, Loading, type EditorProps } from "./frame";
import { ColorBtn, Ic, RB, Sep } from "./doc-icons";

type LeftTab = "layers" | "insert" | "design" | "code";
const DRAG = "text/sft-block";
type Viewport = "desktop" | "tablet" | "mobile";
// Width the page is laid out at; a canvas narrower than that shows it scaled down, as a real screen would look.
const VIEW_W: Record<Viewport, number> = { desktop: 1200, tablet: 768, mobile: 390 };

const EDITOR_CSS = `[data-sft-hover]{outline:1px dashed #6366f1!important;outline-offset:-1px}
[data-sft-sel]{outline:2px solid #6366f1!important;outline-offset:-2px}
[contenteditable=true]{outline:2px solid #22c55e!important;cursor:text}
a{cursor:default}
[data-sft-drop=before]{box-shadow:0 -4px 0 #22c55e!important}
[data-sft-drop=after]{box-shadow:0 4px 0 #22c55e!important}
[data-sft-drop=inside]{outline:3px dashed #22c55e!important;outline-offset:-3px;background-image:linear-gradient(rgba(34,197,94,.12),rgba(34,197,94,.12))!important}`;

/** A new, still empty file: offer the templates straight away. */
const isStarter = (html: string) => !/<style/i.test(html) && /<body>\s*(<h1>[^<]*<\/h1>)?\s*(<p><\/p>)?\s*<\/body>/i.test(html);
/** Whether the element holds text of its own that can be typed into. */
const holdsText = (el: Element) => !["IMG", "HR", "HTML", "BODY", "INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) && Array.from(el.childNodes).some((n) => n.nodeType === 3 && Boolean(n.textContent?.trim()));

const FONT_OPTS = ["inherit", "Inter", "Arial", "Helvetica", "Georgia", "Times New Roman", "Verdana", "Trebuchet MS", "Courier New", "Comic Sans MS", "Impact", "system-ui"];
const SHADOWS: [string, string][] = [
  ["", "None"],
  ["0 2px 8px rgba(0,0,0,.12)", "Soft"],
  ["0 6px 24px rgba(0,0,0,.18)", "Medium"],
  ["0 16px 48px rgba(0,0,0,.28)", "Strong"],
  ["0 0 0 3px rgba(99,102,241,.5)", "Ring"],
];

const TEXT_TAGS = new Set(["H1", "H2", "H3", "H4", "H5", "H6", "P", "A", "SPAN", "LI", "BUTTON", "LABEL", "BLOCKQUOTE", "TD", "TH", "STRONG", "EM", "B", "I", "SMALL", "FIGCAPTION", "DT", "DD", "SUMMARY", "DIV", "SECTION", "HEADER", "FOOTER", "NAV", "ARTICLE", "MAIN", "UL", "OL"]);

function toHex(c: string): string {
  const m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,/\s]+([\d.]+))?/.exec(c);
  if (!m) return /^#[0-9a-f]{6}$/i.test(c) ? c : "#000000";
  if (m[4] !== undefined && Number(m[4]) === 0) return "#ffffff";
  return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

function pathOf(el: Element, root: Element): number[] {
  const out: number[] = [];
  let cur: Element | null = el;
  while (cur && cur !== root) {
    const p: Element | null = cur.parentElement;
    if (!p) break;
    out.unshift(Array.prototype.indexOf.call(p.children, cur));
    cur = p;
  }
  return out;
}
function byPath(root: Element, path: number[]): Element | null {
  let cur: Element | null = root;
  for (const i of path) cur = cur?.children[i] ?? null;
  return cur;
}


function FieldStyle({ label, prop, ph, el, cs, fv, onChange }: { label: string; prop: string; ph?: string; el: HTMLElement | null; cs: CSSStyleDeclaration | null; fv: number; onChange: (v: string) => void }) {
  const tx = useTx();
  return (
    <label key={`${prop}-${fv}`} className="flex flex-col gap-0.5 text-[11px] text-subtle">
      {tx(label)}
      <input
        key={`${prop}-${fv}`}
        defaultValue={el ? el.style.getPropertyValue(prop) : ""}
        placeholder={ph ?? (cs ? cs.getPropertyValue(prop) : "")}
        disabled={!el}
        onChange={(e) => onChange(e.target.value.trim())}
        className="h-8 min-w-0 rounded-lg bg-[var(--line)] px-2 text-xs text-fg outline-none placeholder:text-subtle/70 disabled:opacity-40"
      />
    </label>
  );
}
function FieldAttr({ label, attr, el, fv, onChange }: { label: string; attr: string; el: HTMLElement | null; fv: number; onChange: (v: string) => void }) {
  const tx = useTx();
  return (
    <label key={`${attr}-${fv}`} className="flex flex-col gap-0.5 text-[11px] text-subtle">
      {tx(label)}
      <input
        key={`${attr}-${fv}`}
        defaultValue={el?.getAttribute(attr) ?? ""}
        disabled={!el}
        onChange={(e) => {
          const v = e.target.value;
          if ((attr === "href" || attr === "src") && /^\s*javascript:/i.test(v)) return;
          onChange(v);
        }}
        className="h-8 min-w-0 rounded-lg bg-[var(--line)] px-2 text-xs text-fg outline-none disabled:opacity-40"
      />
    </label>
  );
}
function Sect({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  const tx = useTx();
  return (
    <details open={open} className="border-b border-[var(--line)] py-2">
      <summary className="cursor-pointer text-xs font-semibold text-muted">{tx(title)}</summary>
      <div className="mt-2 grid grid-cols-2 gap-2">{children}</div>
    </details>
  );
}

export default function SiteBuilder({ name, blob, onDone, onClose }: EditorProps) {
  const tx = useTx();
  const markDirty = useContext(DirtyCtx);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const past = useRef<string[]>([]);
  const future = useRef<string[]>([]);
  const live = useRef("");
  const selRef = useRef<Element | null>(null);
  const pending = useRef<number[] | null>(null);
  const recTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tick, setTick] = useState(0);
  const [fieldVer, setFieldVer] = useState(0);
  const [tab, setTab] = useState<LeftTab>("insert");
  const [view, setView] = useState<Viewport>("desktop");
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [source, setSource] = useState("");
  const [css, setCss] = useState("");
  const [js, setJs] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);
  const [gallery, setGallery] = useState(false);
  const [publishing, setPublishing] = useState(false);
  // Counts page loads so panels re-read a replaced page.
  const [loads, setLoads] = useState(0);
  const [editing, setEditing] = useState(false);
  const [snap, setSnap] = useState(true);
  const [blockQuery, setBlockQuery] = useState("");
  const [badge, setBadge] = useState("");
  const clip = useRef("");
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const linking = useRef(false);
  const typing = useRef<{ el: Element; finish: () => void } | null>(null);
  const ready = srcDoc !== null;
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setRoom({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);
  const pageWidth = view === "desktop" ? Math.max(VIEW_W.desktop, room.w) : VIEW_W[view];
  const scale = room.w ? Math.min(1, room.w / pageWidth) : 1;

  const doc = () => iframe.current?.contentDocument ?? null;
  const bump = () => setTick((n) => n + 1);
  const bumpFields = () => setFieldVer((n) => n + 1);

  useEffect(() => {
    let alive = true;
    blob.text().then((t) => {
      if (!alive) return;
      live.current = t;
      setSrcDoc(t);
      if (isStarter(t)) setGallery(true);
    });
    return () => {
      alive = false;
    };
  }, [blob]);

  const getHtml = useCallback((): string => {
    const d = doc();
    if (!d) return live.current;
    const clone = d.cloneNode(true) as Document;
    stripEditorArtifacts(clone);
    return serializeDoc(clone);
  }, []);

  /** Records the current DOM as an undo step. */
  const record = useCallback(() => {
    const next = getHtml();
    if (next === live.current) return;
    past.current.push(live.current);
    if (past.current.length > 80) past.current.shift();
    future.current = [];
    live.current = next;
    markDirty();
    bump();
  }, [getHtml, markDirty]);
  const recordSoon = () => {
    if (recTimer.current) clearTimeout(recTimer.current);
    recTimer.current = setTimeout(record, 450);
    markDirty();
  };

  const select = useCallback((el: Element | null) => {
    // Choosing something else ends the typing, even if the browser never sent a blur.
    if (typing.current && typing.current.el !== el) typing.current.finish();
    const d = doc();
    d?.querySelectorAll("[data-sft-sel]").forEach((n) => n.removeAttribute("data-sft-sel"));
    selRef.current = el;
    el?.setAttribute("data-sft-sel", "");
    setFieldVer((n) => n + 1);
    bump();
  }, []);

  const reload = (html: string) => {
    const el = selRef.current;
    const d = doc();
    pending.current = el && d?.body ? pathOf(el, d.documentElement) : null;
    live.current = html;
    setSrcDoc(html);
  };
  const undo = () => {
    const p = past.current.pop();
    if (p === undefined) return;
    future.current.push(live.current);
    reload(p);
    markDirty();
  };
  const redo = () => {
    const n = future.current.pop();
    if (n === undefined) return;
    past.current.push(live.current);
    reload(n);
    markDirty();
  };
  const replaceAll = (html: string) => {
    past.current.push(getHtml());
    future.current = [];
    selRef.current = null;
    pending.current = null;
    live.current = html;
    setSrcDoc(html);
    markDirty();
  };

  /** Wires the freshly loaded document. */
  const setup = () => {
    const d = doc();
    if (!d || !d.documentElement) return;
    const st = d.createElement("style");
    st.setAttribute("data-sft-editor", "");
    st.textContent = EDITOR_CSS;
    d.head.appendChild(st);
    let hover: Element | null = null;
    d.addEventListener(
      "click",
      (e) => {
        const t = e.target as Element;
        if (t.closest("[contenteditable=true]")) return;
        e.preventDefault();
        e.stopPropagation();
        // A second click on selected text starts typing, as in design tools.
        if (t === selRef.current && holdsText(t)) return startEdit(t as HTMLElement);
        const details = t.closest("summary")?.parentElement as HTMLDetailsElement | null | undefined;
        if (details && t === selRef.current) details.open = !details.open;
        select(t.tagName === "HTML" ? d.body : t);
      },
      true,
    );
    d.addEventListener("submit", (e) => e.preventDefault(), true);
    d.addEventListener("mouseover", (e) => {
      hover?.removeAttribute("data-sft-hover");
      hover = e.target as Element;
      if (hover !== selRef.current && hover.tagName !== "HTML") hover.setAttribute("data-sft-hover", "");
    });
    d.addEventListener("mouseleave", () => hover?.removeAttribute("data-sft-hover"));
    d.addEventListener("dblclick", (e) => {
      const t = e.target as HTMLElement;
      if (!t || t.isContentEditable) return;
      e.preventDefault();
      if (t.tagName === "IMG") return fileRef.current?.click();
      if (!["HR", "HTML", "BODY", "INPUT", "SELECT"].includes(t.tagName)) startEdit(t);
    });
    d.addEventListener("keydown", (e) => {
      if ((e.target as HTMLElement).isContentEditable) {
        if (e.key === "Escape") (e.target as HTMLElement).blur();
        return;
      }
      shortcut(e);
    });
    // Blocks dragged from the Insert panel drop before or after the element under the pointer.
    let mark: Element | null = null;
    const clearMark = () => {
      mark?.removeAttribute("data-sft-drop");
      mark = null;
    };
    const picture = (data: DataTransfer | null) => Array.from(data?.files ?? []).find((f) => /^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(f.type));
    const addPicture = async (f: File, at: Element | null, before: boolean) =>
      insertHtml(`<img alt="" style="max-width:100%;height:auto;display:block" src="${await readFile(f)}">`, false, at, before);
    d.addEventListener("paste", (e) => {
      const f = picture(e.clipboardData);
      if (!f) return;
      e.preventDefault();
      void addPicture(f, selRef.current, false);
    });
    d.addEventListener("dragover", (e) => {
      // Files must be accepted here, or the browser opens them inside the editor.
      if (e.dataTransfer?.types.includes("Files")) return e.preventDefault();
      if (!e.dataTransfer?.types.includes(DRAG)) return;
      e.preventDefault();
      clearMark();
      const t = e.target as Element;
      if (!t || t === d.body || t === d.documentElement) return;
      mark = t;
      const box = t.getBoundingClientRect();
      t.setAttribute("data-sft-drop", e.clientY < box.top + box.height / 2 ? "before" : "after");
    });
    d.addEventListener("dragleave", (e) => !e.relatedTarget && clearMark());
    d.addEventListener("drop", (e) => {
      if (e.dataTransfer?.types.includes("Files")) {
        e.preventDefault();
        const f = picture(e.dataTransfer);
        const t = e.target as Element;
        if (f) void addPicture(f, t === d.body || t === d.documentElement ? null : t, false);
        return;
      }
      const block = BLOCKS.find((b) => b.id === e.dataTransfer?.getData(DRAG));
      if (!block) return;
      e.preventDefault();
      const at = mark;
      const before = at?.getAttribute("data-sft-drop") === "before";
      clearMark();
      insertHtml(block.html, block.group === "Sections", at, before, block.needs);
    });
    d.addEventListener("input", () => recordSoon());
    d.addEventListener("scroll", () => bump(), true);
    if (pending.current) {
      select(byPath(d.documentElement, pending.current));
      pending.current = null;
    } else select(null);
    setEditing(false);
    setLoads((n) => n + 1);
    bump();
  };

  // Overlay position follows the selected element.
  useEffect(() => {
    let raf = 0;
    let last = "";
    const loop = () => {
      const el = selRef.current;
      const f = iframe.current;
      if (el && f && el.isConnected && el.tagName !== "BODY") {
        const r = el.getBoundingClientRect();
        const key = [r.left, r.top, r.width, r.height].map(Math.round).join(",");
        if (key !== last) {
          last = key;
          setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
        }
      } else if (last) {
        last = "";
        setRect(null);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* ── operations on the selected element ──────────────────────────── */
  const el = selRef.current as HTMLElement | null;
  const live$ = (fn: (e: HTMLElement) => void, now = false) => {
    const e = selRef.current as HTMLElement | null;
    if (!e) return;
    fn(e);
    if (now) record();
    else recordSoon();
  };
  const setStyle = (prop: string, val: string, refresh = false) => {
    live$((e) => {
      if (val === "") e.style.removeProperty(prop);
      else e.style.setProperty(prop, val);
      if (!e.getAttribute("style")) e.removeAttribute("style");
    });
    if (refresh) bumpFields();
  };
  const setStyle2 = (prop: string, val: string) => setStyle(prop, val, true);
  const setAttr = (a: string, v: string) =>
    live$((e) => {
      if (v === "") e.removeAttribute(a);
      else e.setAttribute(a, v);
    });

  const insertHtml = (html: string, section: boolean, at: Element | null = selRef.current, before = false, needs?: Block["needs"]) => {
    const d = doc();
    if (!d) return;
    const tpl = d.createElement("template");
    tpl.innerHTML = html.trim();
    const node = tpl.content.firstElementChild;
    if (!node) return;
    let target: Element | null = at;
    if (!target || target === d.body || target === d.documentElement) {
      // Keep the footer last.
      const last = d.body.lastElementChild;
      if (last?.tagName === "FOOTER" && node.tagName !== "FOOTER") last.before(node);
      else d.body.appendChild(node);
    } else {
      if (section) while (target.parentElement && target.parentElement !== d.body) target = target.parentElement;
      if (before) target.before(node);
      else target.after(node);
    }
    if (needs === "gl") ensureGlScript(d);
    record();
    select(node);
    node.scrollIntoView({ block: "center" });
  };
  const duplicate = () =>
    live$((e) => {
      const c = e.cloneNode(true) as HTMLElement;
      c.removeAttribute("data-sft-sel");
      e.after(c);
      select(c);
    }, true);
  const remove = () => {
    const e = selRef.current;
    if (!e || e === doc()?.body) return;
    const next = e.nextElementSibling ?? e.previousElementSibling ?? e.parentElement;
    e.remove();
    record();
    select(next && next !== doc()?.documentElement ? next : null);
  };
  const move = (dir: -1 | 1) =>
    live$((e) => {
      const sib = dir < 0 ? e.previousElementSibling : e.nextElementSibling;
      if (!sib) return;
      if (dir < 0) sib.before(e);
      else sib.after(e);
    }, true);
  const wrapIn = () =>
    live$((e) => {
      const w = e.ownerDocument.createElement("div");
      e.before(w);
      w.appendChild(e);
      select(w);
    }, true);
  const unwrap = () =>
    live$((e) => {
      if (!e.parentElement || e.tagName === "BODY") return;
      const kids = Array.from(e.childNodes);
      kids.forEach((k) => e.before(k));
      e.remove();
      select(null);
    }, true);
  const readFile = (f: File) =>
    new Promise<string>((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(r.error);
      r.readAsDataURL(f);
    });

  function startEdit(t: HTMLElement) {
    select(t);
    t.setAttribute("contenteditable", "true");
    t.focus();
    setEditing(true);
    const finish = () => {
      if (linking.current) return;
      typing.current = null;
      t.removeEventListener("blur", finish);
      t.removeAttribute("contenteditable");
      setEditing(false);
      record();
    };
    typing.current = { el: t, finish };
    t.addEventListener("blur", finish);
  }

  function shortcut(e: KeyboardEvent | React.KeyboardEvent) {
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    if (mod && key === "z") {
      if (e.shiftKey) redo();
      else undo();
    }
    else if (mod && key === "y") redo();
    else if (mod && key === "d") duplicate();
    else if (mod && key === "c") { if (!copy()) return; }
    else if (mod && key === "x") { if (!copy(true)) return; }
    else if (mod && key === "v") { if (!paste()) return; }
    else if (mod && key === "g") {
      if (e.shiftKey) unwrap();
      else wrapIn();
    }
    else if (!mod && !e.altKey && key.startsWith("arrow") && selRef.current && selRef.current !== doc()?.body) {
      const step = e.shiftKey ? 10 : 1;
      nudge(key === "arrowleft" ? -step : key === "arrowright" ? step : 0, key === "arrowup" ? -step : key === "arrowdown" ? step : 0);
    }
    else if (key === "delete" || key === "backspace") remove();
    else if (e.altKey && key === "arrowup") move(-1);
    else if (e.altKey && key === "arrowdown") move(1);
    else if (key === "escape") {
      const parent = selRef.current?.parentElement;
      select(parent && parent.tagName !== "HTML" ? parent : null);
    } else return;
    e.preventDefault();
  }

  const format = (command: string) => {
    const d = doc();
    if (!d) return;
    if (command !== "createLink") return void d.execCommand(command);
    const selection = d.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    linking.current = true;
    const url = window.prompt(tx("Link address (leave empty to remove)"), "https://")?.trim();
    linking.current = false;
    (selRef.current as HTMLElement | null)?.focus();
    if (range) {
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    if (url === undefined) return;
    if (!url) d.execCommand("unlink");
    else if (/^(https?:|mailto:|tel:|#|\/)/i.test(url)) d.execCommand("createLink", false, url);
  };

  /* direct manipulation: every drag is tracked through a captured pointer, so it survives leaving the frame */
  const pageWindows = () => [window, doc()?.defaultView];
  const nudge = (dx: number, dy: number) => {
    live$((e) => {
      const c = getComputedStyle(e);
      if (c.position === "static") e.style.position = "relative";
      e.style.left = `${Math.round((parseFloat(c.left) || 0) + dx)}px`;
      e.style.top = `${Math.round((parseFloat(c.top) || 0) + dy)}px`;
    });
    bumpFields();
  };
  /** Free move (offset from where the element sits) or resize from any of the eight handles. */
  const grab = (kind: "move" | Handle) => (ev: React.PointerEvent<HTMLElement>) => {
    const e = selRef.current as HTMLElement | null;
    if (!e || ev.button !== 0) return;
    ev.preventDefault();
    ev.stopPropagation();
    const sx = ev.clientX;
    const sy = ev.clientY;
    const r = e.getBoundingClientRect();
    const c = getComputedStyle(e);
    const before = e.getAttribute("style");
    const start = { left: parseFloat(c.left) || 0, top: parseFloat(c.top) || 0, width: r.width, height: r.height };
    if (c.position === "static") e.style.position = "relative";
    if (c.display === "inline") e.style.display = "inline-block";
    e.style.boxSizing = "border-box";
    track(
      ev,
      pageWindows(),
      (m) => {
        let dx = (m.clientX - sx) / scale;
        let dy = (m.clientY - sy) / scale;
        if (kind === "move") {
          if (m.shiftKey) {
            if (Math.abs(dx) > Math.abs(dy)) dy = 0;
            else dx = 0;
          }
          const x = snapTo(start.left + dx, snap && !m.altKey);
          const y = snapTo(start.top + dy, snap && !m.altKey);
          e.style.left = `${x}px`;
          e.style.top = `${y}px`;
          setBadge(`${x}, ${y}`);
        } else {
          const box = resizeBox(kind, start, dx, dy, m.shiftKey, snap && !m.altKey);
          e.style.width = `${box.width}px`;
          e.style.height = `${box.height}px`;
          if (kind.includes("w")) e.style.left = `${Math.round(box.left)}px`;
          if (kind.includes("n")) e.style.top = `${Math.round(box.top)}px`;
          setBadge(`${box.width} × ${box.height}`);
        }
      },
      (ok) => {
        setBadge("");
        if (ok) record();
        else if (before === null) e.removeAttribute("style");
        else e.setAttribute("style", before);
        bumpFields();
      },
    );
  };
  /** Drag the selected element to another place in the page; a green line shows where it will land. */
  const reorder = (ev: React.PointerEvent<HTMLElement>) => {
    const e = selRef.current as HTMLElement | null;
    const d = doc();
    const frame = iframe.current;
    if (!e || !d || !frame || ev.button !== 0 || e === d.body) return;
    ev.preventDefault();
    ev.stopPropagation();
    let target: Element | null = null;
    let where: "before" | "after" | "inside" = "after";
    const clear = () => d.querySelectorAll("[data-sft-drop]").forEach((n) => n.removeAttribute("data-sft-drop"));
    track(
      ev,
      pageWindows(),
      (m) => {
        const fr = frame.getBoundingClientRect();
        const x = (m.clientX - fr.left) / scale;
        const y = (m.clientY - fr.top) / scale;
        const h = fr.height / scale;
        if (y < 40) d.defaultView?.scrollBy(0, -18);
        else if (y > h - 40) d.defaultView?.scrollBy(0, 18);
        clear();
        target = null;
        if (x < 0 || y < 0 || x > fr.width / scale || y > h) return;
        const t = d.elementFromPoint(x, y);
        if (!t || t === d.documentElement || t === d.body || e.contains(t)) return;
        const box = t.getBoundingClientRect();
        const parent = t.parentElement ? getComputedStyle(t.parentElement) : null;
        const sideways = !!parent && parent.display.includes("flex") && !parent.flexDirection.startsWith("column");
        const inner = Math.abs(y - (box.top + box.height / 2)) < box.height / 4 && Math.abs(x - (box.left + box.width / 2)) < box.width / 4;
        if (t.children.length === 0 && !holdsText(t) && !NO_CHILDREN.test(t.tagName.toUpperCase()) && inner) where = "inside";
        else where = (sideways ? x < box.left + box.width / 2 : y < box.top + box.height / 2) ? "before" : "after";
        target = t;
        t.setAttribute("data-sft-drop", where);
        setBadge(tx(where === "inside" ? "Put inside" : where === "before" ? "Put before" : "Put after"));
      },
      (ok) => {
        clear();
        setBadge("");
        const t = target as Element | null;
        if (!ok || !t) return;
        if (where === "inside") t.appendChild(e);
        else if (where === "before") t.before(e);
        else t.after(e);
        record();
        select(e);
      },
    );
  };
  const copy = (cut = false) => {
    const e = selRef.current as HTMLElement | null;
    if (!e || e === doc()?.body) return false;
    const c = e.cloneNode(true) as HTMLElement;
    [c, ...Array.from(c.querySelectorAll("*"))].forEach((n) => ["data-sft-sel", "data-sft-hover", "data-sft-drop"].forEach((a) => n.removeAttribute(a)));
    clip.current = c.outerHTML;
    setMsg(tx(cut ? "Cut. Press Ctrl+V to paste." : "Copied. Press Ctrl+V to paste."));
    if (cut) remove();
    return true;
  };
  const paste = () => {
    if (!clip.current) return false;
    insertHtml(clip.current, false);
    return true;
  };

  /* actions */
  const save = async () => {
    onDone(new Blob([getHtml()], { type: "text/html" }));
  };
  const download = async () => {
    try {
      const zip = await exportSiteZip(getHtml());
      const a = document.createElement("a");
      a.href = URL.createObjectURL(zip);
      a.download = name.replace(/\.[^.]+$/, "") + "-website.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setMsg(tx("Downloaded a ZIP with index.html, styles.css, script.js (if the page has scripts) and assets/."));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : tx("Export failed."));
    }
  };
  const importFile = async (f: File) => {
    try {
      const isZip = /\.zip$/i.test(f.name) || f.type === "application/zip";
      const html = isZip ? await importSiteZip(await f.arrayBuffer()) : await f.text();
      if (!window.confirm(tx("Replace the current page with the imported site?"))) return;
      replaceAll(html);
      setMsg(tx("Imported {name}. CSS, scripts and images were inlined so you can edit everything on one page.", { name: f.name }));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : tx("Import failed."));
    }
  };

  const openCode = () => {
    const h = getHtml();
    setSource(h);
    const d = new DOMParser().parseFromString(h, "text/html");
    setCss(d.querySelector("style[data-sft-custom]")?.textContent ?? "");
    setJs(d.querySelector("script[data-sft-custom]")?.textContent ?? "");
  };
  const applyCustom = () => {
    const d = doc();
    if (!d) return;
    let s = d.querySelector("style[data-sft-custom]");
    if (css.trim()) {
      if (!s) {
        s = d.createElement("style");
        s.setAttribute("data-sft-custom", "");
        d.head.appendChild(s);
      }
      s.textContent = css;
    } else s?.remove();
    let j = d.querySelector("script[data-sft-custom]");
    if (js.trim()) {
      if (!j) {
        j = d.createElement("script");
        j.setAttribute("data-sft-custom", "");
        d.body.appendChild(j);
      }
      j.textContent = js;
    } else j?.remove();
    record();
    setMsg(tx("Custom CSS/JS saved into the page. Use Preview to run it."));
  };

  if (srcDoc === null)
    return (
      <EditorFrame title={name} onSave={save} onClose={onClose} canSave={false}>
        <Loading />
      </EditorFrame>
    );

  const cs = el && el.isConnected ? getComputedStyle(el) : null;
  const inl = (p: string) => (el ? el.style.getPropertyValue(p) : "");
  void tick;

  const fv = fieldVer;
  // These return elements: calling the field components directly would run their hooks inside this component.
  const F = ({ label, prop, ph }: { label: string; prop: string; ph?: string }) => <FieldStyle label={label} prop={prop} ph={ph} el={el} cs={cs} fv={fv} onChange={(v) => setStyle(prop, v)} />;
  const A = ({ label, attr }: { label: string; attr: string }) => <FieldAttr label={label} attr={attr} el={el} fv={fv} onChange={(v) => setAttr(attr, v)} />;

  const tag = el?.tagName ?? "";
  const selKey = el && el.isConnected && doc() ? `${pathOf(el, doc()!.documentElement).join(".")}-${loads}` : "";
  const isText = !!el && TEXT_TAGS.has(tag);
  const display = cs?.display ?? "";

  /* layers */
  const body = doc()?.body;
  const Layer = ({ node, depth }: { node: Element; depth: number }) => {
    const key = pathOf(node, doc()!.documentElement).join(".");
    const kids = Array.from(node.children).filter((c) => !c.hasAttribute("data-sft-editor") && c.tagName !== "SCRIPT" && c.tagName !== "STYLE");
    const open = !collapsed.has(key);
    const label = node.tagName.toLowerCase() + (node.id ? `#${node.id}` : "") + (node.classList.length ? "." + [...node.classList][0] : "");
    const text = kids.length === 0 ? (node.textContent ?? "").trim().slice(0, 24) : "";
    return (
      <div>
        <div
          className={`flex items-center gap-1 rounded-md px-1 py-0.5 text-xs ${selRef.current === node ? "bg-[var(--accent,#6366f1)]/25" : "hover:bg-[var(--line)]"}`}
          style={{ paddingInlineStart: 4 + depth * 12 }}
        >
          {kids.length ? (
            <button
              type="button"
              aria-label={open ? "Collapse" : "Expand"}
              className="w-4 text-subtle"
              onClick={() =>
                setCollapsed((s) => {
                  const n = new Set(s);
                  if (open) n.add(key);
                  else n.delete(key);
                  return n;
                })
              }
            >
              <Ic n={open ? "chevD" : "chevR"} size={14} />
            </button>
          ) : (
            <span className="w-4" />
          )}
          <button type="button" className="min-w-0 flex-1 truncate text-start" onClick={() => select(node)}>
            <span className="font-mono">{label}</span>
            {text && <span className="ms-2 text-subtle">{text}</span>}
          </button>
        </div>
        {open && kids.map((k) => <Layer key={pathOf(k, doc()!.documentElement).join(".")} node={k} depth={depth + 1} />)}
      </div>
    );
  };

  const ai: AiAdapter = {
    kind: "website",
    read: () => hideDataUrls(getHtml()).text,
    apply: (answer) => {
      const before = getHtml();
      const hidden = hideDataUrls(before);
      const { text, note } = applyTextAnswer(answer, hidden.text);
      if (text === hidden.text) return { note };
      const next = hidden.restore(text);
      replaceAll(next);
      const scripts = (h: string) => (h.match(/<script\b|\son\w+\s*=|javascript:/gi) ?? []).length;
      return {
        note: scripts(next) > scripts(before) ? `${note} ${tx("The AI added a script. Check it before publishing.")}` : note,
        undo: () => replaceAll(before),
      };
    },
  };

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} ai={ai}>
      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--line)] bg-[var(--line)]/40 px-2 py-1.5">
        <RB label="Templates" icon="layers" text="Templates" wide onClick={() => setGallery(true)} />
        <Sep />
        <RB label="Undo (Ctrl+Z)" icon="undo" disabled={!past.current.length} onClick={undo} />
        <RB label="Redo" icon="redo" disabled={!future.current.length} onClick={redo} />
        <Sep />
        <RB label="Desktop" icon="desktop" active={view === "desktop"} onClick={() => setView("desktop")} />
        <RB label="Tablet (768px)" icon="tablet" active={view === "tablet"} onClick={() => setView("tablet")} />
        <RB label="Mobile (390px)" icon="phone" active={view === "mobile"} onClick={() => setView("mobile")} />
        <Sep />
        <RB label="Snap to grid while dragging" icon="grid" text="Snap" wide active={snap} onClick={() => setSnap((v) => !v)} />
        <Sep />
        <RB label="Select parent" icon="chevU" text="Parent" wide disabled={!el || !el.parentElement || el.tagName === "BODY"} onClick={() => el?.parentElement && select(el.parentElement)} />
        <RB label="Move up" icon="chevL" disabled={!el?.previousElementSibling} onClick={() => move(-1)} />
        <RB label="Move down" icon="chevR" disabled={!el?.nextElementSibling} onClick={() => move(1)} />
        <RB label="Duplicate" icon="copy" disabled={!el || tag === "BODY"} onClick={duplicate} />
        <RB label="Group in container" icon="group" disabled={!el || tag === "BODY"} onClick={wrapIn} />
        <RB label="Ungroup" icon="layers" disabled={!el || tag === "BODY" || !el?.children.length} onClick={unwrap} />
        <RB label="Delete (Del)" icon="trash" disabled={!el || tag === "BODY"} onClick={remove} />
        <span className="ms-auto flex items-center gap-1">
          <RB label="Import website (.zip or .html)" icon="upload" text="Import" wide onClick={() => zipRef.current?.click()} />
          <RB label="Preview with scripts running" icon="play" text="Preview" wide onClick={() => setPreview(getHtml())} />
          <RB label="Publish to a free link, or your own domain" icon="upload" text="Publish" wide onClick={() => setPublishing(true)} />
          <RB label="Download HTML + CSS + JS (.zip)" icon="download" text="Download site" wide onClick={download} />
        </span>
      </div>

      <div
        className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-[15rem_minmax(0,1fr)_16rem]"
        onKeyDown={(e) => !(e.target as HTMLElement).closest("input,textarea,select") && shortcut(e)}
      >
        {/* left panel */}
        <aside className="order-2 flex max-h-[68vh] min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] lg:order-1">
          <div className="flex border-b border-[var(--line)] text-xs">
            {(
              [
                ["insert", "Insert"],
                ["layers", "Layers"],
                ["design", "Design"],
                ["code", "Code"],
              ] as [LeftTab, string][]
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => (setTab(k), k === "code" && openCode())}
                className={`flex-1 px-1 py-2 font-semibold ${tab === k ? "bg-[var(--line)] text-fg" : "text-muted hover:text-fg"}`}
              >
                {tx(l)}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-2">
            {tab === "insert" && (
              <input value={blockQuery} onChange={(e) => setBlockQuery(e.target.value)} placeholder={tx("Search blocks")} aria-label={tx("Search blocks")} className="mb-2 h-8 w-full rounded-lg bg-[var(--line)] px-2 text-xs outline-none" />
            )}
            {tab === "insert" &&
              (["Content", "Layout", "Sections", "Effects"] as const).map((g) => {
                const q = blockQuery.trim().toLowerCase();
                const list = BLOCKS.filter((b) => b.group === g && (!q || tx(b.name).toLowerCase().includes(q) || b.name.toLowerCase().includes(q)));
                return (
                  list.length > 0 && (
                    <div key={g} className="mb-3">
                      <p className="mb-1 text-[10px] uppercase tracking-wide text-subtle">{tx(g === "Effects" ? "Effects & 3D" : g)}</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {list.map((b) => (
                          <button key={b.id} type="button" draggable onDragStart={(e) => e.dataTransfer.setData(DRAG, b.id)} onClick={() => insertHtml(b.html, b.group === "Sections", selRef.current, false, b.needs)} className="cursor-grab rounded-lg bg-[var(--line)] px-2 py-2 text-start text-xs hover:bg-[var(--line)]/70">
                            {tx(b.name)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                );
              })}
            {tab === "insert" && (
              <button type="button" onClick={() => imgRef.current?.click()} className="w-full rounded-lg bg-[var(--line)] px-2 py-2 text-xs">
                {tx("Upload image…")}
              </button>
            )}
            {tab === "layers" && body && <Layer node={body} depth={0} />}
            {tab === "design" && doc()?.body && <DesignPanel key={loads} doc={doc()!} onChange={recordSoon} />}
            {tab === "code" && (
              <div className="space-y-2">
                <label className="block text-[11px] text-subtle">
                  {tx("Page HTML (applies on button)")}
                  <textarea value={source} onChange={(e) => setSource(e.target.value)} spellCheck={false} rows={8} className="mt-1 w-full rounded-lg bg-[var(--line)] p-2 font-mono text-[11px] text-fg outline-none" />
                </label>
                <button type="button" className="w-full rounded-lg bg-grad px-2 py-1.5 text-xs font-semibold" onClick={() => replaceAll(source)}>
                  {tx("Apply HTML")}
                </button>
                <label className="block text-[11px] text-subtle">
                  {tx("Custom CSS")}
                  <textarea value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} rows={5} className="mt-1 w-full rounded-lg bg-[var(--line)] p-2 font-mono text-[11px] text-fg outline-none" />
                </label>
                <label className="block text-[11px] text-subtle">
                  {tx("Custom JavaScript")}
                  <textarea value={js} onChange={(e) => setJs(e.target.value)} spellCheck={false} rows={5} className="mt-1 w-full rounded-lg bg-[var(--line)] p-2 font-mono text-[11px] text-fg outline-none" />
                </label>
                <button type="button" className="w-full rounded-lg bg-grad px-2 py-1.5 text-xs font-semibold" onClick={applyCustom}>
                  {tx("Apply CSS & JS")}
                </button>
                <p className="text-[11px] text-subtle">{tx("Scripts are saved in the page and run in Preview and in your exported site, never inside this editor.")}</p>
              </div>
            )}
          </div>
        </aside>

        {/* canvas */}
        <div className="order-1 min-w-0 md:col-span-2 lg:order-2 lg:col-span-1">
          <div ref={wrap} className="relative h-[68vh] overflow-hidden rounded-2xl bg-[#6b7280]/30 p-3">
            <div ref={stage} className="relative h-full w-full">
              <div className="relative mx-auto h-full" style={{ width: room.w ? pageWidth * scale : "100%" }}>
                <div className="absolute inset-0 overflow-hidden bg-white">
                <iframe
                  ref={iframe}
                  title={tx("Page")}
                  sandbox="allow-same-origin"
                  srcDoc={srcDoc}
                  onLoad={setup}
                  className="block origin-top-left border-0 bg-white"
                  style={{ width: room.w ? pageWidth : "100%", height: room.h ? room.h / scale : "100%", transform: `scale(${scale})` }}
                />
                </div>
                {rect && el && rect.y + rect.h > 0 && rect.y < room.h / scale && (
                  <div className="pointer-events-none absolute" style={{ left: rect.x * scale, top: rect.y * scale, width: rect.w * scale, height: rect.h * scale }}>
                    {/* actions for the selected element, or text formatting while typing */}
                    <div
                      className="pointer-events-auto absolute start-1 z-10 flex items-center gap-0.5 whitespace-nowrap rounded-lg bg-[#4f46e5] p-0.5 text-[12px] font-semibold text-white shadow-lg"
                      style={{ top: rect.y * scale > 34 ? -32 : 4 }}
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {!editing && (
                        <>
                          <span role="button" aria-label={tx("Drag to move (Shift = straight line, Alt = no snapping)")} title={tx("Drag to move (Shift = straight line, Alt = no snapping)")} onPointerDown={grab("move")} className="grid size-6 cursor-move touch-none place-items-center rounded-md hover:bg-white/20">
                            <Ic n="move" size={14} />
                          </span>
                          <span role="button" aria-label={tx("Drag to reorder")} title={tx("Drag to reorder")} onPointerDown={reorder} className="grid size-6 cursor-grab touch-none place-items-center rounded-md hover:bg-white/20">
                            <Ic n="list" size={14} />
                          </span>
                          <span className="mx-0.5 h-4 w-px bg-white/30" />
                        </>
                      )}
                      {(editing
                        ? [
                            ["bold", "Bold", () => format("bold")],
                            ["italic", "Italic", () => format("italic")],
                            ["underline", "Underline", () => format("underline")],
                            ["link", "Link", () => format("createLink")],
                            ["check", "Done", () => typing.current?.finish()],
                          ]
                        : [
                            ...(holdsText(el) ? [["pencil", "Edit text", () => startEdit(el)]] : []),
                            ...(tag === "IMG" ? [["image", "Replace image…", () => fileRef.current?.click()]] : []),
                            ["parent", "Select parent", () => el.parentElement && select(el.parentElement)],
                            ["chevU", "Move up", () => move(-1)],
                            ["chevD", "Move down", () => move(1)],
                            ["duplicate", "Duplicate", duplicate],
                            ["trash", "Delete (Del)", remove],
                          ]
                      ).map((item) => {
                        const [icon, label, run] = item as [string, string, () => void];
                        return (
                          <button key={label} type="button" aria-label={tx(label)} title={tx(label)} onClick={run} className="grid size-6 place-items-center rounded-md hover:bg-white/20">
                            <Ic n={icon} size={14} />
                          </button>
                        );
                      })}
                    </div>
                    {!editing && HANDLES.map(([h, place]) => (
                      <span key={h} onPointerDown={grab(h)} title={tx("Drag to resize (Shift keeps the shape, Alt turns snapping off)")} className={`pointer-events-auto absolute touch-none rounded-sm bg-white ring-2 ring-[#6366f1] ${place}`} />
                    ))}
                    {badge && <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</div>}
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="mt-1.5 text-xs text-subtle">
            {msg || tx("Click to select, click again to type. Drag the handles to resize, the move icon to nudge, the list icon to reorder. Arrow keys nudge, Del removes, Ctrl+D duplicates, Ctrl+C / V copies.")}
          </p>
        </div>

        {/* inspector */}
        <aside className="order-3 max-h-[68vh] min-w-0 overflow-auto rounded-2xl border border-[var(--line)] p-2">
          {!el ? (
            <p className="p-3 text-xs text-subtle">{tx("Select any element on the page to style it. Use the Insert tab to add blocks, or Templates to start from a design.")}</p>
          ) : (
            <>
              <p className="px-1 pb-1 text-xs font-semibold">
                {tag.toLowerCase()}
                {el.id ? `#${el.id}` : ""}
              </p>
              {isText && (
                <Sect title="Text">
                  <div className="col-span-2">
                    <Select value={(inl("font-family") || "inherit").split(",")[0]!.replace(/["']/g, "").trim()} onChange={(e) => setStyle2("font-family", e.target.value === "inherit" ? "" : `"${e.target.value}", sans-serif`)}>
                      {FONT_OPTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </Select>
                  </div>
                  {F({ label: "Size", prop: "font-size" })}
                  <div className="text-[11px] text-subtle">
                    {tx("Weight")}
                    <Select value={inl("font-weight") || ""} onChange={(e) => setStyle2("font-weight", e.target.value)}>
                      <option value="">{tx("Default")}</option>
                      {["300", "400", "500", "600", "700", "800", "900"].map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </Select>
                  </div>
                  {F({ label: "Line height", prop: "line-height" })}
                  {F({ label: "Letter spacing", prop: "letter-spacing" })}
                  <div className="col-span-2 flex items-center gap-1">
                    <ColorBtn label="Text colour" icon="text" value={toHex(cs?.color ?? "")} onChange={(v) => setStyle2("color", v)} />
                    <RB label="Align left" icon="alignLeft" active={inl("text-align") === "left"} onClick={() => setStyle2("text-align", "left")} />
                    <RB label="Align centre" icon="alignCenter" active={inl("text-align") === "center"} onClick={() => setStyle2("text-align", "center")} />
                    <RB label="Align right" icon="alignRight" active={inl("text-align") === "right"} onClick={() => setStyle2("text-align", "right")} />
                    <RB label="Italic" icon="italic" active={inl("font-style") === "italic"} onClick={() => setStyle2("font-style", inl("font-style") === "italic" ? "" : "italic")} />
                    <RB label="Underline" icon="underline" active={inl("text-decoration").includes("underline")} onClick={() => setStyle2("text-decoration", inl("text-decoration").includes("underline") ? "" : "underline")} />
                  </div>
                </Sect>
              )}
              <Sect title="Layout">
                <div className="col-span-2 text-[11px] text-subtle">
                  {tx("Display")}
                  <Select value={inl("display") || ""} onChange={(e) => setStyle2("display", e.target.value)}>
                    <option value="">{`${tx("Default")} (${display})`}</option>
                    {["block", "flex", "grid", "inline-block", "inline", "none"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </Select>
                </div>
                {display.includes("flex") && (
                  <>
                    <div className="text-[11px] text-subtle">
                      {tx("Direction")}
                      <Select value={inl("flex-direction") || ""} onChange={(e) => setStyle2("flex-direction", e.target.value)}>
                        <option value="">row</option>
                        <option value="column">column</option>
                        <option value="row-reverse">row-reverse</option>
                        <option value="column-reverse">column-reverse</option>
                      </Select>
                    </div>
                    <div className="text-[11px] text-subtle">
                      {tx("Wrap")}
                      <Select value={inl("flex-wrap") || ""} onChange={(e) => setStyle2("flex-wrap", e.target.value)}>
                        <option value="">nowrap</option>
                        <option value="wrap">wrap</option>
                      </Select>
                    </div>
                    <div className="text-[11px] text-subtle">
                      {tx("Justify")}
                      <Select value={inl("justify-content") || ""} onChange={(e) => setStyle2("justify-content", e.target.value)}>
                        <option value="">start</option>
                        {["center", "flex-end", "space-between", "space-around", "space-evenly"].map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="text-[11px] text-subtle">
                      {tx("Align")}
                      <Select value={inl("align-items") || ""} onChange={(e) => setStyle2("align-items", e.target.value)}>
                        <option value="">stretch</option>
                        {["flex-start", "center", "flex-end", "baseline"].map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </>
                )}
                {(display.includes("flex") || display.includes("grid")) && F({ label: "Gap", prop: "gap" })}
                {display.includes("grid") && F({ label: "Columns", prop: "grid-template-columns", ph: "repeat(3, 1fr)" })}
              </Sect>
              {tag === "CANVAS" && el.hasAttribute("data-model") && (
                <Sect title="3D model">
                  <ModelFx key={`m-${selKey}`} el={el} onChange={recordSoon} />
                </Sect>
              )}
              <Sect title="Arrange" open={false}>
                <ArrangeFx key={`a-${selKey}`} el={el} onChange={recordSoon} refresh={bumpFields} />
              </Sect>
              <Sect title="Size & spacing">
                {F({ label: "Width", prop: "width" })}
                {F({ label: "Height", prop: "height" })}
                {F({ label: "Max width", prop: "max-width" })}
                {F({ label: "Min height", prop: "min-height" })}
                {F({ label: "Padding", prop: "padding" })}
                {F({ label: "Margin", prop: "margin" })}
              </Sect>
              <Sect title="Appearance">
                <div className="col-span-2 flex items-center gap-1">
                  <span className="text-[11px] text-subtle">{tx("Background")}</span>
                  <ColorBtn label="Background colour" icon="palette" value={toHex(cs?.backgroundColor ?? "")} onChange={(v) => setStyle2("background-color", v)} />
                  <RB label="Clear background" icon="eraser" onClick={() => (setStyle2("background-color", ""), setStyle2("background-image", ""))} />
                  <RB label="Background image" icon="image" onClick={() => bgRef.current?.click()} />
                </div>
                {F({ label: "Border", prop: "border", ph: "1px solid #ccc" })}
                {F({ label: "Radius", prop: "border-radius" })}
                {F({ label: "Opacity", prop: "opacity" })}
                <div className="text-[11px] text-subtle">
                  {tx("Shadow")}
                  <Select value={SHADOWS.find(([v]) => v === inl("box-shadow"))?.[0] ?? ""} onChange={(e) => setStyle2("box-shadow", e.target.value)}>
                    {SHADOWS.map(([v, l]) => (
                      <option key={l} value={v}>
                        {tx(l)}
                      </option>
                    ))}
                  </Select>
                </div>
              </Sect>
              <Sect title="Effects & 3D" open={false}>
                <TransformFx key={`t-${selKey}`} el={el} onChange={recordSoon} />
                <EffectsFx key={`e-${selKey}`} el={el} onChange={recordSoon} refresh={bumpFields} />
              </Sect>
              <Sect title="Position" open={false}>
                <div className="text-[11px] text-subtle">
                  {tx("Mode")}
                  <Select value={inl("position") || ""} onChange={(e) => setStyle2("position", e.target.value)}>
                    <option value="">static</option>
                    {["relative", "absolute", "fixed", "sticky"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </Select>
                </div>
                {F({ label: "z-index", prop: "z-index" })}
                {F({ label: "Top", prop: "top" })}
                {F({ label: "Left", prop: "left" })}
                {F({ label: "Right", prop: "right" })}
                {F({ label: "Bottom", prop: "bottom" })}
              </Sect>
              <Sect title="Attributes" open={tag === "A" || tag === "IMG"}>
                {A({ label: "id", attr: "id" })}
                {A({ label: "class", attr: "class" })}
                {tag === "A" && (
                  <>
                    {A({ label: "Link (href)", attr: "href" })}
                    {A({ label: "Target", attr: "target" })}
                  </>
                )}
                {tag === "IMG" && (
                  <>
                    {A({ label: "Alt text", attr: "alt" })}
                    <div className="col-span-2">
                      <button type="button" className="w-full rounded-lg bg-[var(--line)] px-2 py-1.5 text-xs" onClick={() => fileRef.current?.click()}>
                        {tx("Replace image…")}
                      </button>
                    </div>
                  </>
                )}
              </Sect>
            </>
          )}
        </aside>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f && el?.tagName === "IMG") {
            const url = await readFile(f);
            live$((x) => (x.removeAttribute("srcset"), x.setAttribute("src", url)), true);
          }
        }}
      />
      <input
        ref={imgRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) insertHtml(`<img alt="" style="max-width:100%;height:auto;display:block" src="${await readFile(f)}">`, false);
        }}
      />
      <input
        ref={bgRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) {
            const url = await readFile(f);
            live$((x) => (x.style.backgroundImage = `url("${url}")`, x.style.backgroundSize = "cover", x.style.backgroundPosition = "center"), true);
          }
        }}
      />
      <input ref={zipRef} type="file" accept=".zip,.html,.htm,text/html,application/zip" hidden onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) void importFile(f);
      }} />

      {gallery && (
        <TemplateGallery
          onClose={() => setGallery(false)}
          onPick={(t) => {
            if (!isStarter(getHtml()) && !window.confirm(tx("Replace the current page with “{name}”?", { name: tx(t.name) }))) return;
            setGallery(false);
            replaceAll(t.html);
          }}
        />
      )}

      {publishing && <PublishDialog name={name} getHtml={getHtml} onClose={() => setPublishing(false)} />}

      {preview !== null && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-black/70 p-3" role="dialog" aria-label={tx("Preview")}>
          <div className="mb-2 flex items-center justify-between text-xs text-white">
            <span>{tx("Preview: scripts run in an isolated sandbox")}</span>
            <button type="button" onClick={() => setPreview(null)} className="rounded-lg bg-white/20 px-3 py-1.5 hover:bg-white/30">
              {tx("Close")}
            </button>
          </div>
          <iframe title={tx("Preview")} sandbox="allow-scripts allow-forms allow-popups" srcDoc={preview} className="min-h-0 flex-1 rounded-xl bg-white" />
        </div>
      )}
    </EditorFrame>
  );
}
