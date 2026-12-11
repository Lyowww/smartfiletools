import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { MAX_IMAGE_BYTES } from "@/lib/config";
import { getLang, translator } from "@/lib/i18n";
import { sendJob, type Job } from "@/lib/jobs";

type Tab = { id?: number; windowId?: number; url?: string };

const IDS = { ocrImage: "sft-ocr-image", ai: "sft-ai-selection", pdf: "sft-save-pdf", shot: "sft-shot-ocr" } as const;

async function buildMenus() {
  const t = translator(await getLang());
  await browser.contextMenus.removeAll();
  browser.contextMenus.create({ id: IDS.ocrImage, title: t("menuOcrImage"), contexts: ["image"] });
  browser.contextMenus.create({ id: IDS.ai, title: t("menuAiSelection"), contexts: ["selection"] });
  browser.contextMenus.create({ id: IDS.pdf, title: t("menuSavePdf"), contexts: ["page"] });
  browser.contextMenus.create({ id: IDS.shot, title: t("menuShotOcr"), contexts: ["page"] });
}

/** Chrome only opens the side panel straight from a click or shortcut, so call this before any `await`. */
function openPanel(tab: Tab) {
  if (tab.windowId !== undefined) void browser.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
}

const show = (tab: Tab, job: Job) => sendJob(tab.windowId as number, job);
const notice = (tab: Tab, key: string) => show(tab, { kind: "notice", key });

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

/** Takes a picture of the visible tab and cuts out a rectangle (in CSS pixels). */
async function captureArea(tab: Tab, rect: { x: number; y: number; w: number; h: number }, dpr: number): Promise<string> {
  const shot = await browser.tabs.captureVisibleTab(tab.windowId as number, { format: "png" });
  const bitmap = await createImageBitmap(await (await fetch(shot)).blob());
  const sx = Math.max(0, Math.round(rect.x * dpr));
  const sy = Math.max(0, Math.round(rect.y * dpr));
  const sw = Math.min(bitmap.width - sx, Math.round(rect.w * dpr));
  const sh = Math.min(bitmap.height - sy, Math.round(rect.h * dpr));
  if (sw < 4 || sh < 4) throw new Error("empty");
  const canvas = new OffscreenCanvas(sw, sh);
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
  bitmap.close();
  return blobToDataUrl(await canvas.convertToBlob({ type: "image/png" }));
}

const isBlocked = (tab: Tab) => !tab.id || !/^https?:|^file:/.test(tab.url ?? "") || /^https:\/\/(chrome\.google\.com\/webstore|chromewebstore\.google\.com)/.test(tab.url ?? "");

/** Right-click on an image: read it in the page when allowed, otherwise cut it out of a screenshot. */
async function ocrImage(tab: Tab, src: string) {
  if (isBlocked(tab)) return notice(tab, "errPageBlocked");
  const [res] = await browser.scripting.executeScript({
    target: { tabId: tab.id! },
    args: [src, MAX_IMAGE_BYTES],
    func: async (url: string, max: number) => {
      const rectFor = () => {
        const img = [...document.images].find((i) => i.currentSrc === url || i.src === url);
        if (!img) return null;
        img.scrollIntoView({ block: "center", inline: "center" });
        const r = img.getBoundingClientRect();
        const x = Math.max(0, r.left), y = Math.max(0, r.top);
        return { x, y, w: Math.min(innerWidth, r.right) - x, h: Math.min(innerHeight, r.bottom) - y, dpr: devicePixelRatio };
      };
      try {
        const blob = await (await fetch(url)).blob();
        if (!blob.type.startsWith("image/") || blob.type.includes("svg")) throw new Error("type");
        if (blob.size > max) return { error: "large" as const };
        const dataUrl = await new Promise<string>((ok, no) => {
          const f = new FileReader();
          f.onload = () => ok(String(f.result));
          f.onerror = () => no(f.error);
          f.readAsDataURL(blob);
        });
        return { dataUrl };
      } catch {
        return { rect: rectFor() };
      }
    },
  });
  const out = res?.result as { dataUrl?: string; error?: string; rect?: { x: number; y: number; w: number; h: number; dpr: number } | null } | undefined;
  if (out?.error === "large") return notice(tab, "errTooLarge");
  if (out?.dataUrl) return show(tab, { kind: "ocr", image: out.dataUrl });
  if (out?.rect) {
    await new Promise((r) => setTimeout(r, 200)); // let the scroll settle before the picture is taken
    try {
      return await show(tab, { kind: "ocr", image: await captureArea(tab, out.rect, out.rect.dpr) });
    } catch {
      return notice(tab, "errNoImage");
    }
  }
  return notice(tab, "errNoImage");
}

async function screenshotOcr(tab: Tab) {
  // Without a click on the page, Chrome hides the tab's address and refuses to script it.
  if (!tab.url) return notice(tab, "errNeedClick");
  if (isBlocked(tab)) return notice(tab, "errPageBlocked");
  const t = translator(await getLang());
  try {
    await browser.scripting.executeScript({ target: { tabId: tab.id! }, args: [t("selectHint")], func: (hint: string) => void ((window as unknown as { __sftHint?: string }).__sftHint = hint) });
    await browser.scripting.executeScript({ target: { tabId: tab.id! }, files: ["/content-scripts/select-area.js"] });
  } catch {
    await notice(tab, "errNeedClick");
  }
}

async function savePdf(tab: Tab) {
  if (isBlocked(tab)) return notice(tab, "errPageBlocked");
  // The browser's own print window offers "Save as PDF" and handles fonts, pages and links.
  await browser.scripting.executeScript({ target: { tabId: tab.id! }, func: () => window.print() });
}

async function activeTab(): Promise<Tab> {
  return (await browser.tabs.query({ active: true, currentWindow: true }))[0] ?? {};
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => void buildMenus());
  browser.runtime.onStartup.addListener(() => void buildMenus());
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.lang) void buildMenus();
  });

  browser.contextMenus.onClicked.addListener((info, tab) => {
    const t: Tab = tab ?? {};
    if (info.menuItemId === IDS.pdf) return void savePdf(t);
    openPanel(t);
    if (info.menuItemId === IDS.ocrImage && info.srcUrl) void ocrImage(t, info.srcUrl);
    else if (info.menuItemId === IDS.ai && info.selectionText) void show(t, { kind: "ai", text: info.selectionText });
    else if (info.menuItemId === IDS.shot) void screenshotOcr(t);
  });

  browser.commands.onCommand.addListener((command, tab) => {
    if (command !== "screenshot-ocr" || !tab) return;
    openPanel(tab);
    void screenshotOcr(tab);
  });

  browser.runtime.onMessage.addListener((msg: { type?: string; rect?: { x: number; y: number; w: number; h: number }; dpr?: number }, sender) => {
    if (msg?.type === "popup-action-shot" || msg?.type === "panel-action-shot") void activeTab().then(screenshotOcr);
    else if (msg?.type === "popup-action-pdf") void activeTab().then(savePdf);
    else if (msg?.type === "area-selected" && msg.rect && sender.tab) {
      const tab = sender.tab as Tab;
      void captureArea(tab, msg.rect, msg.dpr ?? 1).then(
        (image) => show(tab, { kind: "ocr", image }),
        () => notice(tab, "errGeneric"),
      );
    }
    return false;
  });
});
