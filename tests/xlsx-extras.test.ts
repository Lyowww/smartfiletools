import test from "node:test";
import assert from "node:assert/strict";
import { workbookToXlsx, xlsxToWorkbook, readResources, emptyWorkbook } from "../src/lib/workspace/xlsx-univer";
import { RES } from "../src/lib/workspace/xlsx-extras";

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==";
const range = { startRow: 0, startColumn: 0, endRow: 3, endColumn: 0 };
const red = { bg: { rgb: "rgb(255,0,0)" } };

function sample() {
  const anchor = { from: { row: 2, rowOffset: 0, column: 4, columnOffset: 0 }, to: { row: 3, rowOffset: 6, column: 4, columnOffset: 40 } };
  const res = {
    [RES.note]: { "sheet-1": { 0: { 1: { row: 0, col: 1, note: "hello note" } } } },
    [RES.dv]: {
      "sheet-1": [
        { uid: "a", type: "list", formula1: '["yes","no"]', ranges: [{ startRow: 0, startColumn: 3, endRow: 2, endColumn: 3 }] },
        { uid: "b", type: "whole", operator: "between", formula1: "1", formula2: "9", ranges: [{ startRow: 5, startColumn: 0, endRow: 5, endColumn: 1 }] },
      ],
    },
    [RES.cf]: {
      "sheet-1": [
        { cfId: "1", ranges: [range], rule: { type: "highlightCell", subType: "number", operator: "greaterThan", value: 4, style: red } },
        { cfId: "2", ranges: [range], rule: { type: "highlightCell", subType: "text", operator: "beginsWith", value: "ab", style: red } },
        { cfId: "3", ranges: [range], rule: { type: "colorScale", config: [{ index: 0, color: "#ffffff", value: { type: "min" } }, { index: 1, color: "#00ff00", value: { type: "max" } }] } },
        { cfId: "4", ranges: [range], rule: { type: "dataBar", isShowValue: true, config: { min: { type: "min" }, max: { type: "max" }, positiveColor: "#638ec6", isGradient: true } } },
      ],
    },
    [RES.drawing]: { "sheet-1": { order: ["i"], data: { i: { source: PNG, sheetTransform: anchor, transform: { width: 40, height: 30 } } } } },
    [RES.filter]: { "sheet-1": { ref: range } },
  };
  const wb = emptyWorkbook("wb") as unknown as { sheets: Record<string, { cellData: unknown }>; resources: unknown };
  wb.sheets["sheet-1"]!.cellData = {
    0: { 0: { v: 5, t: 2 }, 2: { p: { body: { dataStream: "site\r\n", customRanges: [{ properties: { url: "https://example.com" } }] } } } },
  };
  wb.resources = Object.entries(res).map(([name, data]) => ({ name, data: JSON.stringify(data) }));
  return wb as unknown as Parameters<typeof workbookToXlsx>[0];
}

test("comments, rules, validation, pictures, links and filter survive save and reopen", async () => {
  const blob = await workbookToXlsx(sample());
  const again = await xlsxToWorkbook(await blob.arrayBuffer(), "wb2", "t");
  const res = readResources(again);

  const notes = res.note["sheet-1"] as Record<number, Record<number, { note: string }>>;
  assert.equal(notes[0]![1]!.note, "hello note");

  const dv = res.dv["sheet-1"] as { type: string; formula1: string; formula2?: string; ranges: unknown[] }[];
  assert.deepEqual(dv.map((d) => d.type).sort(), ["list", "whole"]);
  assert.deepEqual(JSON.parse(dv.find((d) => d.type === "list")!.formula1), ["yes", "no"]);
  assert.equal(dv.find((d) => d.type === "whole")!.formula2, "9");
  assert.equal(dv.find((d) => d.type === "list")!.ranges.length, 1);

  const cf = res.cf["sheet-1"] as { rule: { type: string; subType?: string; value?: unknown; style?: { bg?: { rgb: string } } } }[];
  assert.deepEqual(cf.map((c) => c.rule.type), ["highlightCell", "highlightCell", "colorScale", "dataBar"]);
  assert.equal(cf[0]!.rule.value, 4);
  assert.equal(cf[0]!.rule.style!.bg!.rgb, "#FF0000");
  assert.equal(cf[1]!.rule.value, '=LEFT(A1,2)="ab"');

  const drawing = res.drawing["sheet-1"] as { order: string[]; data: Record<string, { source: string; sheetTransform: { from: { column: number; row: number } } }> };
  const pic = drawing.data[drawing.order[0]!]!;
  assert.equal(pic.source, PNG);
  assert.deepEqual([pic.sheetTransform.from.column, pic.sheetTransform.from.row], [4, 2]);

  assert.deepEqual(res.filter["sheet-1"], { ref: range });
  const link = (again as unknown as { sheets: Record<string, { cellData: Record<number, Record<number, { v: string; p?: { body: { customRanges: { properties: { url: string } }[] } } }>> }> }).sheets["sheet-1"]!.cellData[0]![2]!;
  assert.equal(link.v, "site");
  assert.equal(link.p!.body.customRanges[0]!.properties.url, "https://example.com");
});
