"use client";

import { useCallback, useState } from "react";
import { readBytes } from "@/lib/core/download";
import { getPageCount, PdfError } from "@/lib/pdf/operations";
import { getEntitlements } from "@/lib/plans/entitlements";
import { localizeMessage } from "@/i18n/errors";
import { useT } from "@/i18n/provider";
import { MB } from "@/lib/core/files";

/** Client-side limits. Anonymous limits apply until the signed-in plan is known. */
export const CLIENT_LIMITS = getEntitlements("anonymous");
export const MAX_BYTES = CLIENT_LIMITS.maxFileMb * MB;

export interface LoadedPdf {
  file: File;
  bytes: Uint8Array;
  pageCount: number;
}

export function usePdfFile() {
  const t = useT();
  const badPdf = t.app.pdf.badPdf;
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const bytes = await readBytes(file);
      const pageCount = await getPageCount(bytes);
      setPdf({ file, bytes, pageCount });
    } catch (err) {
      setPdf(null);
      setError(err instanceof PdfError ? localizeMessage(err.message, t) : badPdf);
    } finally {
      setLoading(false);
    }
  }, [badPdf, t]);

  const clear = useCallback(() => {
    setPdf(null);
    setError(null);
  }, []);

  return { pdf, error, loading, load, clear };
}
