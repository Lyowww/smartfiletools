import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getDict } from "../src/i18n/dictionaries";
import { localizeMessage } from "../src/i18n/errors";
import { PdfError } from "../src/lib/pdf/operations";
import { parsePageRanges } from "../src/lib/pdf/page-ranges";
import { validateFile } from "../src/lib/core/files";

const hy = getDict("hy");
const ru = getDict("ru");
const en = getDict("en");

describe("localizeMessage", () => {
  it("translates known library messages and keeps unknown ones", () => {
    assert.equal(localizeMessage("Select at least one page.", ru), ru.app.err.selectPage);
    assert.equal(localizeMessage("Add at least two PDFs to merge.", en), en.app.err.mergeMin);
    assert.equal(localizeMessage("Totally unknown failure", hy), "Totally unknown failure");
  });
  it("fills in variables", () => {
    const r = parsePageRanges("99", 5);
    assert.ok(!r.ok);
    assert.match(localizeMessage(r.message, ru), /99/);
    assert.notEqual(localizeMessage(r.message, ru), r.message);
    assert.match(localizeMessage("Your browser can't encode AVIF images.", hy), /AVIF/);
  });
  it("covers file validation messages", () => {
    const f = new File([new Uint8Array(0)], "a.pdf", { type: "application/pdf" });
    const res = validateFile(f, { accept: ["pdf"], maxBytes: 1000 }, new Uint8Array());
    assert.ok(!res.ok);
    assert.equal(localizeMessage(res.message, hy), hy.app.err.fileEmpty);
  });
  it("has the same keys in every language", () => {
    assert.deepEqual(Object.keys(hy.app.err), Object.keys(en.app.err));
    assert.deepEqual(Object.keys(ru.app.err), Object.keys(en.app.err));
    assert.ok(new PdfError("invalid", "x"));
  });
});
