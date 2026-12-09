import { browser } from "wxt/browser";
import { SITE_ORIGIN } from "@/lib/config";
import { getLang, LANGS, LANG_NAMES, setLang, translator, type Lang } from "@/lib/i18n";
import { siteUrl, TOOLS } from "@/lib/tools";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function render() {
  const lang = await getLang();
  const t = translator(lang);
  document.documentElement.lang = lang;
  $("qLabel").textContent = t("searchLabel");
  ($("q") as HTMLInputElement).placeholder = t("searchPlaceholder");
  $("quickH").textContent = t("quickActions");
  $("shot").textContent = t("actShot");
  $("pdf").textContent = t("actPdf");
  $("popH").textContent = t("popularTools");
  const site = $<HTMLAnchorElement>("site");
  site.textContent = t("openSite");
  site.href = siteUrl(SITE_ORIGIN, lang, "/", "popup");
  const sel = $<HTMLSelectElement>("lang");
  sel.setAttribute("aria-label", t("language"));
  if (!sel.options.length) for (const l of LANGS) sel.add(new Option(LANG_NAMES[l], l));
  sel.value = lang;
  drawGrid(lang, ($("q") as HTMLInputElement).value);
}

function drawGrid(lang: Lang, query: string) {
  const t = translator(lang);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = TOOLS.filter((tool) => words.every((w) => `${tool.name[lang]} ${tool.name.en} ${tool.words}`.toLowerCase().includes(w)));
  const grid = $("grid");
  grid.replaceChildren(
    ...list.map((tool) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = siteUrl(SITE_ORIGIN, lang, tool.path, "popup");
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = tool.name[lang];
      li.append(a);
      return li;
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
$("lang").addEventListener("change", async (e) => {
  await setLang((e.target as HTMLSelectElement).value as Lang);
  await render();
});
$("shot").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "popup-action-shot" });
  window.close();
});
$("pdf").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "popup-action-pdf" });
  window.close();
});
void render();
$("q").focus();
