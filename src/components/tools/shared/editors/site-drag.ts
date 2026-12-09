import type { PointerEvent as ReactPointerEvent } from "react";

export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Positions and cursors of the eight resize handles around the selected element. */
export const HANDLES: [Handle, string][] = [
  ["n", "left-1/2 -top-1.5 h-2.5 w-5 -translate-x-1/2 cursor-ns-resize"],
  ["s", "left-1/2 -bottom-1.5 h-2.5 w-5 -translate-x-1/2 cursor-ns-resize"],
  ["e", "top-1/2 -right-1.5 h-5 w-2.5 -translate-y-1/2 cursor-ew-resize"],
  ["w", "top-1/2 -left-1.5 h-5 w-2.5 -translate-y-1/2 cursor-ew-resize"],
  ["nw", "-left-1.5 -top-1.5 size-3 cursor-nwse-resize"],
  ["ne", "-right-1.5 -top-1.5 size-3 cursor-nesw-resize"],
  ["sw", "-left-1.5 -bottom-1.5 size-3 cursor-nesw-resize"],
  ["se", "-right-1.5 -bottom-1.5 size-3 cursor-nwse-resize"],
];

/** Positions and sizes snap to this grid unless Alt is held. */
export const GRID = 8;
export const snapTo = (value: number, on: boolean) => (on ? Math.round(value / GRID) * GRID : Math.round(value));

/** Elements that cannot contain other elements, so nothing can be dropped inside them. */
export const NO_CHILDREN = /^(IMG|HR|INPUT|BR|SELECT|TEXTAREA|SVG|CANVAS|VIDEO|AUDIO|IFRAME)$/;

/**
 * Follows one pointer from a handle until it is released. The handle captures the pointer, so the drag keeps
 * working while the mouse is over the page frame or outside the window. Escape cancels.
 */
export function track(
  ev: ReactPointerEvent<HTMLElement>,
  wins: (Window | null | undefined)[],
  move: (m: PointerEvent) => void,
  finish: (committed: boolean) => void,
) {
  const handle = ev.currentTarget;
  handle.setPointerCapture(ev.pointerId);
  let done = false;
  const stop = (ok: boolean) => {
    if (done) return;
    done = true;
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", up);
    handle.removeEventListener("pointercancel", cancel);
    handle.removeEventListener("lostpointercapture", cancel);
    wins.forEach((w) => w?.removeEventListener("keydown", key, true));
    try {
      handle.releasePointerCapture(ev.pointerId);
    } catch {
      /* already released */
    }
    finish(ok);
  };
  const up = () => stop(true);
  const cancel = () => stop(false);
  const key = (k: Event) => {
    if ((k as KeyboardEvent).key === "Escape") {
      k.preventDefault();
      stop(false);
    }
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", up);
  handle.addEventListener("pointercancel", cancel);
  handle.addEventListener("lostpointercapture", cancel);
  wins.forEach((w) => w?.addEventListener("keydown", key, true));
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** New size and offset for a resize drag of `handle` by (dx, dy), in page pixels. Shift keeps the proportions. */
export function resizeBox(handle: Handle, start: Box, dx: number, dy: number, keepRatio: boolean, snap: boolean, min = 16): Box {
  let { left, top, width, height } = start;
  const west = handle.includes("w");
  const north = handle.includes("n");
  if (handle.includes("e")) width = start.width + dx;
  if (west) width = start.width - dx;
  if (handle.includes("s")) height = start.height + dy;
  if (north) height = start.height - dy;
  if (keepRatio && handle.length === 2 && start.height > 0) {
    const ratio = start.width / start.height;
    if (Math.abs(width - start.width) / start.width > Math.abs(height - start.height) / start.height) height = width / ratio;
    else width = height * ratio;
  }
  const w = Math.max(min, snapTo(width, snap));
  const h = Math.max(min, snapTo(height, snap));
  // Dragging a west or north handle moves the opposite edge's anchor, so the far side stays put.
  if (west) left = start.left + (start.width - w);
  if (north) top = start.top + (start.height - h);
  return { left, top, width: w, height: h };
}
