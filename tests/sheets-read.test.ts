import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { cellText, readWorkbook } from "../src/lib/convert/sheets-read";

test("cell values are shown the way the sheet shows them", () => {
  assert.equal(cellText(new Date(Date.UTC(2026, 0, 15))), "2026-01-15");
  assert.equal(cellText(0.255, "0.0%"), "25.5%");
  assert.equal(cellText({ formula: "0.1+0.2", result: 0.1 + 0.2 }), "0.3");
  assert.equal(cellText({ richText: [{ text: "a" }, { text: "b" }] }), "ab");
});

test("every sheet is read and merged cells are not repeated", async () => {
  const wb = new ExcelJS.Workbook();
  const first = wb.addWorksheet("First");
  first.addRow(["wide", ""]);
  first.mergeCells("A1:B1");
  first.addRow(["a", "b"]);
  wb.addWorksheet("Second").addRow(["x", 2]);
  const sheets = await readWorkbook((await wb.xlsx.writeBuffer()) as ArrayBuffer);
  assert.deepEqual(sheets.map((s) => s.name), ["First", "Second"]);
  assert.deepEqual(sheets[0]!.rows[0], ["wide", ""]);
  assert.deepEqual(sheets[1]!.rows[0], ["x", "2"]);
});
