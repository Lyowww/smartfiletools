import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { rowsToWorkbook, workbookToRows, workbookToXlsx, xlsxToWorkbook } from "../src/lib/workspace/xlsx-univer";

async function sample(): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  const a = wb.addWorksheet("Sales");
  a.addRow(["Item", "Qty", "Price", "Total"]);
  a.addRow(["Apple", 3, 1.5, { formula: "B2*C2", result: 4.5 }]);
  a.addRow(["Pear", 2, 2, { formula: "B3*C3", result: 4 }]);
  a.addRow(["Sum", "", "", { formula: "SUM(D2:D3)", result: 8.5 }]);
  a.getCell("A1").font = { bold: true, size: 14, color: { argb: "FFFF0000" } };
  a.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF00" } };
  a.getCell("C2").numFmt = '"$"#,##0.00';
  a.getCell("A1").alignment = { horizontal: "center", wrapText: true };
  a.getCell("B1").border = { top: { style: "thin", color: { argb: "FF000000" } } };
  a.mergeCells("A6:C6");
  a.getCell("A6").value = "Merged note";
  a.getColumn(1).width = 20;
  a.views = [{ state: "frozen", ySplit: 1 }];
  const b = wb.addWorksheet("Армения");
  b.addRow(["Привет", "Բարև", true, new Date(Date.UTC(2024, 0, 15))]);
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

test("XLSX → Univer → XLSX keeps sheets, formulas, styles, merges, widths and freeze", async () => {
  const snap = await xlsxToWorkbook(await sample(), "t", "T");
  const s = snap as unknown as { sheetOrder: string[]; sheets: Record<string, { name: string; cellData: Record<number, Record<number, { v?: unknown; f?: string; s?: string }>>; mergeData: unknown[]; freeze?: { ySplit: number } }>; styles: Record<string, Record<string, unknown>> };
  assert.equal(s.sheetOrder.length, 2);
  const sales = s.sheets[s.sheetOrder[0]!]!;
  assert.equal(sales.name, "Sales");
  assert.equal(sales.cellData[1]![3]!.f, "=B2*C2");
  assert.equal(sales.cellData[1]![3]!.v, 4.5);
  assert.equal(sales.cellData[3]![3]!.f, "=SUM(D2:D3)");
  assert.equal(sales.mergeData.length, 1);
  assert.equal(sales.freeze?.ySplit, 1);
  const st = s.styles[sales.cellData[0]![0]!.s!]!;
  assert.equal(st.bl, 1);
  assert.equal(st.fs, 14);
  assert.deepEqual(st.bg, { rgb: "#FFFF00" });
  assert.equal(st.ht, 2);

  const out = await workbookToXlsx(snap);
  const back = new ExcelJS.Workbook();
  await back.xlsx.load(await out.arrayBuffer());
  const ws = back.getWorksheet("Sales")!;
  assert.deepEqual(back.worksheets.map((w) => w.name), ["Sales", "Армения"]);
  assert.equal((ws.getCell("D2").value as { formula: string }).formula, "B2*C2");
  assert.equal(ws.getCell("A1").font?.bold, true);
  assert.equal(ws.getCell("C2").numFmt, '"$"#,##0.00');
  assert.equal(ws.getCell("A1").alignment?.horizontal, "center");
  assert.equal(ws.getCell("B1").border?.top?.style, "thin");
  assert.ok(ws.getCell("A6").isMerged);
  assert.equal(Math.round(ws.getColumn(1).width ?? 0), 20);
  assert.equal((ws.views[0] as { ySplit?: number } | undefined)?.ySplit, 1);
  assert.equal(back.getWorksheet("Армения")!.getCell("A1").value, "Привет");
  assert.equal(back.getWorksheet("Армения")!.getCell("B1").value, "Բարև");
});

test("CSV rows ↔ workbook", () => {
  const wb = rowsToWorkbook([["a", "b"], ["1", "x,y"]], "t", "T");
  assert.deepEqual(workbookToRows(wb), [["a", "b"], ["1", "x,y"]]);
});
