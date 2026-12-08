import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import ExcelJS from "exceljs";
import { rowsToWorkbook, workbookToXlsx, xlsxToWorkbook } from "../src/lib/workspace/xlsx-univer";
import { fileWarnings } from "../src/lib/workspace/file-warnings";
import { chartFromSelection, shiftCharts, type Chart } from "../src/lib/workspace/xlsx-charts";

const rows = [["Month", "Sales", "Cost"], ["Jan", "10", "4"], ["Feb", "20", "9"], ["Mar", "15", "7"]];
const value = (r: number, c: number) => {
  const v = rows[r]?.[c];
  return v !== undefined && /^\d+$/.test(v) ? Number(v) : v;
};
const range = { startRow: 0, startColumn: 0, endRow: 3, endColumn: 2 };

test("a new chart is built from the selection", () => {
  const chart = chartFromSelection("sheet-1", "Sheet1", range, "column", value, 0)!;
  assert.equal(chart.series.length, 2);
  assert.equal(chart.series[0]!.valuesRef, "'Sheet1'!$B$2:$B$4");
  assert.equal(chart.series[0]!.categoriesRef, "'Sheet1'!$A$2:$A$4");
  assert.equal(chart.series[1]!.nameRef, "'Sheet1'!$C$1:$C$1");
});

test("charts are written, read back and kept through another save, even after renaming the sheet", async () => {
  const wb = rowsToWorkbook(rows, "wb", "t");
  const chart = chartFromSelection("sheet-1", "Sheet1", range, "line", value, 0)!;
  chart.title = "Sales & cost";
  const first = await workbookToXlsx(wb, [chart]);

  const zip = await JSZip.loadAsync(await first.arrayBuffer());
  assert.match(await zip.file("xl/charts/chart1.xml")!.async("string"), /<c:lineChart>[\s\S]*<c:v>20<\/c:v>/);
  await new ExcelJS.Workbook().xlsx.load(await first.arrayBuffer()).catch(() => undefined);

  const found: Chart[] = [];
  const again = await xlsxToWorkbook(await first.arrayBuffer(), "wb2", "t", found);
  assert.equal(found.length, 1);
  assert.deepEqual([found[0]!.kind, found[0]!.title, found[0]!.series.length], ["line", "Sales & cost", 2]);
  assert.equal(found[0]!.sheetId, "sheet-1");

  (again as unknown as { sheets: Record<string, { name: string }> }).sheets["sheet-1"]!.name = "Renamed";
  const second = await JSZip.loadAsync(await (await workbookToXlsx(again, found)).arrayBuffer());
  const body = await second.file("xl/charts/chart1.xml")!.async("string");
  assert.ok(body.includes("'Renamed'!$B$2:$B$4"), body.slice(0, 600));
  assert.match(await second.file("xl/worksheets/sheet1.xml")!.async("string"), /<drawing r:id=/);
});

test("chart data follows inserted and removed rows", () => {
  const chart = chartFromSelection("sheet-1", "Sheet1", range, "column", value, 0)!;
  const [inserted] = shiftCharts([chart], "sheet-1", "Sheet1", "row", 1, 2);
  assert.equal(inserted!.series[0]!.valuesRef, "'Sheet1'!$B$4:$B$6");
  assert.equal(inserted!.series[0]!.nameRef, "'Sheet1'!$B$1:$B$1");
  const [removed] = shiftCharts([chart], "sheet-1", "Sheet1", "row", 2, -1);
  assert.equal(removed!.series[0]!.valuesRef, "'Sheet1'!$B$2:$B$3");
  const [columns] = shiftCharts([chart], "sheet-1", "Sheet1", "column", 0, 1);
  assert.equal(columns!.series[0]!.valuesRef, "'Sheet1'!$C$2:$C$4");
});

test("warnings appear only for files that really contain unsupported content", async () => {
  const plain = await (await workbookToXlsx(rowsToWorkbook(rows, "wb", "t"))).arrayBuffer();
  assert.deepEqual(await fileWarnings("xlsx", plain), []);
  const zip = await JSZip.loadAsync(plain);
  zip.file("xl/pivotTables/pivotTable1.xml", "<x/>");
  assert.deepEqual(await fileWarnings("xlsx", await zip.generateAsync({ type: "arraybuffer" })), ["pivot tables"]);
});
