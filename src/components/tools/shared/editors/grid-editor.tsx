"use client";

import { useEffect, useState } from "react";
import { Button, Notice } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, type EditorProps } from "./frame";

const MAX_CELLS = 20000;

function toDelimited(rows: string[][], d: string): string {
  const cell = (v: string) =>
    d === "\t"
      ? v.replace(/[\t\r\n]+/g, " ")
      : /[",\n\r]/.test(v)
        ? `"${v.replace(/"/g, '""')}"`
        : v;
  return rows.map((r) => r.map(cell).join(d)).join("\n") + "\n";
}

/** Spreadsheet-style grid for csv / tsv / xlsx. */
export default function GridEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const [rows, setRows] = useState<string[][] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      let r: string[][];
      if (ext === "xlsx")
        r = await (
          await import("@/lib/convert/office-lite")
        ).readXlsx(await blob.arrayBuffer());
      else
        r = (await import("@/lib/convert/text-formats")).parseCsv(
          await blob.text(),
          ext === "tsv" ? "\t" : undefined,
        );
      const w = Math.max(1, ...r.map((x) => x.length));
      r = r.map((x) => Array.from({ length: w }, (_, i) => x[i] ?? ""));
      if (alive) setRows(r.length ? r : [Array(w).fill("")]);
    })();
    return () => {
      alive = false;
    };
  }, [blob, ext]);

  const tooBig = rows
    ? rows.length * (rows[0]?.length ?? 0) > MAX_CELLS
    : false;
  const set = (i: number, j: number, v: string) =>
    setRows((r) =>
      r!.map((row, a) =>
        a === i ? row.map((c, b) => (b === j ? v : c)) : row,
      ),
    );
  const width = rows?.[0]?.length ?? 1;

  const save = async () => {
    if (!rows) return;
    if (ext === "xlsx")
      onDone(await (await import("@/lib/convert/office-lite")).writeXlsx(rows));
    else
      onDone(
        new Blob([toDelimited(rows, ext === "tsv" ? "\t" : ",")], {
          type: ext === "tsv" ? "text/tab-separated-values" : "text/csv",
        }),
      );
  };

  return (
    <EditorFrame
      title={name}
      onSave={save}
      onClose={onClose}
      canSave={!!rows && !tooBig}
    >
      {!rows ? (
        <Loading />
      ) : tooBig ? (
        <Notice tone="warning">{t.ui.edit.tooMany}</Notice>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon="plus"
              onClick={() => setRows((r) => [...r!, Array(width).fill("")])}
            >
              {t.ui.edit.addRow}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon="plus"
              onClick={() => setRows((r) => r!.map((x) => [...x, ""]))}
            >
              {t.ui.edit.addCol}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon="trash"
              disabled={width < 2}
              onClick={() => setRows((r) => r!.map((x) => x.slice(0, -1)))}
            >
              {t.ui.edit.delCol}
            </Button>
          </div>
          <div className="max-h-[56vh] overflow-auto rounded-2xl bg-[var(--line)] p-1">
            <table className="border-separate border-spacing-1 text-sm">
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((c, j) => (
                      <td key={j} className="p-0">
                        <input
                          value={c}
                          onChange={(e) => set(i, j, e.target.value)}
                          aria-label={`${i + 1}:${j + 1}`}
                          className={`h-9 w-36 rounded-lg bg-[var(--glass)] px-2 outline-none focus:ring-2 focus:ring-[var(--accent)] ${i === 0 ? "font-semibold" : ""}`}
                        />
                      </td>
                    ))}
                    <td className="p-0">
                      <button
                        type="button"
                        aria-label={t.ui.edit.delRow}
                        title={t.ui.edit.delRow}
                        disabled={rows.length < 2}
                        onClick={() =>
                          setRows((r) => r!.filter((_, a) => a !== i))
                        }
                        className="grid size-9 place-items-center rounded-lg text-muted hover:text-fg disabled:opacity-30"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </EditorFrame>
  );
}
