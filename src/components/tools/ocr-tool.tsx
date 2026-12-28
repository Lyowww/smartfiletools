"use client";

import { useEffect, useRef, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { Badge, Button, GlassCard, Notice, Progress, Textarea } from "@/components/ui/primitives";
import { cn } from "@/lib/core/cn";
import { copyText, downloadBlob } from "@/lib/core/download";
import { recordActivity } from "@/lib/core/history";
import { trackFileProcessed } from "@/lib/gtag";
import { fileToAiImages } from "@/lib/ai/images";
import { MAX_AI_IMAGES } from "@/lib/ai/image-limits";
import { cleanAnswer } from "@/lib/exam/solution";
import { OCR_LANGUAGES, type OcrLanguageCode } from "@/lib/ocr/languages";
import { confidenceLabel, TesseractOcrEngine, type OcrResult } from "@/lib/ocr/tesseract";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { useT } from "@/i18n/provider";
import { CLIENT_LIMITS, MAX_BYTES } from "./pdf/use-pdf-file";
import { useAi } from "./ai/use-ai";

interface PageResult extends OcrResult {
  label: string;
}

/**
 * Image/PDF → text, two ways. "AI" sends the pictures to the model, which keeps formulas and symbols.
 * "On this device" runs Tesseract and uploads nothing; there, selectable PDF text is extracted directly.
 */
export function OcrTool({ defaultLangs = ["eng"], onText, allowAi = true }: { defaultLangs?: OcrLanguageCode[]; onText?: (text: string) => void; allowAi?: boolean }) {
  const t = useT();
  const o = t.app.ocr;
  const { status: aiStatus, request } = useAi();
  const [mode, setMode] = useState<"ai" | "device">("ai");
  // Before the status arrives AI is assumed; if it then fails, the file is read on the device instead.
  const aiOff = !allowAi || (aiStatus !== null && (!aiStatus.configured || aiStatus.remaining <= 0));
  const useAiMode = mode === "ai" && !aiOff;
  const [byAi, setByAi] = useState(false);
  const [langs, setLangs] = useState<OcrLanguageCode[]>(defaultLangs);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<{ label: string; progress: number } | null>(null);
  const [results, setResults] = useState<PageResult[] | null>(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const engine = useRef<TesseractOcrEngine | null>(null);

  useEffect(() => () => void engine.current?.terminate(), []);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function pick(f: File | null) {
    setFile(f);
    setPreview(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
  }

  const toggleLang = (c: OcrLanguageCode) => setLangs((cur) => (cur.includes(c) ? (cur.length > 1 ? cur.filter((x) => x !== c) : cur) : [...cur, c]));

  /** Reads the file with the AI. Returns why it couldn't, or null when done. */
  async function runAi(target: File): Promise<string | null> {
    setStatus({ label: o.aiReading, progress: 0.1 });
    const { images, total } = await fileToAiImages(target, CLIENT_LIMITS.ocrPagesPerJob);
    const parts: string[] = [];
    for (let i = 0; i < images.length; i += MAX_AI_IMAGES) {
      setStatus({ label: o.aiReading, progress: Math.max(0.1, i / images.length) });
      const res = await request({ feature: "ocr", images: images.slice(i, i + MAX_AI_IMAGES) });
      if (res.status === "error") return res.message;
      parts.push(cleanAnswer(res.text));
    }
    const joined = parts.join("\n\n").trim();
    setByAi(true);
    setResults([{ label: o.image, text: joined, confidence: 100, rotationDegrees: 0 }]);
    setText(joined);
    if (total > images.length) setNote(fmt(o.onlyFirst, { l: images.length, c: total }));
    if (!joined) setError(o.noText);
    recordActivity({ tool: "ocr", label: "OCR (AI)", fileName: target.name });
    if (joined) trackFileProcessed("ocr");
    return null;
  }

  async function run(target: File) {
    setError(null);
    setNote(null);
    setResults(null);
    setCopied(false);
    setByAi(false);
    let fallback: string | null = null;
    try {
      if (useAiMode) {
        fallback = await runAi(target).catch(() => t.app.err.aiUnavailable);
        if (fallback === null) return;
        setNote(fmt(o.aiFallback, { reason: fallback }));
      }
      engine.current ??= new TesseractOcrEngine();
      let images: { blob: Blob; label: string }[] = [{ blob: target, label: o.image }];
      if (target.type === "application/pdf" || target.name.toLowerCase().endsWith(".pdf")) {
        setStatus({ label: o.readingPdf, progress: 0 });
        const { extractPdfText, renderPdfPages } = await import("@/lib/pdf/render");
        const bytes = new Uint8Array(await target.arrayBuffer());
        const textLayer = await extractPdfText(bytes);
        if (!textLayer.likelyScanned) {
          const txt = textLayer.pages.join("\n\n").trim();
          setResults([{ label: o.textLayer, text: txt, confidence: 100, rotationDegrees: 0 }]);
          setText(txt);
          if (!fallback) setNote(o.nativeNote);
          setStatus(null);
          recordActivity({ tool: "ocr", label: "PDF text extracted", fileName: target.name });
          if (txt) trackFileProcessed("ocr");
          return;
        }
        const limit = CLIENT_LIMITS.ocrPagesPerJob;
        const count = textLayer.pages.length;
        const pages = Array.from({ length: Math.min(count, limit) }, (_, i) => i);
        if (count > limit && !fallback) setNote(fmt(o.onlyFirst, { l: limit, c: count }));
        const rendered = await renderPdfPages(bytes, { scale: 2, pages, onProgress: (d, t) => setStatus({ label: fmt(o.preparing, { d, t }), progress: d / t }) });
        images = rendered.map((r) => ({ blob: r.blob, label: fmt(t.app.pdf.pageWord, { n: r.index + 1 }) }));
      }
      const out: PageResult[] = [];
      for (const [i, img] of images.entries()) {
        const lbl = images.length > 1 ? fmt(o.recognisingN, { label: img.label, i: i + 1, n: images.length }) : o.recognising;
        setStatus({ label: lbl, progress: 0 });
        const r = await engine.current.recognize(img.blob, langs, (p) =>
          setStatus({ label: lbl, progress: (i + p) / images.length }),
        );
        out.push({ ...r, label: img.label });
      }
      const joined = out.map((r) => (out.length > 1 ? `[${r.label}]\n${r.text}` : r.text)).join("\n\n");
      setResults(out);
      setText(joined);
      if (!joined.trim()) setError(o.noText);
      recordActivity({ tool: "ocr", label: `OCR (${langs.join("+")})`, fileName: target.name });
      if (joined.trim()) trackFileProcessed("ocr");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(/fetch|network|load/i.test(msg) ? o.modelFail : msg ? localizeMessage(msg, t) : o.failed);
    } finally {
      setStatus(null);
    }
  }

  const avgConfidence = results?.length ? results.reduce((n, r) => n + r.confidence, 0) / results.length : 0;
  const conf = confidenceLabel(avgConfidence);
  const confText = { high: o.high, medium: o.medium, low: o.low }[conf.level];
  const hyBeta = langs.includes("hye") ? o.hyNote : null;

  return (
    <div className="space-y-4">
      {allowAi && (
        <GlassCard className="space-y-3 p-5">
          <p className="text-sm font-medium">{o.modeLabel}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={o.modeLabel}>
            {(["ai", "device"] as const).map((m) => {
              const on = (m === "ai") === useAiMode;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  disabled={Boolean(status) || (m === "ai" && aiOff)}
                  onClick={() => setMode(m)}
                  className={cn(
                    "flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition disabled:opacity-50",
                    on ? "bg-accent-soft text-fg ring-2 ring-[var(--ring)]" : "bg-[var(--line)] text-muted hover:text-fg",
                  )}
                >
                  {on && <Icon name="check" className="size-4 text-accent" />}
                  {m === "ai" ? o.modeAi : o.modeDevice}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted">{useAiMode ? o.modeAiNote : o.modeDeviceNote}</p>
        </GlassCard>
      )}

      {!useAiMode && (
      <GlassCard className="space-y-3 p-5">
        <p className="text-sm font-medium">{o.langs}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={o.langsAria}>
          {OCR_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={langs.includes(l.code)}
              onClick={() => toggleLang(l.code)}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition",
                langs.includes(l.code) ? "bg-accent-soft text-fg ring-2 ring-[var(--ring)]" : "bg-[var(--line)] text-muted hover:text-fg",
              )}
            >
              {langs.includes(l.code) && <Icon name="check" className="size-4 text-accent" />}
              {l.nativeLabel}
              {l.quality === "beta" && <Badge tone="warning">beta</Badge>}
            </button>
          ))}
        </div>
        {hyBeta && <p className="text-xs text-muted">{hyBeta}</p>}
      </GlassCard>
      )}

      {!file ? (
        <Dropzone
          accept={["image", "pdf"]}
          capture
          maxBytes={MAX_BYTES}
          hint={useAiMode ? o.hintAi : o.hint}
          onFiles={(f) => {
            if (!f[0]) return;
            pick(f[0]);
            void run(f[0]);
          }}
        />
      ) : (
        <GlassCard className="flex items-center gap-3 p-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
            <img src={preview} alt="" className="size-14 rounded-lg object-cover" />
          ) : (
            <span className="grid size-14 place-items-center rounded-lg bg-accent-soft text-accent">
              <Icon name="pdf" />
            </span>
          )}
          <p className="min-w-0 flex-1 truncate font-medium">{file.name}</p>
          <Button variant="secondary" size="sm" disabled={Boolean(status)} onClick={() => void run(file)}>
            {o.rerun}
          </Button>
          <Button variant="ghost" size="sm" disabled={Boolean(status)} onClick={() => { pick(null); setResults(null); setText(""); setError(null); setNote(null); }}>
            {o.newFile}
          </Button>
        </GlassCard>
      )}

      {file && !status && (
        <Dropzone
          variant="hidden"
          accept={["image", "pdf"]}
          maxBytes={MAX_BYTES}
          onFiles={(f) => {
            if (!f[0]) return;
            pick(f[0]);
            setText("");
            void run(f[0]);
          }}
        />
      )}

      {status && (
        <GlassCard className="p-5" aria-live="polite">
          <Progress value={status.progress} label={status.label} />
          {!useAiMode && <p className="mt-2 text-xs text-subtle">{o.firstRun}</p>}
        </GlassCard>
      )}
      {note && <Notice tone="info">{note}</Notice>}
      {error && <Notice tone="error" title={o.noResult}>{error}</Notice>}

      {results && text.trim() && (
        <GlassCard strong className="animate-fade-up space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            {byAi ? (
              <Badge tone="success">{o.aiBadge}</Badge>
            ) : (
              <>
                <Badge tone={conf.tone === "good" ? "success" : conf.tone === "warn" ? "warning" : "danger"}>{confText}</Badge>
                <span className="text-xs text-subtle">{fmt(o.avg, { n: Math.round(avgConfidence) })}</span>
              </>
            )}
            {results.some((r) => r.rotationDegrees !== 0) && <span className="text-xs text-subtle">{o.orient}</span>}
          </div>
          <p className="text-sm text-muted">{byAi ? o.aiReview : o.review}</p>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-72 text-[15px]" aria-label={o.textAria} lang={langs.includes("hye") ? "hy" : undefined} />
          <div className="flex flex-wrap gap-2">
            <Button icon="copy" variant="secondary" onClick={async () => setCopied(await copyText(text))}>
              {copied ? t.ui.copied : t.ui.copy}
            </Button>
            <Button icon="download" variant="secondary" onClick={() => downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "recognised-text.txt")}>
              {o.download}
            </Button>
            {onText && (
              <Button icon="chevron-right" onClick={() => onText(text)}>
                {o.useText}
              </Button>
            )}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
