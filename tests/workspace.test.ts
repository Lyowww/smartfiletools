import test from "node:test";
import assert from "node:assert/strict";
import {
  capabilityFor,
  detect,
  safeName,
  sniff,
} from "../src/lib/workspace/registry";

const bytes = (...n: number[]) => new Uint8Array(n);
const text = (s: string) => new TextEncoder().encode(s);

test("sniff recognises common signatures", () => {
  assert.equal(sniff(text("%PDF-1.7")), "pdf");
  assert.equal(sniff(bytes(0x89, 0x50, 0x4e, 0x47, 1, 2)), "png");
  assert.equal(sniff(bytes(0xff, 0xd8, 0xff, 0xe0)), "jpg");
  assert.equal(sniff(bytes(0x50, 0x4b, 3, 4)), "zip");
  assert.equal(sniff(text("hello world")), "text");
  assert.equal(sniff(bytes(1, 2, 0, 3)), "binary");
});

test("content beats the extension", () => {
  const d = detect("report.txt", text("%PDF-1.4 ..."));
  assert.equal(d.ext, "pdf");
  assert.equal(d.mismatch, true);
  assert.equal(detect("photo.png", bytes(0xff, 0xd8, 0xff)).ext, "jpg");
  assert.equal(detect("photo.jpeg", bytes(0xff, 0xd8, 0xff)).mismatch, false);
});

test("OOXML is told apart from a plain zip by its entries", () => {
  const zip = bytes(0x50, 0x4b, 3, 4);
  assert.equal(
    detect("a.docx", zip, ["[Content_Types].xml", "word/document.xml"]).ext,
    "docx",
  );
  assert.equal(detect("a.xlsx", zip, ["xl/workbook.xml"]).ext, "xlsx");
  assert.equal(detect("a.pptx", zip, ["ppt/presentation.xml"]).ext, "pptx");
  const plain = detect("a.docx", zip, ["readme.txt"]);
  assert.equal(plain.ext, "zip");
  assert.equal(plain.mismatch, true);
});

test("binary data is never routed to a text editor", () => {
  const d = detect("notes.txt", bytes(1, 0, 2, 0));
  assert.equal(d.ext, "bin");
  assert.equal(d.capability.support, "unsupported");
});

test("unknown text-like files fall back to the text editor", () => {
  const d = detect("data.weird", text("just text"));
  assert.equal(d.capability.editor, "code");
});

test("capabilities are honest about limits", () => {
  assert.equal(capabilityFor("xlsx").support, "partial");
  assert.match(capabilityFor("xlsx").note ?? "", /formulas/i);
  assert.equal(capabilityFor("pdf").support, "partial");
  assert.equal(capabilityFor("xyz").support, "unsupported");
  assert.equal(capabilityFor("mp4").editor, "viewer");
});

test("safeName strips path and control characters", () => {
  assert.ok(!safeName("../../etc/passwd").includes("/"));
  assert.ok(!safeName("..hidden").startsWith("."));
  assert.ok(!safeName("a/b\\c:d").match(/[\\/:]/));
  assert.equal(safeName(""), "file");
});

import {
  formatJson,
  jsonToYaml,
  offsetOf,
  validateJson,
  yamlToJson,
  validateYaml,
} from "../src/lib/workspace/code-lang";

test("JSON validation points at the error and formatting round-trips", () => {
  assert.deepEqual(validateJson('{"a":1}'), []);
  const p = validateJson('{"a":1,}');
  assert.equal(p.length, 1);
  assert.ok(p[0]!.from >= 0 && p[0]!.message.length > 0);
  assert.equal(formatJson('{"a":[1,2]}', true), '{"a":[1,2]}');
  assert.equal(formatJson('{"a":1}'), '{\n  "a": 1\n}\n');
});

test("offsetOf maps line/column", () => {
  assert.equal(offsetOf("ab\ncd\nef", 2, 2), 4);
  assert.equal(offsetOf("ab", 5, 1), 2);
});

test("YAML ↔ JSON conversion and validation", async () => {
  assert.equal(
    await yamlToJson("a: 1\nb: [x, y]\n"),
    '{\n  "a": 1,\n  "b": [\n    "x",\n    "y"\n  ]\n}\n',
  );
  assert.equal(await jsonToYaml('{"a":1,"b":["x"]}'), "a: 1\nb:\n  - x\n");
  assert.equal((await validateYaml("a: 1\n")).length, 0);
  assert.ok((await validateYaml("a: [1, 2\nb: 3")).length > 0);
});

import { guardCell } from "../src/components/tools/shared/editors/grid-editor";
test("CSV formula injection is neutralised without touching numbers", () => {
  assert.equal(guardCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(guardCell("@cmd"), "'@cmd");
  assert.equal(guardCell("+1+1"), "'+1+1");
  assert.equal(guardCell("-5"), "-5");
  assert.equal(guardCell("-evil"), "'-evil");
  assert.equal(guardCell("hello"), "hello");
});
