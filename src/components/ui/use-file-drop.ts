"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { registerFileTarget } from "@/lib/core/file-intake";

/**
 * Lets an element take files by drag-and-drop and by paste. With `fallback` (the default) it also takes
 * files dropped or pasted elsewhere on the page. Returns true while a file is held over it.
 */
export function useFileDrop(ref: RefObject<HTMLElement | null>, onFiles: (files: File[], inside: boolean) => void, { fallback = true, disabled = false } = {}): boolean {
  const [dragging, setDragging] = useState(false);
  const latest = useRef(onFiles);
  useEffect(() => {
    latest.current = onFiles;
  });
  useEffect(() => {
    if (disabled) return;
    const remove = registerFileTarget({ element: () => ref.current, onFiles: (f, inside) => latest.current(f, inside), setDragging, fallback });
    return () => {
      remove();
      setDragging(false);
    };
  }, [ref, fallback, disabled]);
  return dragging;
}
