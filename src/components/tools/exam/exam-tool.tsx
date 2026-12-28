"use client";

import { useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { Badge, Button, GlassCard, Notice, Textarea } from "@/components/ui/primitives";
import { recordActivity } from "@/lib/core/history";
import { MAX_AI_IMAGES } from "@/lib/ai/image-limits";
import { fileToAiImages } from "@/lib/ai/images";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { MAX_BYTES } from "../pdf/use-pdf-file";
import { useAi } from "../ai/use-ai";
import { parseSolution } from "@/lib/exam/solution";

/**
 * One screen: add photos of a test (or type the question), then press "Get answer". The pictures go to the AI
 * as they are, so formulas and diagrams are never lost in a text copy.
 */
export function ExamTool() {
  const t = useT();
  const e = t.exam;
  const ai = useAi();
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAnswer = ai.status?.examAi && ai.status.configured;
  const solving = ai.state.status === "running";
  const busy = preparing || solving;
  const ready = images.length > 0 || text.trim().length >= 3;

  async function addFiles(files: File[]) {
    setError(null);
    setPreparing(true);
    ai.reset();
    try {
      const added: string[] = [];
      let left = MAX_AI_IMAGES - images.length;
      let cut = false;
      for (const file of files) {
        if (left <= 0) {
          cut = true;
          break;
        }
        const r = await fileToAiImages(file, left);
        added.push(...r.images);
        left -= r.images.length;
        if (r.total > r.images.length) cut = true;
      }
      setImages((cur) => [...cur, ...added].slice(0, MAX_AI_IMAGES));
      if (cut) setError(fmt(e.pagesMore, { n: MAX_AI_IMAGES }));
    } catch {
      setError(e.errRead);
    } finally {
      setPreparing(false);
    }
  }

  async function answer() {
    setError(null);
    if (!ready) return setError(e.errEmpty);
    await ai.call({ feature: "exam_explain", question: text.trim().slice(0, 4000), images, language: "auto" });
    recordActivity({ tool: "exam", label: "Asked a question" });
  }

  return (
    <div className="space-y-4">
      <GlassCard className="space-y-4 p-5">
        <div>
          <h2 className="font-semibold">{e.step1}</h2>
          <p className="text-sm text-muted">{e.step1Hint}</p>
        </div>
        {images.length > 0 && (
          <ul className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <li key={`${i}-${src.length}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                <img src={src} alt={`${i + 1}`} className="h-28 w-24 rounded-xl border border-[var(--line)] bg-white object-cover" />
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`${e.remove} ${i + 1}`}
                  onClick={() => {
                    setImages((cur) => cur.filter((_, x) => x !== i));
                    ai.reset();
                  }}
                  className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-[var(--fg)] text-[var(--bg)] disabled:opacity-50"
                >
                  <Icon name="x" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {images.length < MAX_AI_IMAGES && (
          <Dropzone accept={["image", "pdf"]} multiple capture maxBytes={MAX_BYTES} maxFiles={MAX_AI_IMAGES} variant={images.length ? "compact" : "full"} title={e.photoTitle} hint={e.photoHint} onFiles={(f) => void addFiles(f)} />
        )}
        <Textarea value={text} onChange={(ev) => setText(ev.target.value)} className="min-h-28" aria-label={e.step1} placeholder={images.length ? e.notePlaceholder : e.placeholder} />
      </GlassCard>

      {error && <Notice tone="warning">{error}</Notice>}

      <div className="flex flex-wrap items-center gap-3">
        <Button icon="sparkles" size="lg" loading={solving} disabled={busy || !canAnswer || !ready} onClick={() => void answer()}>
          {e.getAnswer}
        </Button>
        {(text || images.length > 0) && (
          <Button variant="ghost" disabled={busy} onClick={() => { setText(""); setImages([]); ai.reset(); setError(null); }}>
            {t.ui.clear}
          </Button>
        )}
      </div>

      {(preparing || solving) && (
        <p className="animate-pulse text-sm text-muted" aria-live="polite">{preparing ? e.reading : e.solving}</p>
      )}

      {ai.status && !canAnswer && (
        <Notice tone={ai.status.configured ? "warning" : "info"} title={ai.status.configured ? e.limit : e.notConfigured}>
          {ai.status.configured ? null : e.notConfiguredBody}
        </Notice>
      )}

      {ai.state.status === "done" && <Solution text={ai.state.text} />}
      {ai.state.status === "error" && <Notice tone="error">{ai.state.message}</Notice>}

      <p className="text-xs text-muted">{e.note}</p>
    </div>
  );
}

function Solution({ text }: { text: string }) {
  const t = useT();
  const e = t.exam;
  const { type, blocks } = parseSolution(text);
  return (
    <div className="animate-fade-up space-y-3">
      {type && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">{e.testType}</span>
          <Badge tone="success">{type}</Badge>
        </p>
      )}
      {blocks.map((b, i) => (
        <GlassCard key={i} strong className="space-y-3 p-5">
          {b.title && <p className="font-semibold">{b.title}</p>}
          {b.answer && (
            <div className="rounded-2xl bg-accent-soft p-4">
              <p className="text-xs font-semibold tracking-wide text-accent uppercase">{e.answer}</p>
              <p className="mt-1 text-lg font-semibold whitespace-pre-wrap">{b.answer}</p>
            </div>
          )}
          {b.rest && <div className="text-[15px] leading-relaxed whitespace-pre-wrap text-fg">{b.rest}</div>}
        </GlassCard>
      ))}
    </div>
  );
}
