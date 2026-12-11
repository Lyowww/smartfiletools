import { browser } from "wxt/browser";
import { SITE_ORIGIN } from "@/lib/config";
import { el } from "@/lib/dom";
import { dropdown } from "@/lib/dropdown";
import { icon } from "@/lib/icons";
import { badge, logo, wordmark } from "@/lib/ui";
import { getLang, LANGS, LANG_NAMES, setLang, translator, type Lang } from "@/lib/i18n";
import { siteUrl, TOOLS } from "@/lib/tools";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function render() {
  const lang = await getLang();
  const t = translator(lang);
  document.documentElement.lang = lang;
  $("qLabel").textContent = t("searchLabel");
  ($("q") as HTMLInputElement).placeholder = t("searchPlaceholder");
  $("brand").replaceChildren(logo(32), wordmark());
  $("shot").replaceChildren(badge("scan", "violet", 18), el("span", { class: "tile-label" }, t("actShot")));
  $("pdf").replaceChildren(badge("pdf", "rose", 18), el("span", { class: "tile-label" }, t("actPdf")));
  $("popH").textContent = t("popularTools");
  const site = $<HTMLAnchorElement>("site");
  site.textContent = t("openSite");
  site.href = siteUrl(SITE_ORIGIN, lang, "/", "popup");
  $("panel").replaceChildren(
    el("span", { class: "hero-icon" }, icon("panel", 22)),
    el("span", { class: "hero-text" }, el("strong", {}, t("openPanel")), el("small", {}, t("panelPitch"))),
    icon("chevron-right", 18),
  );
  const language = dropdown({
    label: t("language"),
    value: lang,
    choices: LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] })),
    onChange: async (v) => {
      await setLang(v as Lang);
      await render();
    },
  });
  $("lang").replaceChildren(language.root);
  drawGrid(lang, ($("q") as HTMLInputElement).value);
}

function drawGrid(lang: Lang, query: string) {
  const t = translator(lang);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = TOOLS.filter((tool) => words.every((w) => `${tool.name[lang]} ${tool.name.en} ${tool.words}`.toLowerCase().includes(w)));
  const grid = $("grid");
  grid.replaceChildren(
    ...list.map((tool) => {
      const a = el("a", { class: "tile", href: siteUrl(SITE_ORIGIN, lang, tool.path, "popup"), target: "_blank", rel: "noopener" }, badge(...tool.look), el("span", { class: "tile-label" }, tool.name[lang]));
      return el("li", {}, a);
    }),
  );
  const empty = $("empty");
  empty.hidden = list.length > 0;
  if (!list.length) {
    empty.textContent = `${t("noMatch")}: `;
    const a = document.createElement("a");
    a.href = siteUrl(SITE_ORIGIN, lang, "/convert", "popup");
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "smartfiletools.app";
    empty.append(a);
  }
}

$("q").addEventListener("input", async () => drawGrid(await getLang(), ($("q") as HTMLInputElement).value));
$("q").addEventListener("keydown", (e) => {
  if (e.key === "Enter") ($("grid").querySelector("a") as HTMLAnchorElement | null)?.click();
});
// The window id is looked up ahead of time: opening the panel must happen directly in the click.
let windowId: number | undefined;
void browser.windows.getCurrent().then((w) => (windowId = w.id));
const openPanel = () => (windowId === undefined ? Promise.resolve() : browser.sidePanel.open({ windowId }));
$("panel").addEventListener("click", async () => {
  await openPanel();
  window.close();
});
$("shot").addEventListener("click", async () => {
  await openPanel();
  await browser.runtime.sendMessage({ type: "popup-action-shot" });
  window.close();
});
$("pdf").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "popup-action-pdf" });
  window.close();
});
void render();
$("q").focus();
