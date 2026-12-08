"use client";

import { useTx } from "@/i18n/editor-strings";
import "@univerjs/preset-sheets-core/lib/index.css";
import "@univerjs/preset-sheets-filter/lib/index.css";
import "@univerjs/preset-sheets-find-replace/lib/index.css";

import { useContext, useEffect, useRef, useState } from "react";
import { Notice } from "@/components/ui/primitives";
import { useLocale } from "@/i18n/provider";
import { guardCell } from "@/lib/workspace/csv-guard";
import { emptyWorkbook, rowsToWorkbook, workbookToRows, workbookToXlsx, xlsxToWorkbook } from "@/lib/workspace/xlsx-univer";
import { DirtyCtx, EditorFrame, Loading, type EditorProps } from "./frame";

type Api = { getActiveWorkbook: () => { save: () => unknown } | null; dispose: () => void };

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

  useEffect(() => {
    let dead = false;
    let ownApi: Api | null = null;
    let engine: { dispose: () => void } | null = null;
    (async () => {
      try {
        const [presets, core, filter, sort, find] = await Promise.all([
          import("@univerjs/presets"),
          import("@univerjs/preset-sheets-core"),
          import("@univerjs/preset-sheets-filter"),
          import("@univerjs/preset-sheets-sort"),
          import("@univerjs/preset-sheets-find-replace"),
        ]);
        const ru = locale === "ru";
        const [coreL, filterL, sortL, findL] = await Promise.all(
          ru
            ? [import("@univerjs/preset-sheets-core/locales/ru-RU"), import("@univerjs/preset-sheets-filter/locales/ru-RU"), import("@univerjs/preset-sheets-sort/locales/ru-RU"), import("@univerjs/preset-sheets-find-replace/locales/ru-RU")]
            : [import("@univerjs/preset-sheets-core/locales/en-US"), import("@univerjs/preset-sheets-filter/locales/en-US"), import("@univerjs/preset-sheets-sort/locales/en-US"), import("@univerjs/preset-sheets-find-replace/locales/en-US")],
        );
        if (dead || !host.current) return;
        const tag = ru ? presets.LocaleType.RU_RU : presets.LocaleType.EN_US;
        const title = name.replace(/\.[^.]+$/, "");
        const id = `wb-${crypto.randomUUID()}`;
        const data = ext === "xlsx" ? await xlsxToWorkbook(await blob.arrayBuffer(), id, title) : ext === "csv" || ext === "tsv" ? rowsToWorkbook((await import("@/lib/convert/text-formats")).parseCsv(await blob.text(), ext === "tsv" ? "\t" : undefined), id, title) : emptyWorkbook(id, title);
        if (dead || !host.current) return;
        const { univer, univerAPI } = presets.createUniver({
          locale: tag,
          locales: { [tag]: presets.mergeLocales(coreL.default, filterL.default, sortL.default, findL.default) },
          darkMode: document.documentElement.classList.contains("dark"),
          presets: [core.UniverSheetsCorePreset({ container: host.current }), filter.UniverSheetsFilterPreset(), sort.UniverSheetsSortPreset(), find.UniverSheetsFindReplacePreset()],
        });
        engine = univer;
        univerAPI.createWorkbook(data);
        ownApi = univerAPI as unknown as Api;
        api.current = ownApi;
        const start = Date.now();
        (univerAPI as unknown as { addEvent: (e: unknown, f: (p: { id?: string }) => void) => void; Event: { CommandExecuted: unknown } }).addEvent(
          (univerAPI as unknown as { Event: { CommandExecuted: unknown } }).Event.CommandExecuted,
          (c) => {
            if (Date.now() - start > 1500 && c.id && /mutation/i.test(c.id) && !/selection|scroll|zoom|viewport/i.test(c.id)) dirtyRef.current();
          },
        );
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
    if (ext === "xlsx") onDone(await workbookToXlsx(snap));
    else {
      const d = ext === "tsv" ? "\t" : ",";
      const text = workbookToRows(snap).map((r) => r.map((c) => csvCell(c, d)).join(d)).join("\n") + "\n";
      onDone(new Blob([text], { type: ext === "tsv" ? "text/tab-separated-values" : "text/csv" }));
    }
  };

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} canSave={ready}>
      {err && <Notice tone="error">{err}</Notice>}
      {!ready && !err && <Loading />}
      <div ref={host} className="relative h-[72vh] min-h-96 w-full overflow-hidden rounded-2xl bg-white" style={{ display: err ? "none" : undefined }} />
    </EditorFrame>
  );
}
