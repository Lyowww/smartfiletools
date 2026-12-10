"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/core/cn";
import { formatBytes, validateFile, type FileKind } from "@/lib/core/files";
import { splitLocale } from "@/i18n/config";
import { useT } from "@/i18n/provider";
import { takeHandoff } from "@/lib/helper/file-handoff";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { Icon } from "./icon";
import { Notice } from "./primitives";
import { useFileDrop } from "./use-file-drop";

export interface DropzoneProps {
  accept: FileKind[];
  multiple?: boolean;
  maxBytes: number;
  maxFiles?: number;
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
  /** Offer the device camera (mobile) for image tools. */
  capture?: boolean;
  /**
   * "compact" is a slim "add more" strip. "hidden" shows nothing until a file is dropped or pasted,
   * for tools that already hold a file and can take another one in its place.
   */
  variant?: "full" | "compact" | "hidden";
}

const ACCEPT_ATTR: Record<FileKind, string> = {
  pdf: ".pdf,application/pdf",
  image: ".jpg,.jpeg,.png,.webp,.gif,.bmp,.avif,image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif",
  text: ".txt,.md,.markdown,.json,.html,.htm,.svg,text/plain,application/json,text/html,image/svg+xml",
  csv: ".csv,.tsv,text/csv,text/tab-separated-values",
  rtf: ".rtf",
  subs: ".srt,.vtt",
  docx: ".docx",
  xlsx: ".xlsx",
  pptx: ".pptx",
  unknown: "",
};

/** File picker, drag-and-drop and paste, with validation (extension, size, magic bytes). */
export function Dropzone({ accept, multiple, maxBytes, maxFiles = 50, onFiles, title, hint, capture, variant = "full" }: DropzoneProps) {
  const t = useT();
  const inputId = useId();
  const cameraRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<string[]>([]);

  async function handle(list: FileList | File[] | null) {
    if (!list || list.length === 0) return;
    const files = Array.from(list).slice(0, multiple ? maxFiles : 1);
    const ok: File[] = [];
    const errs: string[] = [];
    if (list.length > files.length) errs.push(fmt(t.app.pdf.firstFiles, { n: files.length }));
    for (const f of files) {
      const head = new Uint8Array(await f.slice(0, 16).arrayBuffer());
      const res = validateFile(f, { accept, maxBytes }, head);
      if (res.ok) ok.push(f);
      else errs.push(`${f.name}: ${localizeMessage(res.message, t)}`);
    }
    setErrors(errs);
    if (ok.length) onFiles(ok);
  }

  // A file Fily brought along to this page is added as if it had been dropped here.
  const { rest: path } = splitLocale(usePathname());
  useEffect(() => {
    const brought = takeHandoff(path);
    // Not cleaned up on purpose: React runs this effect twice in development, and the file is only handed over once.
    if (brought) void Promise.resolve().then(() => handle([brought]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dragging = useFileDrop(rootRef, (files) => void handle(files));

  const acceptAttr = accept.map((k) => ACCEPT_ATTR[k]).join(",");

  const notAdded = errors.length > 0 && (
    <Notice tone="error" title={t.ui.notAdded}>
      <ul className="list-disc pl-4">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </Notice>
  );

  if (variant === "hidden") {
    return (
      // Kept in the layout (not display: none) so it counts as a place to drop on.
      <div ref={rootRef}>
        {dragging && (
          <div className="bg-accent-soft pointer-events-none fixed inset-3 z-[90] grid place-items-center rounded-[32px] text-lg font-semibold text-accent ring-4 ring-[var(--accent)] backdrop-blur-sm">
            {t.ui.dropReplace}
          </div>
        )}
        {notAdded}
      </div>
    );
  }
  const compact = variant === "compact";

  return (
    <div ref={rootRef} className="space-y-3">
      <label
        htmlFor={inputId}
        className={cn(
          "group flex cursor-pointer items-center justify-center text-center transition duration-300",
          compact ? "min-h-16 flex-wrap gap-x-3 gap-y-1 rounded-2xl border-2 border-dashed border-[var(--line)] p-3" : "glass snow-roof min-h-52 flex-col gap-3 rounded-[32px] p-8",
          dragging ? "bg-accent-soft scale-[1.01] ring-4 ring-[var(--accent-soft)]" : compact ? "hover:bg-accent-soft" : "hover:shadow-[0_24px_60px_-28px_var(--accent)]",
        )}
      >
        {compact ? (
          <Icon name="upload" className="size-5 text-accent" />
        ) : (
          <span className="bg-grad grid size-14 place-items-center rounded-2xl shadow-[0_12px_28px_-12px_var(--accent)] transition duration-300 group-hover:-translate-y-1 group-hover:scale-105">
            <Icon name="upload" className="size-6" />
          </span>
        )}
        <span className={cn("font-medium", compact ? "text-sm" : "text-base")}>{title ?? (multiple ? t.ui.chooseFiles : t.ui.chooseFile)}</span>
        {!compact && <span className="text-sm text-muted">{hint ?? fmt(t.ui.limitHint, { size: formatBytes(maxBytes) })}</span>}
        <span className="text-xs text-subtle [@media(pointer:coarse)]:hidden">{t.ui.pasteHint}</span>
        <input
          id={inputId}
          type="file"
          className="sr-only"
          accept={acceptAttr}
          multiple={multiple}
          onChange={(e) => {
            void handle(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {capture && (
        <>
          <button type="button" onClick={() => cameraRef.current?.click()} className="glass mx-auto flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium sm:hidden">
            <Icon name="camera" className="size-4" /> {t.ui.takePhoto}
          </button>
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              void handle(e.target.files);
              e.target.value = "";
            }}
          />
        </>
      )}
      {notAdded}
    </div>
  );
}
