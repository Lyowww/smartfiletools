/**
 * Device-local workspace storage (IndexedDB). Files, saved revisions and the untouched original live in the
 * browser, so nothing is uploaded. Cloud sync for signed-in users is a separate, documented step.
 *
 * Model: `files` holds metadata keyed by a stable id (independent of the name); `blobs` holds contents keyed
 * `${id}:orig` (never overwritten) and `${id}:${rev}` (one per saved revision, newest MAX_REVISIONS kept).
 */
import { detect, extOf, safeName, type Detection } from "./registry";

export interface WsFile {
  id: string;
  name: string;
  ext: string;
  mime: string;
  size: number;
  starred: boolean;
  trashed: boolean;
  createdAt: number;
  updatedAt: number;
  openedAt: number;
  /** Current revision number (0 = original upload / initial content). */
  rev: number;
  /** Revisions available for restore (oldest first). */
  revs: { rev: number; at: number; size: number; note?: string }[];
}

const DB = "smartfiletools-workspace";
const MAX_REVISIONS = 30;
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("files", { keyPath: "id" });
      req.result.createObjectStore("blobs");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(new Error("Local storage is unavailable in this browser."));
  });
  return dbp;
}

function tx<T>(
  stores: string[],
  mode: IDBTransactionMode,
  run: (t: IDBTransaction) => IDBRequest<T> | void,
): Promise<T | undefined> {
  return db().then(
    (d) =>
      new Promise((resolve, reject) => {
        const t = d.transaction(stores, mode);
        const r = run(t);
        t.oncomplete = () =>
          resolve(r ? (r as IDBRequest<T>).result : undefined);
        t.onerror = () => reject(t.error ?? new Error("Storage error"));
        t.onabort = () => reject(t.error ?? new Error("Storage error"));
      }),
  );
}

export async function listFiles(): Promise<WsFile[]> {
  return (
    (await tx<WsFile[]>(["files"], "readonly", (t) =>
      t.objectStore("files").getAll(),
    )) ?? []
  ).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getFile(id: string): Promise<WsFile | undefined> {
  return tx<WsFile>(["files"], "readonly", (t) =>
    t.objectStore("files").get(id),
  );
}

export async function getBlob(
  id: string,
  rev: number | "orig",
): Promise<Blob | undefined> {
  return tx<Blob>(["blobs"], "readonly", (t) =>
    t.objectStore("blobs").get(`${id}:${rev}`),
  );
}

const MIME: Record<string, string> = {
  txt: "text/plain",
  md: "text/markdown",
  json: "application/json",
  html: "text/html",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  xml: "application/xml",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

/** Inspect the real content of a file before it enters the workspace. */
export async function inspect(file: Blob, name: string): Promise<Detection> {
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  let entries: string[] | undefined;
  if (head[0] === 0x50 && head[1] === 0x4b) {
    try {
      const { default: JSZip } = await import("jszip");
      entries = Object.keys((await JSZip.loadAsync(file)).files).slice(0, 2000);
    } catch {
      entries = [];
    }
  }
  return detect(name, head, entries);
}

export async function addFile(
  blob: Blob,
  name: string,
  detection?: Detection,
): Promise<WsFile> {
  if (blob.size > MAX_FILE_BYTES)
    throw new Error("This file is larger than the 100 MB workspace limit.");
  const d = detection ?? (await inspect(blob, name));
  const clean = safeName(name);
  // When the content disagrees with the extension, fix the extension so the file opens in the right editor.
  const finalName =
    d.mismatch && d.ext !== "bin" && d.ext !== extOf(clean)
      ? `${clean.replace(/\.[^.]*$/, "")}.${d.ext}`
      : clean;
  const now = Date.now();
  const f: WsFile = {
    id: crypto.randomUUID(),
    name: finalName,
    ext: d.ext,
    mime: MIME[d.ext] ?? (blob.type || "application/octet-stream"),
    size: blob.size,
    starred: false,
    trashed: false,
    createdAt: now,
    updatedAt: now,
    openedAt: now,
    rev: 0,
    revs: [{ rev: 0, at: now, size: blob.size, note: "Original" }],
  };
  await tx(["files", "blobs"], "readwrite", (t) => {
    t.objectStore("blobs").put(blob, `${f.id}:orig`);
    t.objectStore("blobs").put(blob, `${f.id}:0`);
    t.objectStore("files").put(f);
  });
  return f;
}

async function update(id: string, fn: (f: WsFile) => WsFile): Promise<WsFile> {
  const cur = await getFile(id);
  if (!cur) throw new Error("File not found.");
  const next = fn({ ...cur });
  await tx(["files"], "readwrite", (t) => t.objectStore("files").put(next));
  return next;
}

/** Saves a new revision. The original upload and earlier revisions stay recoverable. */
export async function saveRevision(
  id: string,
  blob: Blob,
  opts: { name?: string; note?: string } = {},
): Promise<WsFile> {
  const cur = await getFile(id);
  if (!cur) throw new Error("File not found.");
  const rev = cur.revs[cur.revs.length - 1]!.rev + 1;
  const now = Date.now();
  const revs = [
    ...cur.revs,
    { rev, at: now, size: blob.size, note: opts.note },
  ];
  const drop =
    revs.length > MAX_REVISIONS
      ? revs.splice(1, revs.length - MAX_REVISIONS)
      : []; // never drop revision 0
  const name = opts.name ?? cur.name;
  const next: WsFile = {
    ...cur,
    name,
    ext: extOf(name) || cur.ext,
    size: blob.size,
    rev,
    revs,
    updatedAt: now,
  };
  await tx(["files", "blobs"], "readwrite", (t) => {
    t.objectStore("blobs").put(blob, `${id}:${rev}`);
    drop.forEach((r) => t.objectStore("blobs").delete(`${id}:${r.rev}`));
    t.objectStore("files").put(next);
  });
  return next;
}

/** Restoring creates a *new* revision from an old one, so nothing is lost. */
export async function restoreRevision(
  id: string,
  rev: number,
): Promise<WsFile> {
  const b = await getBlob(id, rev);
  if (!b) throw new Error("That version is no longer available.");
  return saveRevision(id, b, { note: `Restored v${rev}` });
}

export const rename = (id: string, name: string) =>
  update(id, (f) => ({
    ...f,
    name: safeName(name),
    ext: extOf(name) || f.ext,
    updatedAt: Date.now(),
  }));
export const setStarred = (id: string, starred: boolean) =>
  update(id, (f) => ({ ...f, starred }));
export const setTrashed = (id: string, trashed: boolean) =>
  update(id, (f) => ({ ...f, trashed }));
export const touchOpened = (id: string) =>
  update(id, (f) => ({ ...f, openedAt: Date.now() }));

export async function duplicate(id: string): Promise<WsFile> {
  const f = await getFile(id);
  const b = f && (await getBlob(id, f.rev));
  if (!f || !b) throw new Error("File not found.");
  const dot = f.name.lastIndexOf(".");
  const name =
    dot > 0
      ? `${f.name.slice(0, dot)} (copy)${f.name.slice(dot)}`
      : `${f.name} (copy)`;
  return addFile(b, name);
}

/** Autosaved working copy. Not a revision: it is replaced on every autosave and removed when the user saves. */
export interface Draft {
  blob: Blob;
  name?: string;
  at: number;
}
export async function putDraft(
  id: string,
  blob: Blob,
  name?: string,
): Promise<void> {
  await tx(["blobs"], "readwrite", (t) =>
    t
      .objectStore("blobs")
      .put({ blob, name, at: Date.now() } satisfies Draft, `${id}:draft`),
  );
}
export const getDraft = (id: string) =>
  tx<Draft>(["blobs"], "readonly", (t) =>
    t.objectStore("blobs").get(`${id}:draft`),
  );
export const clearDraft = (id: string) =>
  tx(["blobs"], "readwrite", (t) =>
    t.objectStore("blobs").delete(`${id}:draft`),
  ).then(() => undefined);

export async function deleteForever(id: string): Promise<void> {
  const f = await getFile(id);
  if (!f) return;
  await tx(["files", "blobs"], "readwrite", (t) => {
    f.revs.forEach((r) => t.objectStore("blobs").delete(`${id}:${r.rev}`));
    t.objectStore("blobs").delete(`${id}:orig`);
    t.objectStore("blobs").delete(`${id}:draft`);
    t.objectStore("files").delete(id);
  });
}

export const usage = async () =>
  (await listFiles()).reduce(
    (n, f) => n + f.revs.reduce((m, r) => m + r.size, 0),
    0,
  );
