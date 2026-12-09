import test from "node:test";
import assert from "node:assert/strict";
import { adviseFile, correctedName, toolsFor } from "../src/lib/helper/file-advice";
import { setHandoff, takeHandoff } from "../src/lib/helper/file-handoff";
import { PLACES } from "../src/lib/helper/catalog";
import { detect } from "../src/lib/workspace/registry";

const text = (s: string) => new TextEncoder().encode(s);

test("a PDF named .txt is treated as a PDF and renamed", () => {
  const d = detect("report.txt", text("%PDF-1.4 ..."));
  const a = adviseFile(d, "report.txt");
  assert.equal(a.ext, "pdf");
  assert.equal(a.mismatch, true);
  assert.equal(a.open, "edit");
  assert.ok(a.tools.includes("compress"));
  assert.ok(a.converts.includes("docx"));
  assert.equal(correctedName("report.txt", d), "report.pdf");
});

test("the name is kept when it already matches", () => {
  const d = detect("a.pdf", text("%PDF-1.7"));
  assert.equal(correctedName("a.pdf", d), "a.pdf");
});

test("legacy Office files are explained, not opened as text", () => {
  const ole = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 1, 2]);
  const a = adviseFile(detect("old.doc", ole), "old.doc");
  assert.equal(a.note, "legacy");
});

test("every suggested tool exists in the helper catalog", () => {
  const ids = new Set(PLACES.map((p) => p.id));
  for (const ext of ["pdf", "png", "jpg", "txt", "md", "docx", "pptx", "xlsx", "csv", "srt"])
    for (const id of toolsFor(ext)) assert.ok(ids.has(id), `${ext}: ${id}`);
});

test("a handed-off file goes only to the page it was meant for, once", () => {
  const f = new File(["x"], "a.pdf");
  setHandoff(f, "/pdf/compress");
  assert.equal(takeHandoff("/pdf/merge"), null);
  assert.equal(takeHandoff("/pdf/compress"), f);
  assert.equal(takeHandoff("/pdf/compress"), null);
});
