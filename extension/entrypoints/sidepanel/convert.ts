import { formatBytes } from "@site/core/files";
import { SITE_ORIGIN } from "@/lib/config";
import { button, el } from "@/lib/dom";
import { dropdown } from "@/lib/dropdown";
import { FriendlyError } from "@/lib/errors";
import { actionsFor, inspect, MAX_TOTAL_BYTES, runAction, type Action, type Input, type Options, type Output } from "@/lib/files";
import { icon, type IconName } from "@/lib/icons";
import { siteUrl } from "@/lib/tools";
import { badge, iconButton, tile, type Tone } from "@/lib/ui";
import { busy, dropZone, errorBox, field, filePicker, note, privacy, statusArea, type Context, type View } from "./shared";

const LOOK: Record<Action, [key: string, IconName, Tone]> = {
  merge: ["actMerge", "merge", "violet"],
  compress: ["actCompress", "compress", "green"],
  word: ["actWord", "text", "blue"],
  imagesPdf: ["actImagesPdf", "images", "amber"],
  split: ["actSplit", "split", "rose"],
  pdfJpg: ["actPdfJpg", "image", "teal"],
  text: ["actText", "summary", "violet"],
  extract: ["actExtract", "extract", "amber"],
  rotate: ["actRotate", "rotate", "blue"],
  pdfPng: ["actPdfPng", "image", "green"],
  imageFormat: ["actImageFormat", "convert", "teal"],
};

/** Shown before any file is chosen: pick the job first, then the file. */
const QUICK: Action[] = ["merge", "compress", "word", "imagesPdf", "split", "pdfJpg"];

function save(file: Output) {
  const url = URL.createObjectURL(file.blob);
  el("a", { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const typeBadge = (name: string) => (/\.pdf$/i.test(name) ? badge("pdf", "rose") : /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(name) ? badge("image", "teal") : badge("text", "blue"));

export function convertView({ t, lang }: Context): View {
  let inputs: Input[] = [];
  let action: Action | null = null;
  const options: Options = { format: "jpg", pageSize: "a4", angle: 90, pages: "" };

  const root = el("section", { class: "view" });
  const status = statusArea();
  const picker = filePicker("application/pdf,image/*", true, (f) => void take(f));

  async function take(files: File[]) {
    const found = await Promise.all(files.map(inspect));
    const good = found.filter((f): f is Input => !!f);
    const next = [...inputs, ...good];
    status.replaceChildren();
    if (next.reduce((n, i) => n + i.file.size, 0) > MAX_TOTAL_BYTES) status.append(errorBox(t, new FriendlyError("errBig")));
    else inputs = next;
    if (good.length < files.length) {
      const link = el("a", { href: siteUrl(SITE_ORIGIN, lang, "/convert", "panel"), target: "_blank", rel: "noopener" }, "smartfiletools.app");
      status.append(errorBox(t, new FriendlyError("errFileType"), link));
    }
    draw();
  }

  function fileRow(input: Input, index: number) {
    const move = (by: number) => {
      const [item] = inputs.splice(index, 1);
      inputs.splice(index + by, 0, item!);
      draw();
    };
    const named = (name: IconName, key: string, run: () => void, disabled = false) => {
      const b = iconButton(name, `${t(key)}: ${input.file.name}`, run);
      b.disabled = disabled;
      return b;
    };
    return el(
      "li",
      { class: "file card" },
      input.kind === "pdf" ? badge("pdf", "rose") : badge("image", "teal"),
      el("span", { class: "file-name" }, el("span", {}, input.file.name), el("small", {}, formatBytes(input.file.size))),
      ...(inputs.length > 1 ? [named("arrow-up", "moveUp", () => move(-1), index === 0), named("arrow-down", "moveDown", () => move(1), index === inputs.length - 1)] : []),
      named("x", "remove", () => {
        inputs.splice(index, 1);
        status.replaceChildren();
        draw();
      }),
    );
  }

  function settings(current: Action): HTMLElement[] {
    const pick = (label: string, value: string, choices: [string, string][], set: (v: string) => void) =>
      field(label, dropdown({ label, value, choices: choices.map(([v, l]) => ({ value: v, label: l })), onChange: set }).root);
    if (current === "imageFormat") return [pick(t("format"), options.format, [["jpg", "JPG"], ["png", "PNG"], ["webp", "WEBP"]], (v) => (options.format = v as Options["format"]))];
    if (current === "imagesPdf") return [pick(t("pageSize"), options.pageSize, [["a4", "A4"], ["letter", "Letter"], ["fit", t("sizeFit")]], (v) => (options.pageSize = v as Options["pageSize"]))];
    if (current === "rotate") return [pick(t("angle"), String(options.angle), [["90", t("turnRight")], ["270", t("turnLeft")], ["180", t("turnOver")]], (v) => (options.angle = Number(v) as Options["angle"]))];
    if (current === "split" || current === "extract") {
      const pages = el("input", { class: "field", type: "text", value: options.pages, placeholder: "1-3, 5" });
      pages.addEventListener("input", () => (options.pages = pages.value));
      return [el("label", { class: "labelled" }, el("span", {}, t("pages")), pages), ...(current === "split" ? [el("p", { class: "muted small" }, t("splitHint"))] : [])];
    }
    if (current === "compress") return [note(t("compressHint"))];
    return [];
  }

  function results(files: Output[], noteKey?: string) {
    const list = el(
      "ul",
      { class: "files" },
      ...files.map((f) => {
        const get = button("", () => save(f), files.length > 1 ? "btn" : "btn primary");
        get.append(icon("download", 16), t("download"));
        return el("li", { class: "file card result-file" }, typeBadge(f.name), el("span", { class: "file-name" }, el("span", {}, f.name), el("small", {}, formatBytes(f.blob.size))), get);
      }),
    );
    let zip: HTMLElement | null = null;
    if (files.length > 1) {
      zip = button("", async () => {
        const { default: JSZip } = await import("jszip");
        const archive = new JSZip();
        for (const f of files) archive.file(f.name, f.blob);
        save({ name: "smartfiletools.zip", blob: await archive.generateAsync({ type: "blob" }) });
      }, "btn primary big");
      zip.append(icon("download", 18), t("downloadZip"));
    }
    status.replaceChildren(el("p", { class: "done" }, el("i", {}, icon("check", 15)), t("done")), ...(noteKey ? [note(t(noteKey))] : []), list, ...(zip ? [zip] : []));
    status.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function draw() {
    if (!inputs.length) {
      const quick = QUICK.map((a) =>
        tile(LOOK[a][1], LOOK[a][2], t(LOOK[a][0]), () => {
          action = a;
          picker.open();
        }),
      );
      root.replaceChildren(
        dropZone(t("dropTitle"), t("dropHint"), () => {
          action = null;
          picker.open();
        }),
        status,
        el("div", { class: "section" }, el("h2", {}, t("quickTools")), el("div", { class: "tiles" }, ...quick)),
        privacy(t("onDevice")),
        picker.input,
      );
      return;
    }

    const available = actionsFor(inputs);
    if (!action || !available.includes(action)) action = available[0]!;
    const tiles = available.map((a) => {
      const b = tile(LOOK[a][1], LOOK[a][2], t(LOOK[a][0]), () => {
        action = a;
        status.replaceChildren();
        draw();
      });
      b.setAttribute("aria-pressed", String(a === action));
      return b;
    });
    const go = button("", async () => {
      go.disabled = true;
      status.replaceChildren(...busy(t("working")));
      try {
        const r = await runAction(action!, inputs, options);
        results(r.files, r.note);
      } catch (err) {
        status.replaceChildren(errorBox(t, err));
      } finally {
        go.disabled = false;
      }
    }, "btn primary big");
    go.dataset.go = "";
    go.append(el("span", {}, t(LOOK[action][0])), icon("arrow-right", 18));
    const add = button("", picker.open, "drop slim");
    add.append(icon("plus", 16), t("addMore"));
    const clear = button(t("clear"), () => {
      inputs = [];
      action = null;
      status.replaceChildren();
      draw();
    }, "link");

    root.replaceChildren(
      el("div", { class: "section" }, el("div", { class: "files-head" }, el("h2", {}, `${t("files")} · ${inputs.length}`), clear), el("ul", { class: "files" }, ...inputs.map(fileRow)), add),
      el("div", { class: "section" }, el("h2", {}, t("whatToDo")), el("div", { class: "tiles" }, ...tiles)),
      el("div", { class: "settings" }, ...settings(action)),
      go,
      status,
      picker.input,
    );
  }

  draw();
  return { root, take: (f) => void take(f) };
}
