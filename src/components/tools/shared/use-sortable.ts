"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

/**
 * Drag-and-drop ordering with a mouse, pen or finger. With a finger, press and hold first, so that
 * swiping still scrolls. Spread `item(index)` on each element; `onDrop` gets the dragged and target positions.
 */
export function useSortable(onDrop: (from: number, to: number) => void) {
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);

  const start = (index: number, group: string) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,input,select,textarea,a")) return;
    const source = e.currentTarget;
    const touch = e.pointerType === "touch";
    const origin = { x: e.clientX, y: e.clientY };
    let active = false;
    let over = index;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The list may sit in its own scrolling box (an editor window) rather than in the page.
    let box = source.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    const begin = () => {
      active = true;
      setDrag({ from: index, over });
      document.body.style.userSelect = "none";
    };
    const move = (m: PointerEvent) => {
      const far = Math.hypot(m.clientX - origin.x, m.clientY - origin.y) > 6;
      if (!active) {
        if (touch && far) end(false); // a swipe: let the page scroll
        else if (!touch && far) begin();
        return;
      }
      const hit = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>(`[data-sort-group="${group}"]`);
      if (hit) {
        over = Number(hit.dataset.sortIndex);
        setDrag({ from: index, over });
      }
      // Long lists scroll when the item is held near the edge of the window.
      const r = box?.getBoundingClientRect();
      const top = Math.max(0, r?.top ?? 0);
      const bottom = Math.min(window.innerHeight, r?.bottom ?? window.innerHeight);
      const edge = Math.min(70, (bottom - top) / 4);
      const step = m.clientY < top + edge ? -14 : m.clientY > bottom - edge ? 14 : 0;
      if (step) (box ?? window).scrollBy(0, step);
    };
    const hold = (t: TouchEvent) => active && t.preventDefault();
    const end = (drop: boolean) => {
      clearTimeout(timer);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", cancel);
      removeEventListener("touchmove", hold);
      document.body.style.userSelect = "";
      if (active) setDrag(null);
      if (active && drop && over !== index) onDrop(index, over);
      active = false;
    };
    const up = () => end(true);
    const cancel = () => end(false);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    addEventListener("touchmove", hold, { passive: false });
    if (touch) timer = setTimeout(begin, 250);
    stop.current = cancel;
  };

  /** `group` keeps two lists on one page apart. */
  const item = (index: number, group = "sort") => ({
    "data-sort-group": group,
    "data-sort-index": index,
    onPointerDown: start(index, group),
    // The browser's own image dragging would take over.
    onDragStart: (e: { preventDefault: () => void }) => e.preventDefault(),
  });

  return { drag, item };
}
