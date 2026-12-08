/** Page-wide design settings, kept in one style block at the end of <head> so they win over the page's own rules. */

export interface Theme {
  accent: string;
  background: string;
  text: string;
  font: string;
}

export const FONTS: [string, string][] = [
  ["", "Default"],
  ['Inter,system-ui,-apple-system,"Segoe UI",sans-serif', "Modern sans"],
  ['Georgia,"Times New Roman",serif', "Classic serif"],
  ['"Trebuchet MS",Verdana,sans-serif', "Friendly"],
  ['"Palatino Linotype",Palatino,"Book Antiqua",serif', "Elegant"],
  ['ui-monospace,SFMono-Regular,Menlo,monospace', "Monospace"],
  ['Impact,"Arial Narrow Bold",sans-serif', "Poster"],
];

export const PALETTES: { name: string; accent: string; background: string; text: string }[] = [
  { name: "Indigo", accent: "#4f46e5", background: "#ffffff", text: "#1f2937" },
  { name: "Ocean", accent: "#0369a1", background: "#f0f9ff", text: "#0c4a6e" },
  { name: "Forest", accent: "#15803d", background: "#f7fdf9", text: "#14532d" },
  { name: "Sunset", accent: "#ea580c", background: "#fffaf5", text: "#431407" },
  { name: "Rose", accent: "#be123c", background: "#fff5f7", text: "#4c0519" },
  { name: "Mono", accent: "#111827", background: "#ffffff", text: "#111827" },
  { name: "Night", accent: "#818cf8", background: "#0b1020", text: "#e5e7eb" },
];

const SELECTOR = "style[data-sft-theme]";
const COLOR = /^#[0-9a-f]{6}$/i;

export function readTheme(doc: Document): Partial<Theme> {
  const css = doc.querySelector(SELECTOR)?.textContent ?? "";
  const get = (name: string) => css.match(new RegExp(`--${name}:([^;}]+)`))?.[1]?.trim();
  return { accent: get("accent"), background: get("sft-bg"), text: get("sft-text"), font: get("sft-font") };
}

export function themeCss(theme: Partial<Theme>): string {
  const accent = theme.accent && COLOR.test(theme.accent) ? theme.accent : undefined;
  const background = theme.background && COLOR.test(theme.background) ? theme.background : undefined;
  const text = theme.text && COLOR.test(theme.text) ? theme.text : undefined;
  const font = FONTS.some(([f]) => f && f === theme.font) ? theme.font : undefined;
  const vars = [accent && `--accent:${accent}`, background && `--sft-bg:${background}`, text && `--sft-text:${text}`, font && `--sft-font:${font}`].filter(Boolean);
  const body = [background && "background:var(--sft-bg)", text && "color:var(--sft-text)", font && "font-family:var(--sft-font)"].filter(Boolean);
  if (!vars.length) return "";
  // The navigation bar and light bands follow the page background so a dark palette stays readable.
  const bands = background ? "\n.nav,.soft{background:var(--sft-bg)}" : "";
  return `:root{${vars.join(";")}}${body.length ? `\nbody{${body.join(";")}}` : ""}${bands}`;
}

export function writeTheme(doc: Document, patch: Partial<Theme>) {
  const css = themeCss({ ...readTheme(doc), ...patch });
  let style = doc.querySelector(SELECTOR);
  if (!css) return style?.remove();
  if (!style) {
    style = doc.createElement("style");
    style.setAttribute("data-sft-theme", "");
  }
  style.textContent = css;
  // Last in <head>, but before the editor's own helper styles.
  const editor = doc.head.querySelector("style[data-sft-editor]");
  if (editor) editor.before(style);
  else doc.head.appendChild(style);
}
