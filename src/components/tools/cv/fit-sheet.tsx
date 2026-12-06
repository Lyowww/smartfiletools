"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const SHEET_W = 794;

/** Scales a fixed-width A4 sheet to its container (or a fixed scale for thumbnails). Printing resets the scale. */
export function FitSheet({ children, scale, className }: { children: ReactNode; scale?: number; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(scale ?? 1);
  const [h, setH] = useState<number | undefined>(undefined);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const next = scale ?? Math.min(1, o.clientWidth / SHEET_W);
      setS(next);
      setH(i.offsetHeight * next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [scale]);

  return (
    <div ref={outer} className={`fit-sheet ${className ?? ""}`} style={{ width: scale ? SHEET_W * scale : "100%", height: h, overflow: "hidden" }}>
      <div ref={inner} className="fit-sheet-inner" style={{ width: SHEET_W, transform: `scale(${s})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}
