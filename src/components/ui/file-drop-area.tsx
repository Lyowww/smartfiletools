"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/core/cn";
import { useFileDrop } from "./use-file-drop";

/** Wraps part of a page so files can be dropped or pasted onto it. */
export function FileDropArea({ onFiles, fallback, className, children }: { onFiles: (files: File[], inside: boolean) => void; fallback?: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useFileDrop(ref, onFiles, { fallback });
  return (
    <div ref={ref} className={cn(className, dragging && "rounded-2xl ring-2 ring-[var(--accent)]")}>
      {children}
    </div>
  );
}
