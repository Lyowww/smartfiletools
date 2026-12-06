"use client";

import { useEffect, useRef, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Button, GlassCard, Notice, Progress, Textarea } from "@/components/ui/primitives";
import { recordActivity } from "@/lib/core/history";
import { OCR_LANGUAGES, type OcrLanguageCode } from "@/lib/ocr/languages";
import { TesseractOcrEngine } from "@/lib/ocr/tesseract";
import { useT } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";
import { MAX_BYTES } from "../pdf/use-pdf-file";
import { useAi } from "../ai/use-ai";

/** Turn model output into clean plain text: no tags, markdown marks or LaTeX symbols. */
export function cleanAnswer(raw: string): string {
  return raw
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/\\(approx|times|cdot|div|leq|geq|neq)\b/g, (_m, w: string) => ({ approx: "≈", times: "×", cdot: "·", div: "÷", leq: "≤", geq: "≥", neq: "≠" })[w] ?? "")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(^|\s)[*_]([^*_\n]+)[*_](?=\s|[.,;:!?]|$)/g, "$1$2")
    .replace(/`+/g, "")
    .replace(/^\s*[-*•]\s+/gm, "• ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Split "Answer: …" off the explanation so it can be highlighted. */
function splitAnswer(text: string): { answer: string | null; rest: string } {
  const m = /^\s*(?:Answer|Պատասխան|Ответ)\s*:\s*(.+)$/im.exec(text);
  if (!m) return { answer: null, rest: text };
  return { answer: m[1]!.trim(), rest: (text.slice(0, m.index) + text.slice(m.index + m[0].length)).trim() };
}

/**
 * One screen: type/paste a question OR add a photo (its text is read into the box), then press "Get answer".
 */
export function ExamTool() {
  const t = useT();
  const e = t.exam;
  const ai = useAi();
  const [text, setText] = useState("");
  const [langs, setLangs] = useState<OcrLanguageCode[]>(["eng"]);
  const [progress, setProgress] = useState<{ label: string; value: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const engine = useRef<TesseractOcrEngine | null>(null);
  useEffect(() => () => void engine.current?.terminate(), []);

  const canAnswer = ai.status?.examAi && ai.status.configured;
  const busy = Boolean(progress) || ai.state.status === "running";

  async function readPhotos(files: File[]) {
    setError(null);
    engine.current ??= new TesseractOcrEngine();
    const parts: string[] = [];
    try {
      for (const [i, f] of files.entries()) {
        const r = await engine.current.recognize(f, langs, (p) => setProgress({ label: e.reading, value: (i + p) / files.length }));
        parts.push(r.text.trim());
      }
      const read = parts.filter(Boolean).join("\n\n");
      if (!read) setError(e.errNoText);
      else setText((c) => (c.trim() ? `${c.trim()}\n\n${read}` : read));
    } catch {
      setError(e.errRead);
    } finally {
      setProgress(null);
    }
  }

  async function answer() {
    setError(null);
    if (text.trim().length < 3) return setError(e.errEmpty);
    await ai.call({ feature: "exam_explain", question: text.trim().slice(0, 4000), choices: [], language: "auto" });
    recordActivity({ tool: "exam", label: "Asked a question" });
  }

  return (
    <div className="space-y-4">
      <GlassCard className="space-y-4 p-5">
        <div>
          <h2 className="font-semibold">{e.step1}</h2>
          <p className="text-sm text-muted">{e.step1Hint}</p>
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-40"
          aria-label={e.step1}
          placeholder={e.placeholder}
        />
        <Dropzone accept={["image"]} capture maxBytes={MAX_BYTES} maxFiles={3} title={e.photoTitle} hint={e.photoHint} onFiles={(f) => void readPhotos(f)} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">{e.photoLang}</span>
          {OCR_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={langs.includes(l.code)}
              onClick={() => setLangs((c) => (c.includes(l.code) ? (c.length > 1 ? c.filter((x) => x !== l.code) : c) : [...c, l.code]))}
              className={cn("min-h-9 rounded-full px-4 text-sm", langs.includes(l.code) ? "bg-accent-soft ring-2 ring-[var(--ring)]" : "bg-[var(--line)] text-muted")}
            >
              {l.nativeLabel}
            </button>
          ))}
        </div>
      </GlassCard>

      {progress && (
        <GlassCard className="p-5">
          <Progress value={progress.value} label={progress.label} />
        </GlassCard>
      )}
      {error && <Notice tone="warning">{error}</Notice>}

      <div className="flex flex-wrap items-center gap-3">
        <Button icon="sparkles" size="lg" loading={ai.state.status === "running"} disabled={busy || !canAnswer || text.trim().length < 3} onClick={() => void answer()}>
          {e.getAnswer}
        </Button>
        {text && (
          <Button variant="ghost" disabled={busy} onClick={() => { setText(""); ai.reset(); setError(null); }}>
            {t.ui.clear}
          </Button>
        )}
      </div>

      {ai.status && !canAnswer && (
        <Notice tone={ai.status.configured ? "warning" : "info"} title={ai.status.configured ? e.limit : e.notConfigured}>
          {ai.status.configured ? null : e.notConfiguredBody}
        </Notice>
      )}

      {ai.state.status === "done" && <AnswerCard text={ai.state.text} label={e.answer} />}
      {ai.state.status === "error" && <Notice tone="error">{ai.state.message}</Notice>}

      <p className="text-xs text-muted">{e.note}</p>
    </div>
  );
}

function AnswerCard({ text, label: answerLabel }: { text: string; label: string }) {
  const clean = cleanAnswer(text);
  const { answer, rest } = splitAnswer(clean);
  return (
    <GlassCard strong className="animate-fade-up space-y-4 p-5">
      {answer && (
        <div className="rounded-2xl bg-accent-soft p-4">
          <p className="text-xs font-semibold tracking-wide text-accent uppercase">{answerLabel}</p>
          <p className="mt-1 text-lg font-semibold">{answer}</p>
        </div>
      )}
      <div className="text-[15px] leading-relaxed whitespace-pre-wrap text-fg">{rest}</div>
    </GlassCard>
  );
}
