import { browser } from "wxt/browser";
import { MAX_IMAGE_BYTES } from "@/lib/config";
import { button, el } from "@/lib/dom";
import { dropdown } from "@/lib/dropdown";
import { FriendlyError } from "@/lib/errors";
import { icon } from "@/lib/icons";
import { recognize, type OcrLang } from "@/lib/ocr";
import { busy, copyButton, dropZone, errorBox, field, filePicker, note, privacy, statusArea, type Context, type View } from "./shared";

export function scanView({ t }: Context, sendToAi: (text: string) => void): View & { read: (image: Blob) => void } {
  let image: Blob | null = null;
  let url = "";
  // Only the newest run may write to the screen.
  let turn = 0;

  const preview = el("img", { class: "preview", alt: "", hidden: true });
  const status = statusArea();
  const out = el("textarea", { rows: 9 });
  out.setAttribute("aria-label", t("ocrTitle"));
  const meta = el("p", { class: "muted small" });
  const beta = el("div", {});
  const toAi = button("", () => sendToAi(out.value));
  toAi.append(icon("sparkles", 16), t("sendToAi"));
  const result = el(
    "div",
    { class: "stack", hidden: true },
    el("div", { class: "section" }, el("h2", {}, t("ocrTitle")), el("div", { class: "editor card answer" }, out), meta),
    el("div", { class: "row" }, copyButton(t, () => out.value), toAi),
    beta,
  );

  const language = dropdown({
    label: t("ocrLanguage"),
    choices: [
      { value: "auto", label: t("langAuto"), icon: "A" },
      { value: "hye", label: t("langHy"), icon: "HY" },
      { value: "eng", label: t("langEn"), icon: "EN" },
      { value: "rus", label: t("langRu"), icon: "RU" },
    ],
    onChange: () => {
      if (image) read(image);
    },
  });

  async function go(blob: Blob) {
    const mine = ++turn;
    result.hidden = true;
    const bar = el("progress", { max: 1, value: 0 });
    const msg = el("p", { class: "muted" }, t("loadingEngine"));
    status.replaceChildren(...busy(msg, bar));
    try {
      const r = await recognize(blob, language.value as OcrLang, (s, p) => {
        msg.textContent = s === "loading" ? t("loadingEngine") : t("reading");
        bar.value = p;
      });
      if (mine !== turn) return;
      status.replaceChildren();
      if (!r.text) return status.append(note(t("nothingFound")));
      out.value = r.text;
      meta.textContent = `${t("confidence")}: ${Math.round(r.confidence)}%`;
      beta.replaceChildren(...(language.value === "auto" || language.value === "hye" ? [note(t("armenianNote"))] : []));
      result.hidden = false;
      result.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch (err) {
      if (mine === turn) status.replaceChildren(errorBox(t, err));
    }
  }

  function read(blob: Blob) {
    if (blob.size > MAX_IMAGE_BYTES) return status.replaceChildren(errorBox(t, new FriendlyError("errTooLarge")));
    image = blob;
    URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    preview.src = url;
    preview.hidden = false;
    void go(blob);
  }

  const take = (files: File[]) => {
    const file = files.find((f) => f.type.startsWith("image/"));
    if (file) read(file);
    else status.replaceChildren(errorBox(t, new FriendlyError("errUnsupported")));
  };

  const picker = filePicker("image/*", false, take);
  const shot = button("", () => void browser.runtime.sendMessage({ type: "panel-action-shot" }), "shot");
  shot.append(el("span", { class: "shot-icon" }, icon("scan", 24)), el("span", { class: "shot-text" }, el("strong", {}, t("scanShot")), el("small", {}, "Alt + Shift + S")), icon("chevron-right", 18));

  const root = el(
    "section",
    { class: "view" },
    shot,
    dropZone(t("scanDrop"), t("scanTypes"), picker.open),
    field(t("ocrLanguage"), language.root),
    preview,
    status,
    result,
    privacy(t("onDevice")),
    picker.input,
  );
  return { root, take, read };
}
