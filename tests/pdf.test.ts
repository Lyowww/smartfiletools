import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import {
  extractPages,
  getPageCount,
  imagesToPdf,
  mergePdfs,
  optimizePdf,
  PdfError,
  readMetadata,
  reorderPages,
  rotatePages,
  splitPdf,
  watermarkPdf,
  writeMetadata,
} from "../src/lib/pdf/operations";
import { chunkPages, parsePageRanges } from "../src/lib/pdf/page-ranges";

async function makePdf(pages: number, label = "P"): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const p = doc.addPage([200 + i, 300]); // width encodes original index
    p.drawText(`${label}${i + 1}`, { x: 20, y: 150, size: 12, font });
  }
  return doc.save();
}

const widths = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPages().map((p) => Math.round(p.getWidth()));

// 1x1 transparent PNG
const PNG = Uint8Array.from(
  Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"),
);

describe("page ranges", () => {
  it("parses lists, ranges and open ranges", () => {
    assert.deepEqual(parsePageRanges("1-3, 5, 8-", 9), { ok: true, pages: [0, 1, 2, 4, 7, 8] });
    assert.deepEqual(parsePageRanges("-2", 5), { ok: true, pages: [0, 1] });
    assert.deepEqual(parsePageRanges("3-1", 5), { ok: true, pages: [2, 1, 0] });
  });
  it("rejects out-of-range and garbage", () => {
    assert.equal(parsePageRanges("0", 5).ok, false);
    assert.equal(parsePageRanges("6", 5).ok, false);
    assert.equal(parsePageRanges("abc", 5).ok, false);
    assert.equal(parsePageRanges("", 5).ok, false);
    assert.equal(parsePageRanges("-", 5).ok, false);
  });
  it("deduplicates unless asked not to", () => {
    assert.deepEqual(parsePageRanges("1,1,2", 3), { ok: true, pages: [0, 1] });
    assert.deepEqual(parsePageRanges("1,1", 3, { allowDuplicates: true }), { ok: true, pages: [0, 0] });
  });
  it("chunks pages", () => {
    assert.deepEqual(chunkPages(5, 2), [[0, 1], [2, 3], [4]]);
  });
});

describe("pdf operations", () => {
  it("merges in order", async () => {
    const merged = await mergePdfs([await makePdf(2), await makePdf(3)]);
    assert.equal(await getPageCount(merged), 5);
    assert.deepEqual(await widths(merged), [200, 201, 200, 201, 202]);
  });
  it("requires two files to merge", async () => {
    await assert.rejects(mergePdfs([await makePdf(1)]), PdfError);
  });
  it("splits into groups", async () => {
    const parts = await splitPdf(await makePdf(5), chunkPages(5, 2));
    assert.equal(parts.length, 3);
    assert.deepEqual(await Promise.all(parts.map(getPageCount)), [2, 2, 1]);
  });
  it("extracts pages sorted", async () => {
    const out = await extractPages(await makePdf(5), [3, 0]);
    assert.deepEqual(await widths(out), [200, 203]);
  });
  it("reorders only with a full permutation", async () => {
    const src = await makePdf(3);
    assert.deepEqual(await widths(await reorderPages(src, [2, 0, 1])), [202, 200, 201]);
    await assert.rejects(reorderPages(src, [0, 1]), PdfError);
    await assert.rejects(reorderPages(src, [0, 0, 1]), PdfError);
  });
  it("rotates selected pages cumulatively", async () => {
    const once = await rotatePages(await makePdf(2), 90, [1]);
    const twice = await rotatePages(once, 270);
    const doc = await PDFDocument.load(twice);
    assert.deepEqual(doc.getPages().map((p) => p.getRotation().angle), [270, 0]);
  });
  it("watermarks Latin text and refuses unsupported scripts", async () => {
    const out = await watermarkPdf(await makePdf(1), { text: "CONFIDENTIAL" });
    assert.ok(out.byteLength > 0);
    await assert.rejects(watermarkPdf(await makePdf(1), { text: "Գաղտնի" }), (e: unknown) => e instanceof PdfError && e.code === "unsupported_text");
  });
  it("reads and writes metadata", async () => {
    const out = await writeMetadata(await makePdf(1), { title: "Report", author: "Lyova", keywords: "a, b;c" });
    const meta = await readMetadata(out);
    assert.equal(meta.title, "Report");
    assert.equal(meta.author, "Lyova");
    assert.equal(meta.keywords, "a b c");
    assert.equal(meta.pageCount, 1);
  });
  it("optimize never returns a bigger file", async () => {
    const src = await makePdf(4);
    const res = await optimizePdf(src, { stripMetadata: true });
    assert.ok(res.newSize <= res.originalSize);
    assert.equal(res.bytes.byteLength, res.newSize);
  });
  it("rejects non-PDF input with a friendly error", async () => {
    await assert.rejects(getPageCount(new TextEncoder().encode("hello")), (e: unknown) => e instanceof PdfError && e.code === "invalid");
  });
  it("builds a PDF from images", async () => {
    const out = await imagesToPdf([{ bytes: PNG, type: "png" }, { bytes: PNG, type: "png" }], { pageSize: "a4" });
    const doc = await PDFDocument.load(out);
    assert.equal(doc.getPageCount(), 2);
    assert.equal(Math.round(doc.getPage(0).getWidth()), 595);
    const fit = await PDFDocument.load(await imagesToPdf([{ bytes: PNG, type: "png" }], { pageSize: "fit" }));
    assert.equal(fit.getPage(0).getWidth(), 1);
  });
});
