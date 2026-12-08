"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { useTx } from "@/i18n/editor-strings";
import { layoutSheet, PAGE_MARGIN } from "@/lib/cv/export";
import type { CvData } from "@/lib/cv/model";
import { CvPreview } from "./cv-preview";
import { FitSheet } from "./fit-sheet";

interface Layout {
  cuts: number[];
  background: string;
}

/** The CV as separate A4 pages. `source` holds a full-size copy that the page breaks are measured on. */
export function PagedPreview({ cv, source }: { cv: CvData; source: RefObject<HTMLDivElement | null> }) {
  const tx = useTx();
  const [layout, setLayout] = useState<Layout>({ cuts: [0, 1123], background: "" });

  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      const sheet = source.current?.querySelector<HTMLElement>(".cv-sheet");
      if (!alive || !sheet) return;
      const { cuts } = layoutSheet(sheet);
      // Sidebar designs colour a column; the margins of later pages keep it.
      const background = (sheet.firstElementChild as HTMLElement | null)?.style.backgroundImage || (sheet.firstElementChild as HTMLElement | null)?.style.background || "";
      setLayout((old) => (old.background === background && old.cuts.join() === cuts.join() ? old : { cuts, background: background.includes("to right") ? background : "" }));
    };
    measure();
    void document.fonts.ready.then(measure);
    return () => {
      alive = false;
    };
  }, [cv, source]);

  const count = layout.cuts.length - 1;
  return (
    <div className="space-y-3">
      {layout.cuts.slice(0, -1).map((start, i) => (
        <div key={i} className="space-y-1">
          {count > 1 && <p className="no-print text-center text-xs text-subtle">{tx("Page {n} of {total}", { n: i + 1, total: count })}</p>}
          <div className="cv-frame overflow-hidden rounded-2xl shadow-[var(--shadow)] ring-1 ring-[var(--line)]">
            <FitSheet>
              <div style={{ width: 794, height: 1123, overflow: "hidden", position: "relative", background: layout.background || "#fff" }}>
                <div style={{ position: "absolute", left: 0, top: i === 0 ? 0 : PAGE_MARGIN, width: 794, height: count > 1 ? layout.cuts[i + 1]! - start : 1123, overflow: "hidden" }}>
                  <div style={{ marginTop: -start }}>
                    <CvPreview cv={cv} />
                  </div>
                </div>
              </div>
            </FitSheet>
          </div>
        </div>
      ))}
    </div>
  );
}
