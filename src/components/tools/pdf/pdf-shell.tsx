"use client";

import { Fragment, type ReactNode } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { Button, GlassCard, Notice } from "@/components/ui/primitives";
import { formatBytes } from "@/lib/core/files";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { MAX_BYTES, usePdfFile, type LoadedPdf } from "./use-pdf-file";

/** Single-PDF tool frame: pick a file, show its summary, render tool options. */
export function SinglePdfShell({ children }: { children: (pdf: LoadedPdf, clear: () => void) => ReactNode }) {
  const t = useT();
  const { pdf, error, loading, load, clear } = usePdfFile();

  if (!pdf) {
    return (
      <div className="space-y-3">
        <Dropzone accept={["pdf"]} maxBytes={MAX_BYTES} onFiles={(f) => f[0] && void load(f[0])} title={loading ? t.app.pdf.opening : undefined} />
        {error && <Notice tone="error" title={t.app.pdf.openFail}>{error}</Notice>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <GlassCard className="flex items-center gap-3 p-4">
        <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
          <Icon name="pdf" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{pdf.file.name}</p>
          <p className="text-sm text-muted">
            {fmt(pdf.pageCount === 1 ? t.app.pdf.pageOne : t.app.pdf.pageMany, { n: pdf.pageCount })} · {formatBytes(pdf.file.size)}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={clear}>
          {t.ui.change}
        </Button>
      </GlassCard>
      {/* A new file starts the tool afresh. */}
      <Fragment key={`${pdf.file.name}:${pdf.file.size}:${pdf.file.lastModified}`}>{children(pdf, clear)}</Fragment>
      <Dropzone variant="hidden" accept={["pdf"]} maxBytes={MAX_BYTES} onFiles={(f) => f[0] && void load(f[0])} />
    </div>
  );
}

export function OptionsCard({ children }: { children: ReactNode }) {
  return <GlassCard className="space-y-5 p-5">{children}</GlassCard>;
}
