import { el } from "./dom";
import { icon, type IconName } from "./icons";

export type Tone = "violet" | "blue" | "teal" | "green" | "amber" | "rose";

/** A rounded square with a tinted icon. */
export const badge = (name: IconName, tone: Tone, size = 20) => el("span", { class: `badge tone-${tone}` }, icon(name, size));

/** A tappable card: tinted icon above a short label, or beside it in a row. */
export function tile(name: IconName, tone: Tone, label: string, onClick: () => void, cls = "tile") {
  const b = el("button", { class: cls, type: "button" }, badge(name, tone), el("span", { class: "tile-label" }, label));
  b.addEventListener("click", onClick);
  return b;
}

export function iconButton(name: IconName, label: string, onClick: () => void, cls = "icon-btn") {
  const b = el("button", { class: cls, type: "button", title: label }, icon(name, 16));
  b.setAttribute("aria-label", label);
  b.addEventListener("click", onClick);
  return b;
}

/** "sf." monogram glyph, the same outlines as the website's logo (src/components/ui/logo.tsx). */
const SF_PATH = "M543 26Q337 26 202.5 -68.0Q68 -162 54 -332H344Q352 -263 402.0 -224.0Q452 -185 538 -185Q620 -185 667.0 -216.0Q714 -247 714 -296Q714 -338 677.5 -363.5Q641 -389 577 -402L392 -438Q78 -498 78 -746Q78 -896 199.0 -987.0Q320 -1078 526 -1078Q731 -1078 856.0 -982.0Q981 -886 985 -721H712Q711 -784 661.5 -826.5Q612 -869 534 -869Q458 -869 415.0 -836.5Q372 -804 372 -757Q372 -716 405.5 -690.0Q439 -664 500 -651L700 -612Q860 -581 935.5 -510.5Q1011 -440 1011 -323Q1011 -218 951.5 -139.5Q892 -61 786.5 -17.5Q681 26 543 26ZM1702.08 -1056V-825H1486.08V0H1192.08V-825H1001.08V-1056H1192.08V-1193Q1192.08 -1490 1535.08 -1490H1702.08V-1259H1602.08Q1538.08 -1259 1512.08 -1232.5Q1486.08 -1206 1486.08 -1143V-1056Z";

/** The SmartFileTools mark: an Ink tile (Paper in dark mode) with "sf" and a small indigo square. */
export function logo(size = 34): HTMLElement {
  const span = el("span", { class: "logo" });
  // A constant string written by us, so parsing it as markup is safe.
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><rect class="tile-bg" width="24" height="24" rx="6.5"/><path class="glyph" transform="translate(3.37 18.04) scale(0.00825)" d="${SF_PATH}"/><rect class="dot" x="17.55" y="15.44" width="2.6" height="2.6" rx=".65"/></svg>`;
  return span;
}

/** The name in lowercase; the dot of the "i" in "file" is the indigo square (drawn in CSS). */
export const wordmark = () => {
  const name = el("span", { class: "wordmark" }, "smartf", el("span", {}, "ı"), "letools");
  name.setAttribute("aria-label", "SmartFileTools");
  return name;
};
