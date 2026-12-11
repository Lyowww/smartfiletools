import { browser } from "wxt/browser";
import { button, el } from "@/lib/dom";
import { dropdown } from "@/lib/dropdown";
import { FriendlyError } from "@/lib/errors";
import { getLang, LANGS, LANG_NAMES, setLang, translator, type Lang } from "@/lib/i18n";
import { icon, type IconName } from "@/lib/icons";
import { watchJobs } from "@/lib/jobs";
import { dataUrlToBlob } from "@/lib/ocr";
import { logo, wordmark } from "@/lib/ui";
import { aiView } from "./ai";
import { convertView } from "./convert";
import { scanView } from "./scan";
import { errorBox, type Context, type View } from "./shared";
import { websiteView } from "./website";

type TabId = "convert" | "ai" | "scan" | "site";

const app = document.getElementById("app")!;

async function main() {
  const lang = await getLang();
  const ctx: Context = { lang, t: translator(lang) };
  const { t } = ctx;
  document.documentElement.lang = lang;

  const ai = aiView(ctx);
  const scan = scanView(ctx, (text) => {
    ai.setText(text);
    select("ai");
  });
  const views: Record<TabId, View> = { convert: convertView(ctx), ai, scan, site: websiteView(ctx) };
  const names: Record<TabId, [string, IconName]> = { convert: ["tabConvert", "convert"], ai: ["tabAi", "sparkles"], scan: ["tabScan", "scan"], site: ["tabSite", "globe"] };
  const ids = Object.keys(views) as TabId[];
  let current: TabId = "convert";

  const notice = el("div", {});
  const tabs = ids.map((id) => {
    const tab = button("", () => select(id), "tab");
    tab.id = `tab-${id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `view-${id}`);
    tab.append(icon(names[id][1], 16), el("span", {}, t(names[id][0])));
    views[id].root.id = `view-${id}`;
    views[id].root.setAttribute("role", "tabpanel");
    views[id].root.setAttribute("aria-labelledby", tab.id);
    return tab;
  });
  const bar = el("nav", { class: "tabs" }, ...tabs);
  bar.setAttribute("role", "tablist");
  bar.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = ids[(ids.indexOf(current) + step + ids.length) % ids.length]!;
    select(next);
    document.getElementById(`tab-${next}`)?.focus();
  });

  function select(id: TabId) {
    current = id;
    notice.replaceChildren();
    ids.forEach((other, i) => {
      views[other].root.hidden = other !== id;
      tabs[i]!.setAttribute("aria-selected", String(other === id));
      tabs[i]!.tabIndex = other === id ? 0 : -1;
    });
    void browser.storage.local.set({ tab: id });
  }

  // Changing the language rebuilds the whole panel.
  const language = dropdown({
    label: t("language"),
    value: lang,
    choices: LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] })),
    onChange: (v) => void setLang(v as Lang),
  });
  language.root.classList.add("lang");

  app.replaceChildren(
    el("header", { class: "bar" }, el("div", { class: "top" }, logo(32), wordmark(), language.root), bar),
    el("main", {}, notice, ...ids.map((id) => views[id].root)),
  );

  const saved = (await browser.storage.local.get("tab")).tab as TabId | undefined;
  select(saved && ids.includes(saved) ? saved : "convert");

  // A file dropped anywhere goes to the open tab (or to Convert), and never replaces the panel.
  document.addEventListener("dragover", (e) => {
    e.preventDefault();
    app.classList.add("dragging");
  });
  document.addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) app.classList.remove("dragging");
  });
  const receive = (files: File[]) => {
    if (!views[current].take) select("convert");
    views[current].take?.(files);
  };
  document.addEventListener("drop", (e) => {
    e.preventDefault();
    app.classList.remove("dragging");
    const files = [...(e.dataTransfer?.files ?? [])];
    if (files.length) receive(files);
  });
  document.addEventListener("paste", (e) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (!files.length) return; // plain text pastes into the focused box as usual
    e.preventDefault();
    receive(files);
  });

  const windowId = (await browser.windows.getCurrent()).id!;
  await watchJobs(windowId, (job) => {
    if (job.kind === "ai") {
      select("ai");
      ai.setText(job.text);
    } else if (job.kind === "ocr") {
      select("scan");
      void dataUrlToBlob(job.image).then(scan.read);
    } else {
      select("scan");
      notice.replaceChildren(errorBox(t, new FriendlyError(job.key)));
    }
  });
}

browser.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.lang) location.reload();
});

void main();
