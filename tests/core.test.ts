import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatBytes, MB, safeFileName, sniffKind, validateFile, withExtension } from "../src/lib/core/files";
import { availableTargets, CONVERSIONS, findConversion, formatFromName } from "../src/lib/convert/registry";
import { csvToJson, jsonToCsv, parseCsv, rtfToText } from "../src/lib/convert/text-formats";
import { dominantScript, toTesseractLangString } from "../src/lib/ocr/languages";
import { buildObjectPath, isOwnPath } from "../src/lib/storage/types";

const PDF_HEAD = new TextEncoder().encode("%PDF-1.7\n");
const PNG_HEAD = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("file validation", () => {
  it("accepts matching type and content", () => {
    assert.deepEqual(validateFile({ name: "a.PDF", size: 10 }, { accept: ["pdf"], maxBytes: MB }, PDF_HEAD), { ok: true, kind: "pdf" });
  });
  it("rejects spoofed content", () => {
    const r = validateFile({ name: "a.pdf", size: 10 }, { accept: ["pdf"], maxBytes: MB }, PNG_HEAD);
    assert.equal(r.ok, false);
    assert.equal(!r.ok && r.code, "content_mismatch");
  });
  it("rejects size, empty and unknown type", () => {
    assert.equal(validateFile({ name: "a.pdf", size: 2 * MB }, { accept: ["pdf"], maxBytes: MB }).ok, false);
    assert.equal(validateFile({ name: "a.pdf", size: 0 }, { accept: ["pdf"], maxBytes: MB }).ok, false);
    assert.equal(validateFile({ name: "a.exe", size: 5 }, { accept: ["pdf"], maxBytes: MB }).ok, false);
  });
  it("rejects binary data posing as text", () => {
    assert.equal(validateFile({ name: "a.txt", size: 3 }, { accept: ["text"], maxBytes: MB }, Uint8Array.from([65, 0, 66])).ok, false);
  });
  it("sniffs webp", () => {
    assert.equal(sniffKind(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ")), "image");
  });
});

describe("file names", () => {
  it("strips paths, control and reserved characters", () => {
    assert.equal(safeFileName("../../etc/passwd"), "passwd");
    assert.equal(safeFileName('C:\\x\\re"po<rt>.pdf'), "report.pdf");
    assert.equal(safeFileName("...hidden"), "hidden");
    assert.equal(safeFileName("   "), "file");
    assert.equal(safeFileName("Հաշվետվություն.pdf"), "Հաշվետվություն.pdf");
  });
  it("replaces extensions", () => {
    assert.equal(withExtension("scan.final.png", "pdf"), "scan.final.pdf");
    assert.equal(withExtension("noext", ".txt"), "noext.txt");
  });
  it("formats bytes", () => {
    assert.equal(formatBytes(512), "512 B");
    assert.equal(formatBytes(1536), "1.5 KB");
    assert.equal(formatBytes(25 * MB), "25 MB");
  });
});

describe("storage paths", () => {
  const uid = "6f1c1a8e-2b2d-4a5b-9c1d-0e2f3a4b5c6d";
  const id = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
  it("builds safe object paths", () => {
    assert.equal(buildObjectPath(uid, "../my report.pdf", id), `${uid}/${id}-my_report.pdf`);
    assert.throws(() => buildObjectPath("../x", "a", id));
  });
  it("checks ownership", () => {
    assert.ok(isOwnPath(uid, `${uid}/x.pdf`));
    assert.ok(!isOwnPath(uid, `${uid}/../other/x.pdf`));
    assert.ok(!isOwnPath(uid, `other/${uid}/x.pdf`));
  });
});

describe("conversion registry", () => {
  it("only offers implemented targets", () => {
    for (const t of ["jpg", "webp", "bmp", "svg", "pdf", "docx", "pptx", "html"]) assert.ok(availableTargets("png").includes(t as never), `png>${t}`);
    for (const t of ["pdf", "html", "md", "txt", "rtf", "pptx"]) assert.ok(availableTargets("docx").includes(t as never), `docx>${t}`);
    for (const t of ["png", "docx", "pptx", "txt", "html"]) assert.ok(availableTargets("pdf").includes(t as never), `pdf>${t}`);
    for (const t of ["csv", "json", "xlsx", "pdf"]) assert.ok(availableTargets("tsv").includes(t as never), `tsv>${t}`);
    assert.ok(!availableTargets("pdf").includes("pdf" as never));
    assert.equal(findConversion("pdf", "docx")?.status, "available");
  });
  it("has no duplicate pairs", () => {
    const keys = CONVERSIONS.map((c) => `${c.from}>${c.to}`);
    assert.equal(new Set(keys).size, keys.length);
  });
  it("maps names to formats", () => {
    assert.equal(formatFromName("photo.JPEG"), "jpg");
    assert.equal(formatFromName("x.exe"), null);
    assert.equal(formatFromName("page.HTM"), "html");
    assert.equal(formatFromName("notes.markdown"), "md");
  });
});

describe("text converters", () => {
  it("parses quoted CSV with semicolons", () => {
    assert.deepEqual(parseCsv('a;b\n"x;1";"say ""hi"""\r\n'), [["a", "b"], ["x;1", 'say "hi"']]);
  });
  it("round-trips CSV and JSON", () => {
    const json = csvToJson("name,city\nԱննա,Yerevan\nBob,\n");
    assert.deepEqual(JSON.parse(json), [{ name: "Աննա", city: "Yerevan" }, { name: "Bob", city: "" }]);
    assert.equal(jsonToCsv(json), "name,city\r\nԱննա,Yerevan\r\nBob,");
    assert.throws(() => jsonToCsv('{"a":1}'));
  });
  it("converts RTF to text including unicode escapes", () => {
    const rtf = String.raw`{\rtf1\ansi{\fonttbl{\f0 Arial;}}\f0 Hello \b world\b0\par \u1330?\u1377?\'e9{\*\generator X;}}`;
    assert.equal(rtfToText(rtf), "Hello world\nԲաé");
    assert.throws(() => rtfToText("plain"));
  });
});

describe("ocr languages", () => {
  it("builds tesseract language strings", () => {
    assert.equal(toTesseractLangString(["hye", "eng", "xx"]), "eng+hye");
    assert.equal(toTesseractLangString([]), "eng");
  });
  it("detects scripts", () => {
    assert.equal(dominantScript("Բարև ձեզ hi"), "armenian");
    assert.equal(dominantScript("Привет"), "cyrillic");
    assert.equal(dominantScript("123"), "unknown");
  });
});
