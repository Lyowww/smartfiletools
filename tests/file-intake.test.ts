import assert from "node:assert/strict";
import test from "node:test";
import { isTextPaste, namePasted } from "../src/lib/core/file-intake";
import { jpegOrientation, uniqueNames } from "../src/lib/core/files";

test("pasted screenshots get distinct names", () => {
  assert.equal(namePasted({ name: "image.png", type: "image/png" }, 1), "pasted-image-1.png");
  assert.equal(namePasted({ name: "", type: "application/pdf" }, 2), "pasted-file-2.pdf");
  assert.equal(namePasted({ name: "holiday.jpg", type: "image/jpeg" }, 3), null);
  assert.equal(namePasted({ name: "notes.docx", type: "" }, 4), null);
});

test("text boxes keep pasted text, but still take copied files", () => {
  assert.equal(isTextPaste("", ["image.png"]), false);
  assert.equal(isTextPaste("a.pdf\nb.pdf", ["a.pdf", "b.pdf"]), false);
  // Word puts a picture of the selection next to the text.
  assert.equal(isTextPaste("Quarterly report", ["image.png"]), true);
  assert.equal(isTextPaste("just words", []), true);
});

test("repeated output names are made distinct", () => {
  assert.deepEqual(uniqueNames([{ name: "a.pdf" }, { name: "a.pdf" }, { name: "a (2).pdf" }, { name: "b" }, { name: "b" }]).map((x) => x.name), ["a.pdf", "a (2).pdf", "a (2) (2).pdf", "b", "b (2)"]);
});

/** A minimal JPEG header carrying only the EXIF orientation tag. */
function jpegWith(orientation: number, little: boolean): Uint8Array {
  const b = new Uint8Array(40);
  const v = new DataView(b.buffer);
  v.setUint16(0, 0xffd8);
  v.setUint16(2, 0xffe1);
  v.setUint16(4, 34);
  b.set([0x45, 0x78, 0x69, 0x66, 0, 0], 6);
  v.setUint16(12, little ? 0x4949 : 0x4d4d);
  v.setUint16(14, 42, little);
  v.setUint32(16, 8, little);
  v.setUint16(20, 1, little);
  v.setUint16(22, 0x0112, little);
  v.setUint16(24, 3, little);
  v.setUint32(26, 1, little);
  v.setUint16(30, orientation, little);
  return b;
}

test("reads the rotation tag of a phone photo", () => {
  assert.equal(jpegOrientation(jpegWith(6, true)), 6);
  assert.equal(jpegOrientation(jpegWith(8, false)), 8);
  assert.equal(jpegOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xd9])), 1);
  assert.equal(jpegOrientation(new Uint8Array([0x89, 0x50])), 1);
  assert.equal(jpegOrientation(jpegWith(6, true).slice(0, 20)), 1);
});
