"use client";

import { useState } from "react";
import { useTx } from "@/i18n/editor-strings";
import { GL_SCRIPT, type Model } from "@/lib/workspace/site-kit";

/* Effects, 3D transform and arrangement panels for the website builder. Each works directly on the selected
   element and calls onChange so the builder records an undo step. */

const FX_CSS = `[data-fx-hover=lift]{transition:transform .25s,box-shadow .25s}[data-fx-hover=lift]:hover{transform:translateY(-8px);box-shadow:0 20px 40px -12px rgba(0,0,0,.3)}
[data-fx-hover=tilt]{transition:transform .35s ease}[data-fx-hover=tilt]:hover{transform:perspective(900px) rotateX(7deg) rotateY(-11deg) translateY(-6px)}
[data-fx-hover=zoom]{transition:transform .3s}[data-fx-hover=zoom]:hover{transform:scale(1.06)}
[data-fx-hover=glow]{transition:box-shadow .3s}[data-fx-hover=glow]:hover{box-shadow:0 0 0 3px var(--accent,#6366f1),0 0 40px var(--accent,#6366f1)}
[data-fx-anim=fade-up]{animation:fx-up .8s both}[data-fx-anim=zoom-in]{animation:fx-zoom .7s both}[data-fx-anim=float]{animation:fx-float 5s ease-in-out infinite}
[data-fx-anim=pulse]{animation:fx-pulse 2s ease-in-out infinite}[data-fx-anim=spin]{animation:fx-spin 12s linear infinite}[data-fx-anim=wiggle]{animation:fx-wig 3s ease-in-out infinite}
[data-fx-anim=shine]{background-size:200% 200%;animation:fx-shine 4s ease infinite}
@keyframes fx-up{from{opacity:0;transform:translateY(26px)}}@keyframes fx-zoom{from{opacity:0;transform:scale(.85)}}@keyframes fx-float{50%{transform:translateY(-14px)}}
@keyframes fx-pulse{50%{transform:scale(1.06)}}@keyframes fx-spin{to{transform:rotate(360deg)}}@keyframes fx-wig{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes fx-shine{50%{background-position:100% 50%}}
@media(prefers-reduced-motion:reduce){[data-fx-anim]{animation:none!important}}`;

/** Makes sure the page carries the rules for hover and entrance effects (they travel with the exported site). */
export function ensureFxStyle(doc: Document) {
  if (doc.querySelector("style[data-sft-fx]")) return;
  const style = doc.createElement("style");
  style.setAttribute("data-sft-fx", "");
  style.textContent = FX_CSS;
  const editor = doc.head.querySelector("style[data-sft-editor]");
  if (editor) editor.before(style);
  else doc.head.appendChild(style);
}

/** Adds the 3D model renderer to the page once; it only runs in Preview and in the exported site. */
export function ensureGlScript(doc: Document) {
  if (doc.querySelector("script[data-sft-lib=gl]")) return;
  const script = doc.createElement("script");
  script.setAttribute("data-sft-lib", "gl");
  script.textContent = GL_SCRIPT;
  doc.body.appendChild(script);
}

const GRADIENTS: [string, string][] = [
  ["Indigo to pink", "linear-gradient(135deg,#6366f1,#ec4899)"],
  ["Ocean", "linear-gradient(135deg,#0ea5e9,#6366f1)"],
  ["Sunset", "linear-gradient(135deg,#f97316,#db2777)"],
  ["Forest", "linear-gradient(135deg,#16a34a,#0d9488)"],
  ["Gold", "linear-gradient(135deg,#f59e0b,#b45309)"],
  ["Aurora", "linear-gradient(135deg,#22d3ee,#a78bfa,#f472b6)"],
  ["Night", "linear-gradient(135deg,#0f172a,#312e81)"],
  ["Peach", "linear-gradient(135deg,#fecdd3,#fed7aa)"],
  ["Mint", "linear-gradient(135deg,#a7f3d0,#bae6fd)"],
  ["Fire", "linear-gradient(135deg,#ef4444,#f59e0b)"],
  ["Spotlight", "radial-gradient(circle at 30% 20%,#818cf8,#1e1b4b)"],
  ["Mesh", "radial-gradient(at 20% 20%,#f472b6,transparent 50%),radial-gradient(at 80% 30%,#60a5fa,transparent 50%),#1e1b4b"],
];

/** Sets or clears one inline style property, and drops an empty style attribute. */
function put(e: HTMLElement, prop: string, value: string) {
  if (value) e.style.setProperty(prop, value);
  else e.style.removeProperty(prop);
  if (!e.getAttribute("style")) e.removeAttribute("style");
}

const small = "h-8 min-w-0 rounded-lg bg-[var(--line)] px-2 text-xs text-fg outline-none";
const wide = "col-span-2";

function Select({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const tx = useTx();
  return (
    <label className="flex flex-col gap-0.5 text-[11px] text-subtle">
      {tx(label)}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={small}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {tx(l)}
          </option>
        ))}
      </select>
    </label>
  );
}

const readNum = (transform: string, fn: string, fallback: number) => {
  const m = new RegExp(`${fn}\\((-?[\\d.]+)`).exec(transform);
  return m ? Number(m[1]) : fallback;
};

/** Rotate, tilt and scale the element in 3D with sliders. */
export function TransformFx({ el, onChange }: { el: HTMLElement; onChange: () => void }) {
  const tx = useTx();
  const t = el.style.transform;
  const [v, setV] = useState({ rx: readNum(t, "rotateX", 0), ry: readNum(t, "rotateY", 0), rz: readNum(t, "rotateZ", 0) || readNum(t, "rotate", 0), s: readNum(t, "scale", 1) });
  const apply = (next: typeof v) => {
    setV(next);
    const flat = !next.rx && !next.ry && !next.rz && next.s === 1;
    put(el, "transform", flat ? "" : `perspective(900px) rotateX(${next.rx}deg) rotateY(${next.ry}deg) rotateZ(${next.rz}deg) scale(${next.s})`);
    put(el, "transform-style", flat ? "" : "preserve-3d");
    onChange();
  };
  const rows: [keyof typeof v, string, number, number, number][] = [
    ["rx", "Tilt forward / back", -80, 80, 1],
    ["ry", "Turn left / right", -80, 80, 1],
    ["rz", "Rotate", -180, 180, 1],
    ["s", "Scale", 0.2, 2, 0.05],
  ];
  return (
    <>
      {rows.map(([k, label, min, max, step]) => (
        <label key={k} className={`${wide} flex flex-col gap-0.5 text-[11px] text-subtle`}>
          <span className="flex justify-between">
            {tx(label)}
            <b className="font-mono text-fg">{k === "s" ? v[k].toFixed(2) : `${v[k]}°`}</b>
          </span>
          <input type="range" min={min} max={max} step={step} value={v[k]} onChange={(e) => apply({ ...v, [k]: Number(e.target.value) })} className="w-full accent-[#6366f1]" />
        </label>
      ))}
      <button type="button" className={`${wide} rounded-lg bg-[var(--line)] px-2 py-1.5 text-xs`} onClick={() => apply({ rx: 0, ry: 0, rz: 0, s: 1 })}>
        {tx("Reset transform")}
      </button>
    </>
  );
}

/** Hover and entrance effects, gradient fills and glass. */
export function EffectsFx({ el, onChange, refresh }: { el: HTMLElement; onChange: () => void; refresh: () => void }) {
  const tx = useTx();
  const [hover, setHover] = useState(el.getAttribute("data-fx-hover") ?? "");
  const [anim, setAnim] = useState(el.getAttribute("data-fx-anim") ?? "");
  const set = (attr: string, value: string, store: (v: string) => void) => {
    store(value);
    if (value) {
      ensureFxStyle(el.ownerDocument);
      el.setAttribute(attr, value);
    } else el.removeAttribute(attr);
    onChange();
  };
  const css = (prop: string, value: string) => {
    put(el, prop, value);
    onChange();
    refresh();
  };
  const glass = () => {
    put(el, "background", "rgba(255,255,255,.14)");
    put(el, "backdrop-filter", "blur(16px) saturate(160%)");
    put(el, "-webkit-backdrop-filter", "blur(16px) saturate(160%)");
    put(el, "border", "1px solid rgba(255,255,255,.3)");
    put(el, "border-radius", "20px");
    onChange();
    refresh();
  };
  const textGradient = () => {
    if (!el.style.backgroundImage) put(el, "background-image", GRADIENTS[0]![1]);
    put(el, "-webkit-background-clip", "text");
    put(el, "background-clip", "text");
    put(el, "color", "transparent");
    onChange();
    refresh();
  };
  return (
    <>
      <Select
        label="On hover"
        value={hover}
        onChange={(v) => set("data-fx-hover", v, setHover)}
        options={[["", "None"], ["lift", "Lift up"], ["tilt", "3D tilt"], ["zoom", "Zoom"], ["glow", "Glow"]]}
      />
      <Select
        label="Animation"
        value={anim}
        onChange={(v) => set("data-fx-anim", v, setAnim)}
        options={[["", "None"], ["fade-up", "Fade up"], ["zoom-in", "Zoom in"], ["float", "Float"], ["pulse", "Pulse"], ["spin", "Spin"], ["wiggle", "Wiggle"], ["shine", "Shine"]]}
      />
      <p className={`${wide} text-[11px] text-subtle`}>{tx("Gradient fill")}</p>
      <div className={`${wide} grid grid-cols-6 gap-1`}>
        {GRADIENTS.map(([name, value]) => (
          <button key={name} type="button" title={tx(name)} aria-label={tx(name)} onClick={() => css("background-image", value)} className="h-7 rounded-md ring-1 ring-black/20" style={{ background: value }} />
        ))}
      </div>
      <button type="button" className="rounded-lg bg-[var(--line)] px-2 py-1.5 text-xs" onClick={glass}>
        {tx("Glass")}
      </button>
      <button type="button" className="rounded-lg bg-[var(--line)] px-2 py-1.5 text-xs" onClick={textGradient}>
        {tx("Gradient text")}
      </button>
      <label className="flex flex-col gap-0.5 text-[11px] text-subtle">
        {tx("Blur")}
        <input className={small} placeholder="blur(4px)" defaultValue={el.style.filter} onChange={(e) => css("filter", e.target.value.trim())} />
      </label>
      <label className="flex flex-col gap-0.5 text-[11px] text-subtle">
        {tx("Backdrop blur")}
        <input className={small} placeholder="blur(12px)" defaultValue={el.style.getPropertyValue("backdrop-filter")} onChange={(e) => css("backdrop-filter", e.target.value.trim())} />
      </label>
    </>
  );
}

/** Quick placement helpers that work for any element. */
export function ArrangeFx({ el, onChange, refresh }: { el: HTMLElement; onChange: () => void; refresh: () => void }) {
  const tx = useTx();
  const apply = (fn: () => void) => {
    fn();
    onChange();
    refresh();
  };
  const centre = () =>
    apply(() => {
      const shown = getComputedStyle(el).display;
      if (shown === "inline" || shown === "inline-block") put(el, "display", "block");
      put(el, "margin-left", "auto");
      put(el, "margin-right", "auto");
    });
  const buttons: [string, () => void][] = [
    ["Centre in parent", centre],
    ["Full width", () => apply(() => put(el, "width", "100%"))],
    ["Reset position", () => apply(() => ["position", "left", "top", "right", "bottom", "z-index"].forEach((p) => put(el, p, "")))],
    ["Reset size", () => apply(() => ["width", "height", "min-height", "max-width"].forEach((p) => put(el, p, "")))],
  ];
  return (
    <>
      {buttons.map(([label, run]) => (
        <button key={label} type="button" className="rounded-lg bg-[var(--line)] px-2 py-1.5 text-xs" onClick={run}>
          {tx(label)}
        </button>
      ))}
    </>
  );
}

const MODELS: [Model, string][] = [
  ["knot", "Knot"],
  ["torus", "Ring"],
  ["blob", "Blob"],
  ["cube", "Cube"],
  ["gem", "Gem"],
];

/** The 3D model canvas: which model and which two colours. */
export function ModelFx({ el, onChange }: { el: HTMLElement; onChange: () => void }) {
  const tx = useTx();
  const [model, setModel] = useState(el.getAttribute("data-model") ?? "knot");
  const colour = (attr: string, fallback: string) => el.getAttribute(attr) || fallback;
  const [c1, setC1] = useState(colour("data-c1", "#8b5cf6"));
  const [c2, setC2] = useState(colour("data-c2", "#f472b6"));
  const put = (attr: string, value: string) => {
    el.setAttribute(attr, value);
    ensureGlScript(el.ownerDocument);
    onChange();
  };
  return (
    <>
      <div className={wide}>
        <Select
          label="3D model"
          value={model}
          onChange={(v) => {
            setModel(v);
            put("data-model", v);
          }}
          options={MODELS.map(([v, l]) => [v, l])}
        />
      </div>
      {(
        [
          ["Colour 1", c1, setC1, "data-c1"],
          ["Colour 2", c2, setC2, "data-c2"],
        ] as const
      ).map(([label, value, setter, attr]) => (
        <label key={attr} className="flex flex-col gap-0.5 text-[11px] text-subtle">
          {tx(label)}
          <input
            type="color"
            value={value}
            onChange={(e) => {
              setter(e.target.value);
              put(attr, e.target.value);
            }}
            className="h-8 w-full rounded-lg bg-[var(--line)] p-1"
          />
        </label>
      ))}
      <p className={`${wide} text-[11px] text-subtle`}>{tx("The editor shows a simple stand-in. The real 3D model appears in Preview and on your published site, where visitors can drag it.")}</p>
    </>
  );
}
