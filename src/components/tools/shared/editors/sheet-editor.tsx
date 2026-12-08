"use client";

import { useTx } from "@/i18n/editor-strings";
import "@univerjs/preset-sheets-core/lib/index.css";
import "@univerjs/preset-sheets-filter/lib/index.css";
import "@univerjs/preset-sheets-find-replace/lib/index.css";
import "@univerjs/preset-sheets-conditional-formatting/lib/index.css";
import "@univerjs/preset-sheets-data-validation/lib/index.css";
import "@univerjs/preset-sheets-drawing/lib/index.css";
import "@univerjs/preset-sheets-hyper-link/lib/index.css";
import "@univerjs/preset-sheets-note/lib/index.css";

import { useContext, useEffect, useRef, useState } from "react";
import { Notice } from "@/components/ui/primitives";
import { useLocale } from "@/i18n/provider";
import { guardCell } from "@/lib/workspace/csv-guard";
import { emptyWorkbook, rowsToWorkbook, workbookToRows, workbookToXlsx, xlsxToWorkbook } from "@/lib/workspace/xlsx-univer";
import { chartFromSelection, shiftCharts, splitRef, type Chart, type ChartKind } from "@/lib/workspace/xlsx-charts";
import { parseOps } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { applySheetOps, sheetContent, type AiSheet } from "./ai-sheet";
import { ChartPanel } from "./chart-panel";
import { DirtyCtx, EditorFrame, Loading, type EditorProps } from "./frame";

type FRange = { getRange: () => { startRow: number; startColumn: number; endRow: number; endColumn: number }; getValues: () => unknown[][] };
type FSheet = { getSheetId: () => string; getSheetName: () => string; getActiveRange?: () => FRange | null; getRange: (row: number, column: number, rows?: number, columns?: number) => FRange };
type FBook = { save: () => unknown; getActiveSheet: () => FSheet; getSheets: () => FSheet[] };
type Api = { getActiveWorkbook: () => FBook | null; dispose: () => void; createWorkbook: (data: unknown) => unknown; disposeUnit: (id: string) => unknown };
type Command = { id?: string; params?: { subUnitId?: string; range?: { startRow: number; startColumn: number; endRow: number; endColumn: number } } };

const KINDS: [ChartKind, string][] = [["column", "Columns"], ["bar", "Bars"], ["line", "Line"], ["pie", "Pie"]];

/** Inserted or removed rows/columns, as [axis, first index, signed count]. */
function structureChange(c: Command): ["row" | "column", number, number] | null {
  const m = c.id?.match(/mutation\.(insert|remove)-(row|rows|col)$/);
  const g = c.params?.range;
  if (!m || !g) return null;
  const axis = m[2] === "col" ? "column" : "row";
  const [from, to] = axis === "row" ? [g.startRow, g.endRow] : [g.startColumn, g.endColumn];
  return [axis, from, (m[1] === "insert" ? 1 : -1) * (to - from + 1)];
}

const csvCell = (v: string, d: string) => {
  const g = guardCell(v);
  return d === "\t" ? g.replace(/[\t\r\n]+/g, " ") : /[",\n\r]/.test(g) ? `"${g.replace(/"/g, '""')}"` : g;
};

/** Real spreadsheet (Univer): formulas, multiple sheets, formatting, merge, freeze, filter, sort, find & replace, number formats. */
export default function SheetEditor({ name, blob, onDone, onClose }: EditorProps) {
  const tx = useTx();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const locale = useLocale();
  const markDirty = useContext(DirtyCtx);
  const dirtyRef = useRef(markDirty);
  useEffect(() => {
    dirtyRef.current = markDirty;
  });
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [charts, setCharts] = useState<Chart[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    let dead = false;
    let ownApi: Api | null = null;
    let engine: { dispose: () => void } | null = null;
    (async () => {
      try {
        const [presets, core, filter, sort, find, cf, dv, drawing, link, note] = await Promise.all([
          import("@univerjs/presets"),
          import("@univerjs/preset-sheets-core"),
          import("@univerjs/preset-sheets-filter"),
          import("@univerjs/preset-sheets-sort"),
          import("@univerjs/preset-sheets-find-replace"),
          import("@univerjs/preset-sheets-conditional-formatting"),
          import("@univerjs/preset-sheets-data-validation"),
          import("@univerjs/preset-sheets-drawing"),
          import("@univerjs/preset-sheets-hyper-link"),
          import("@univerjs/preset-sheets-note"),
        ]);
        const ru = locale === "ru";
        const words = await Promise.all(
          ru
            ? [
                import("@univerjs/preset-sheets-core/locales/ru-RU"),
                import("@univerjs/preset-sheets-filter/locales/ru-RU"),
                import("@univerjs/preset-sheets-sort/locales/ru-RU"),
                import("@univerjs/preset-sheets-find-replace/locales/ru-RU"),
                import("@univerjs/preset-sheets-conditional-formatting/locales/ru-RU"),
                import("@univerjs/preset-sheets-data-validation/locales/ru-RU"),
                import("@univerjs/preset-sheets-drawing/locales/ru-RU"),
                import("@univerjs/preset-sheets-hyper-link/locales/ru-RU"),
                import("@univerjs/preset-sheets-note/locales/ru-RU"),
              ]
            : [
                import("@univerjs/preset-sheets-core/locales/en-US"),
                import("@univerjs/preset-sheets-filter/locales/en-US"),
                import("@univerjs/preset-sheets-sort/locales/en-US"),
                import("@univerjs/preset-sheets-find-replace/locales/en-US"),
                import("@univerjs/preset-sheets-conditional-formatting/locales/en-US"),
                import("@univerjs/preset-sheets-data-validation/locales/en-US"),
                import("@univerjs/preset-sheets-drawing/locales/en-US"),
                import("@univerjs/preset-sheets-hyper-link/locales/en-US"),
                import("@univerjs/preset-sheets-note/locales/en-US"),
              ],
        );
        if (dead || !host.current) return;
        const tag = ru ? presets.LocaleType.RU_RU : presets.LocaleType.EN_US;
        const title = name.replace(/\.[^.]+$/, "");
        const id = `wb-${crypto.randomUUID()}`;
        const imported: Chart[] = [];
        const data = ext === "xlsx" ? await xlsxToWorkbook(await blob.arrayBuffer(), id, title, imported) : ext === "csv" || ext === "tsv" ? rowsToWorkbook((await import("@/lib/convert/text-formats")).parseCsv(await blob.text(), ext === "tsv" ? "\t" : undefined), id, title) : emptyWorkbook(id, title);
        if (dead || !host.current) return;
        const { univer, univerAPI } = presets.createUniver({
          locale: tag,
          locales: { [tag]: presets.mergeLocales(...words.map((w) => w.default)) },
          darkMode: document.documentElement.classList.contains("dark"),
          presets: [
            core.UniverSheetsCorePreset({ container: host.current }),
            filter.UniverSheetsFilterPreset(),
            sort.UniverSheetsSortPreset(),
            find.UniverSheetsFindReplacePreset(),
            cf.UniverSheetsConditionalFormattingPreset(),
            dv.UniverSheetsDataValidationPreset(),
            drawing.UniverSheetsDrawingPreset(),
            link.UniverSheetsHyperLinkPreset(),
            note.UniverSheetsNotePreset(),
          ],
        });
        engine = univer;
        univerAPI.createWorkbook(data);
        ownApi = univerAPI as unknown as Api;
        api.current = ownApi;
        const start = Date.now();
        let redraw: ReturnType<typeof setTimeout>;
        (univerAPI as unknown as { addEvent: (e: unknown, f: (p: { id?: string }) => void) => void; Event: { CommandExecuted: unknown } }).addEvent(
          (univerAPI as unknown as { Event: { CommandExecuted: unknown } }).Event.CommandExecuted,
          (c) => {
            const command = c as Command;
            const edit = Boolean(command.id && /mutation/i.test(command.id) && !/selection|scroll|zoom|viewport/i.test(command.id));
            if (!edit) return;
            if (Date.now() - start > 1500) dirtyRef.current();
            const moved = structureChange(command);
            const sheetId = command.params?.subUnitId;
            if (moved && sheetId) {
              const name = ownApi?.getActiveWorkbook()?.getSheets().find((s) => s.getSheetId() === sheetId)?.getSheetName();
              if (name) setCharts((list) => shiftCharts(list, sheetId, name, ...moved));
            }
            // Redraw chart previews once the edits settle.
            clearTimeout(redraw);
            redraw = setTimeout(() => setTick((n) => n + 1), 250);
          },
        );
        setCharts(imported);
        setReady(true);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Couldn't start the spreadsheet.");
      }
    })();
    return () => {
      dead = true;
      const a = ownApi;
      const u = engine;
      api.current = null;
      // Deferred: Univer unmounts its own React root, which must not happen during our commit.
      setTimeout(() => {
        try {
          a?.dispose();
          u?.dispose(); // releases the engine and its global keyboard listeners
        } catch {
          /* already disposed */
        }
      }, 0);
    };
  }, [blob, ext, locale, name]);

  const save = async () => {
    const wb = api.current?.getActiveWorkbook();
    if (!wb) throw new Error(tx("The spreadsheet isn't ready yet."));
    const snap = wb.save() as Parameters<typeof workbookToXlsx>[0];
    if (ext === "xlsx") onDone(await workbookToXlsx(snap, charts));
    else {
      const d = ext === "tsv" ? "\t" : ",";
      const text = workbookToRows(snap).map((r) => r.map((c) => csvCell(c, d)).join(d)).join("\n") + "\n";
      onDone(new Blob([text], { type: ext === "tsv" ? "text/tab-separated-values" : "text/csv" }));
    }
  };

  const addChart = (kind: ChartKind) => {
    const sheet = api.current?.getActiveWorkbook()?.getActiveSheet();
    const range = sheet?.getActiveRange?.()?.getRange();
    if (!sheet || !range) return setHint(tx("Select the cells with your data first."));
    const sheetId = sheet.getSheetId();
    const chart = chartFromSelection(sheetId, sheet.getSheetName(), range, kind, (r, c) => sheet.getRange(r, c).getValues()[0]?.[0], charts.filter((c) => c.sheetId === sheetId).length);
    if (!chart) return setHint(tx("Select cells that contain numbers."));
    setHint(null);
    setCharts([...charts, chart]);
    markDirty();
  };

  const sheetOf = (sheetId: string) => api.current?.getActiveWorkbook()?.getSheets().find((s) => s.getSheetId() === sheetId);
  const readCells = (chart: Chart, ref: string): unknown[] => {
    const at = splitRef(ref);
    if (!at) return [];
    const sheets = api.current?.getActiveWorkbook()?.getSheets() ?? [];
    const sheet = sheets.find((s) => s.getSheetName() === at.sheet) ?? sheetOf(Object.entries(chart.names).find(([, n]) => n === at.sheet)?.[0] ?? "");
    const g = at.range;
    try {
      return sheet?.getRange(g.startRow, g.startColumn, Math.min(g.endRow - g.startRow + 1, 500), g.endColumn - g.startColumn + 1).getValues().flat() ?? [];
    } catch {
      return [];
    }
  };

  const ai: AiAdapter = {
    kind: "sheet",
    read: () => {
      const wb = api.current?.getActiveWorkbook();
      if (!wb) throw new Error(tx("The spreadsheet isn't ready yet."));
      return sheetContent(wb.save(), wb.getActiveSheet() as unknown as AiSheet);
    },
    apply: (answer) => {
      const wb = api.current?.getActiveWorkbook();
      if (!wb) throw new Error(tx("The spreadsheet isn't ready yet."));
      const { ops, note } = parseOps(answer);
      const before = structuredClone(wb.save()) as { id: string };
      const chartsBefore = charts;
      const result = applySheetOps(wb.getActiveSheet() as unknown as AiSheet, ops, charts);
      if (result.charts.length) setCharts((list) => [...list, ...result.charts]);
      return {
        note,
        undo: ops.length
          ? () => {
              api.current?.disposeUnit(before.id);
              api.current?.createWorkbook(before);
              setCharts(chartsBefore);
            }
          : undefined,
      };
    },
  };

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} canSave={ready} ai={ai}>
      {err && <Notice tone="error">{err}</Notice>}
      {!ready && !err && <Loading />}
      {ready && ext === "xlsx" && (
        <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{tx("Chart from selection")}:</span>
          {KINDS.map(([kind, label]) => (
            <button key={kind} type="button" onClick={() => addChart(kind)} className="rounded-lg border border-border px-3 py-1 hover:bg-muted">
              {tx(label)}
            </button>
          ))}
          {hint && <span className="text-amber-600">{hint}</span>}
        </div>
      )}
      <div ref={host} className="relative h-[72vh] min-h-96 w-full overflow-hidden rounded-2xl bg-white" style={{ display: err ? "none" : undefined }} />
      {ready && (
        <ChartPanel
          charts={charts}
          read={readCells}
          sheetName={(id) => sheetOf(id)?.getSheetName() ?? null}
          onTitle={(id, title) => {
            setCharts(charts.map((c) => (c.id === id ? { ...c, title } : c)));
            markDirty();
          }}
          onRemove={(id) => {
            setCharts(charts.filter((c) => c.id !== id));
            markDirty();
          }}
        />
      )}
    </EditorFrame>
  );
}
