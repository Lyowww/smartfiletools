/**
 * One place that decides which upload area gets a dropped or pasted file.
 *
 * A file dropped or pasted inside a registered area goes to that area. Anywhere else on the page it goes
 * to the page's main area (`fallback`), and only to one inside the open dialog when there is a dialog.
 * A file that nothing takes is ignored, instead of the browser opening it and leaving the page.
 */
export interface FileTarget {
  element: () => HTMLElement | null;
  /** `inside` is false when the file was dropped or pasted elsewhere on the page. */
  onFiles: (files: File[], inside: boolean) => void;
  setDragging: (on: boolean) => void;
  /** Also take files dropped or pasted elsewhere on the page. */
  fallback: boolean;
}

const targets = new Set<FileTarget>();
let installed = false;
let hovered: FileTarget | null = null;
let hoverTimer: ReturnType<typeof setTimeout> | undefined;
let pasted = 0;

const isInside = (t: FileTarget, from: EventTarget | null) => from instanceof Node && Boolean(t.element()?.contains(from));

function deliver(target: FileTarget | null, files: File[], from: EventTarget | null) {
  if (target && files.length) target.onFiles(files, isInside(target, from));
}

function find(from: EventTarget | null): FileTarget | null {
  const shown = [...targets]
    .map((t) => ({ t, el: t.element() }))
    .filter((x): x is { t: FileTarget; el: HTMLElement } => Boolean(x.el && x.el.getClientRects().length));
  if (from instanceof Node) {
    const around = shown.filter((x) => x.el.contains(from));
    const inner = around.find((x) => !around.some((o) => o !== x && x.el.contains(o.el)));
    if (inner) return inner.t;
  }
  const modal = [...document.querySelectorAll<HTMLElement>('[aria-modal="true"]')].pop();
  const open = shown.filter((x) => x.t.fallback && (!modal || modal.contains(x.el)));
  // The first one on the page.
  open.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  return open[0]?.t ?? null;
}

function hover(next: FileTarget | null) {
  clearTimeout(hoverTimer);
  if (hovered !== next) {
    hovered?.setDragging(false);
    next?.setDragging(true);
    hovered = next;
  }
  // "dragover" repeats while a file is held over the page, so silence means it has left.
  if (next) hoverTimer = setTimeout(() => hover(null), 200);
}

const carriesFiles = (data: DataTransfer | null): data is DataTransfer => Boolean(data?.types.includes("Files"));

const EXTENSION: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};

/** Screenshots all arrive as "image.png"; give each its own name so a list of them stays readable. */
export function namePasted(file: { name: string; type: string }, n: number): string | null {
  const ext = EXTENSION[file.type];
  if (!ext) return null;
  if (file.name && !/^image\.\w+$/i.test(file.name) && file.name.includes(".")) return null;
  return `pasted-${ext === "pdf" ? "file" : "image"}-${n}.${ext}`;
}

/** Files on the clipboard, with usable names. */
export function pastedFiles(data: DataTransfer): File[] {
  let files = Array.from(data.files);
  if (files.length === 0) {
    files = Array.from(data.items)
      .filter((i) => i.kind === "file")
      .map((i) => i.getAsFile())
      .filter((f): f is File => Boolean(f));
  }
  return files.map((f) => {
    const name = namePasted(f, pasted + 1);
    if (!name) return f;
    pasted++;
    return new File([f], name, { type: f.type, lastModified: f.lastModified });
  });
}

/**
 * Whether a paste into a text box is meant as text. Office apps put a picture of the selection next to
 * the text; copying a file in the file manager puts only its name there.
 */
export function isTextPaste(text: string, fileNames: string[]): boolean {
  const lines = text.split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean);
  return lines.some((l) => !fileNames.some((n) => l === n || l.endsWith(`/${n}`)));
}

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["file", "button", "checkbox", "radio", "range"].includes((el as HTMLInputElement).type)));

function install() {
  if (installed) return;
  installed = true;
  addEventListener("dragover", (e) => {
    // Something nearer (an editor, a sortable list) has already taken it.
    if (!carriesFiles(e.dataTransfer) || e.defaultPrevented) return;
    e.preventDefault();
    const target = find(e.target);
    e.dataTransfer.dropEffect = target ? "copy" : "none";
    hover(target);
  });
  addEventListener("drop", (e) => {
    hover(null);
    if (!carriesFiles(e.dataTransfer) || e.defaultPrevented) return;
    e.preventDefault();
    deliver(find(e.target), Array.from(e.dataTransfer.files), e.target);
  });
  addEventListener("paste", (e) => {
    const data = e.clipboardData;
    if (!data || e.defaultPrevented) return;
    const names = Array.from(data.files, (f) => f.name);
    if (isEditable(e.target) && isTextPaste(data.getData("text/plain"), names)) return;
    const target = find(e.target);
    if (!target) return;
    const files = pastedFiles(data);
    if (!files.length) return;
    e.preventDefault();
    deliver(target, files, e.target);
  });
}

export function registerFileTarget(target: FileTarget): () => void {
  install();
  targets.add(target);
  return () => {
    targets.delete(target);
    if (hovered === target) hovered = null;
  };
}
