"use client";

import { useEffect, useRef, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { Button, Field, GlassCard, Input, Notice, Progress, Select } from "@/components/ui/primitives";
import { downloadBlob } from "@/lib/core/download";
import { extensionOf, formatBytes } from "@/lib/core/files";
import { recordActivity } from "@/lib/core/history";
import { trackFileProcessed } from "@/lib/gtag";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { useLocale, useT } from "@/i18n/provider";
import { estimateChars, translateFile, type TranslateResult } from "@/lib/translate/engine";
import { sanitizeLanguageName, TRANSLATE_LANGUAGES } from "@/lib/translate/languages";

const MAX_FILES = 10;
const MAX_BYTES = 25 * 1024 * 1024;
const CUSTOM = "__custom";

type Row =
  | { state: "queued" | "running"; part?: string }
  | { state: "done"; result: TranslateResult }
  | { state: "error"; message: string };

export function TranslateTool() {
  const t = useT();
  const tt = t.app.translate;
  const locale = useLocale();
  const [files, setFiles] = useState<File[]>([]);
  const [lang, setLang] = useState(locale === "en" ? "hy" : "en");
  const [custom, setCustom] = useState("");
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [configured, setConfigured] = useState(true);
  const [stopped, setStopped] = useState(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    fetch("/api/translate", { cache: "no-store" })
      .then((r) => r.json())
      .then((s: { configured: boolean; remainingChars: number }) => {
        setConfigured(s.configured);
        setRemaining(s.remainingChars);
      })
      .catch(() => undefined);
  }, []);

  // Dev-only hook for exercising the pipeline from the console.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    (window as unknown as { __translate?: unknown }).__translate = async (f: File, lang: string) => {
      const r = await translateFile(f, lang, { suffix: "x" });
      let xml = "";
      if (/\.docx$/.test(r.name)) xml = await (await (await import("jszip")).default.loadAsync(await r.blob.arrayBuffer())).file("word/document.xml")!.async("string");
      let pdfText = "";
      if (/\.pdf$/.test(r.name)) {
        const { extractPdfText } = await import("@/lib/pdf/render");
        pdfText = (await extractPdfText(new Uint8Array(await r.blob.arrayBuffer()))).pages.join("\n--\n");
      }
      return { name: r.name, extra: r.extra?.name, pdfText, flagged: r.flagged, untranslated: r.untranslated, segments: r.segments, xml };
    };
  }, []);

  const key = (f: File) => `${f.name}:${f.size}:${f.lastModified}`;
  const customName = lang === CUSTOM ? sanitizeLanguageName(custom) : null;
  const target = lang === CUSTOM ? customName : (TRANSLATE_LANGUAGES.find((l) => l.code === lang)?.en ?? null);
  const suffix = lang === CUSTOM ? (customName ?? "x") : lang;
  const label = lang === CUSTOM ? (customName ?? "…") : (TRANSLATE_LANGUAGES.find((l) => l.code === lang)?.native ?? "");
  const hasPdf = files.some((f) => extensionOf(f.name) === "pdf");
  const finished = Object.values(rows).filter((r): r is Extract<Row, { state: "done" }> => r.state === "done");

  function add(picked: File[]) {
    setFiles((prev) => {
      const next = [...prev];
      for (const f of picked) if (next.length < MAX_FILES && !next.some((p) => key(p) === key(f))) next.push(f);
      return next;
    });
    setStopped(false);
  }

  async function run() {
    if (!target || busy) return;
    const ctl = new AbortController();
    abort.current = ctl;
    setBusy(true);
    setStopped(false);
    setProgress(0);
    setRows(Object.fromEntries(files.map((f) => [key(f), { state: "queued" } as Row])));
    const set = (f: File, r: Row) => setRows((p) => ({ ...p, [key(f)]: r }));
    let done = 0;
    for (const f of files) {
      if (ctl.signal.aborted) break;
      set(f, { state: "running", part: tt.reading.replace("{name}", "") });
      try {
        if (remaining !== null) {
          const need = await estimateChars(f);
          if (need > remaining) throw new Error(fmt(tt.tooBig, { name: f.name }));
        }
        const result = await translateFile(f, target, {
          signal: ctl.signal,
          suffix,
          onRemaining: setRemaining,
          onProgress: (d, n) => {
            set(f, { state: "running", part: fmt(tt.part, { i: Math.min(d + 1, n), n }) });
            setProgress((done + d / n) / files.length);
          },
        });
        set(f, { state: "done", result });
        recordActivity({ tool: "translate", label: `Translate: ${target}`, fileName: f.name });
        trackFileProcessed("translate");
      } catch (err) {
        if ((err as Error).name === "AbortError") break;
        const raw = err instanceof Error ? err.message : "Something went wrong.";
        const msg = /^No translatable text/.test(raw) ? fmt(tt.empty, { name: f.name }) : localizeMessage(raw, t);
        set(f, { state: "error", message: msg });
        // Daily limits end the whole batch.
        if (/allowance|at capacity|free AI limit/i.test(raw)) break;
      }
      done++;
      setProgress(done / files.length);
    }
    setStopped(ctl.signal.aborted);
    setBusy(false);
  }

  async function downloadZip() {
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    finished.forEach((r) => {
      zip.file(r.result.name, r.result.blob);
      if (r.result.extra) zip.file(r.result.extra.name, r.result.extra.blob);
    });
    downloadBlob(await zip.generateAsync({ type: "blob" }), `translated-${suffix}.zip`);
  }

  return (
    <div className="space-y-6">
      <Notice tone="warning" title={tt.discTitle}>
        {tt.discBody}
      </Notice>

      {!configured && <Notice tone="error" title={t.app.ai.notAvail}>{t.app.ai.notAvailBody}</Notice>}

      {files.length < MAX_FILES && !busy && (
        <Dropzone accept={["docx", "pptx", "xlsx", "pdf", "text", "csv", "subs"]} multiple maxFiles={MAX_FILES - files.length} maxBytes={MAX_BYTES} title={tt.dropTitle} hint={tt.dropHint} onFiles={add} />
      )}

      {files.length > 0 && (
        <GlassCard strong className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{fmt(tt.files, { n: files.length })}</p>
            {!busy && (
              <Button variant="ghost" size="sm" onClick={() => (setFiles([]), setRows({}))}>
                {t.ui.startOver}
              </Button>
            )}
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {files.map((f) => {
              const r = rows[key(f)];
              return (
                <li key={key(f)} className="space-y-1 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-[10px] font-bold uppercase text-accent">{extensionOf(f.name).slice(0, 4)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <p className="text-xs text-subtle">
                        {formatBytes(f.size)}
                        {r?.state === "running" && <> · {r.part}</>}
                        {r?.state === "queued" && <> · …</>}
                      </p>
                    </div>
                    {r?.state === "running" && <Icon name="spinner" className="size-4 animate-spin text-accent" />}
                    {r?.state === "done" && (
                      <>
                        <Icon name="check" className="size-5 text-success" />
                        <Button size="sm" variant="secondary" icon="download" onClick={() => downloadBlob(r.result.blob, r.result.name)}>
                          {t.ui.download}
                        </Button>
                        {r.result.extra && (
                          <Button size="sm" variant="ghost" onClick={() => downloadBlob(r.result.extra!.blob, r.result.extra!.name)}>
                            .{r.result.extra.name.split(".").pop()}
                          </Button>
                        )}
                      </>
                    )}
                    {!busy && !r && (
                      <button type="button" aria-label={tt.remove} onClick={() => setFiles((p) => p.filter((x) => key(x) !== key(f)))} className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-[var(--line)]">
                        <Icon name="x" className="size-4" />
                      </button>
                    )}
                  </div>
                  {r?.state === "error" && <p className="pl-11 text-xs text-[var(--danger,#dc2626)]">{fmt(tt.failedFile, { name: f.name, reason: r.message })}</p>}
                  {r?.state === "done" && r.result.flagged > 0 && <p className="pl-11 text-xs text-warning">{fmt(tt.flagged, { n: r.result.flagged, name: f.name })}</p>}
                  {r?.state === "done" && r.result.untranslated > 0 && <p className="pl-11 text-xs text-warning">{fmt(tt.untranslated, { n: r.result.untranslated, name: f.name })}</p>}
                  {r?.state === "done" && r.result.convertedTo && <p className="pl-11 text-xs text-subtle">{tt.pdfFallback}</p>}
                </li>
              );
            })}
          </ul>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={tt.language} htmlFor="tr-lang">
              <Select id="tr-lang" value={lang} disabled={busy} onChange={(e) => setLang(e.target.value)}>
                {TRANSLATE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} ({l.en.replace(/ \(.*\)/, "")})
                  </option>
                ))}
                <option value={CUSTOM}>{tt.custom}</option>
              </Select>
            </Field>
            {lang === CUSTOM && (
              <Field label={tt.customLabel} htmlFor="tr-custom" hint={custom && !customName ? tt.invalidLang : undefined}>
                <Input id="tr-custom" value={custom} maxLength={60} placeholder={tt.customPlaceholder} disabled={busy} onChange={(e) => setCustom(e.target.value)} />
              </Field>
            )}
          </div>

          {hasPdf && <Notice tone="info">{tt.pdfNote}</Notice>}

          {busy && <Progress value={progress} />}
          <div className="flex flex-wrap items-center gap-3">
            {busy ? (
              <Button variant="secondary" onClick={() => abort.current?.abort()}>
                {tt.cancel}
              </Button>
            ) : (
              <Button size="lg" icon="translate" disabled={!target || !configured || files.length === 0} className="w-full sm:w-auto" onClick={run}>
                {files.length > 1 ? fmt(tt.button, { n: files.length, lang: label }) : fmt(tt.buttonOne, { lang: label })}
              </Button>
            )}
            {remaining !== null && <span className="text-xs text-subtle">{fmt(tt.left, { n: remaining.toLocaleString(locale === "ru" ? "ru-RU" : "en-US") })}</span>}
          </div>
          <p className="text-xs text-subtle">{tt.privacy}</p>
        </GlassCard>
      )}

      {stopped && <Notice tone="info">{tt.stopped}</Notice>}
      {finished.length > 1 && !busy && (
        <Button icon="download" onClick={downloadZip}>
          {tt.zip} ({finished.length})
        </Button>
      )}
    </div>
  );
}
