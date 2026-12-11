import { button, el } from "@/lib/dom";
import { fromException } from "@/lib/errors";
import type { Lang, T } from "@/lib/i18n";
import { icon, type IconName } from "@/lib/icons";

export interface Context {
  lang: Lang;
  t: T;
}

export interface View {
  root: HTMLElement;
  /** Files dropped or pasted while this tab is open. */
  take?: (files: File[]) => void;
}

export const errorBox = (t: T, err: unknown, ...extra: Node[]) => {
  const f = fromException(err);
  const box = el("div", { class: "alert" }, icon("alert", 18), el("span", {}, t(f.key, f.vars), " ", ...extra));
  box.setAttribute("role", "alert");
  return box;
};

export const note = (text: string, name: IconName = "info") => el("p", { class: "note" }, icon(name, 18), el("span", {}, text));

export const privacy = (text: string) => el("p", { class: "private" }, icon("shield", 15), el("span", {}, text));

export const statusArea = () => {
  const status = el("div", { class: "status" });
  status.setAttribute("aria-live", "polite");
  return status;
};

export const busy = (label: HTMLElement | string, bar = el("progress", {})) => [typeof label === "string" ? el("p", { class: "muted" }, label) : label, bar];

export function copyButton(t: T, get: () => string) {
  const label = el("span", {}, t("copy"));
  const b = button("", async () => {
    await navigator.clipboard.writeText(get());
    label.textContent = t("copied");
    setTimeout(() => (label.textContent = t("copy")), 1500);
  }, "btn primary");
  b.append(icon("copy", 16), label);
  return b;
}

/** A hidden file input and the function that opens the chooser. */
export function filePicker(accept: string, multiple: boolean, onFiles: (files: File[]) => void) {
  const input = el("input", { type: "file", accept, multiple, hidden: true });
  input.addEventListener("change", () => {
    onFiles([...(input.files ?? [])]);
    input.value = "";
  });
  return { input, open: () => input.click() };
}

export function dropZone(title: string, hint: string, open: () => void) {
  const zone = button("", open, "drop");
  zone.append(el("span", { class: "drop-icon" }, icon("upload", 26)), el("strong", {}, title), el("span", { class: "muted small" }, hint));
  return zone;
}

export const field = (label: string, control: HTMLElement) => el("div", { class: "labelled" }, el("span", {}, label), control);
