"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/core/cn";
import { formatBytes, validateFile, type FileKind } from "@/lib/core/files";
import { splitLocale } from "@/i18n/config";
import { useT } from "@/i18n/provider";
import { takeHandoff } from "@/lib/helper/file-handoff";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { Icon } from "./icon";
import { Notice } from "./primitives";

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

/** File picker + drag-and-drop with validation (extension, size, magic bytes). */
export function Dropzone({ accept, multiple, maxBytes, maxFiles = 50, onFiles, title, hint, capture }: DropzoneProps) {
  const t = useT();
  const inputId = useId();
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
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

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void handle(e.dataTransfer.files);
  }

  const acceptAttr = accept.map((k) => ACCEPT_ATTR[k]).join(",");

  return (
    <div className="space-y-3">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "glass snow-roof group flex min-h-52 cursor-pointer flex-col items-center justify-center gap-3 rounded-[32px] p-8 text-center transition duration-300",
          dragging ? "bg-accent-soft scale-[1.01] ring-4 ring-[var(--accent-soft)]" : "hover:shadow-[0_24px_60px_-28px_var(--accent)]",
        )}
      >
        <span className="bg-grad grid size-14 place-items-center rounded-2xl shadow-[0_12px_28px_-12px_var(--accent)] transition duration-300 group-hover:-translate-y-1 group-hover:scale-105">
          <Icon name="upload" className="size-6" />
        </span>
        <span className="text-base font-medium">{title ?? (multiple ? t.ui.chooseFiles : t.ui.chooseFile)}</span>
        <span className="text-sm text-muted">{hint ?? fmt(t.ui.limitHint, { size: formatBytes(maxBytes) })}</span>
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
      {errors.length > 0 && (
        <Notice tone="error" title={t.ui.notAdded}>
          <ul className="list-disc pl-4">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </Notice>
      )}
    </div>
  );
}
