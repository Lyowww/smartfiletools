"use client";

import { fmt } from "@/i18n/dictionaries";
import { LocalLink as Link, useT } from "@/i18n/provider";
import { useId, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Badge, Button, Field, GlassCard, Input, Notice, Select, Textarea } from "@/components/ui/primitives";
import { copyText } from "@/lib/core/download";
import { recordActivity } from "@/lib/core/history";
import { MB } from "@/lib/core/files";
import { ASSISTANT_TASKS, OUTPUT_LANGUAGES, type AssistantTask, type OutputLanguage } from "@/lib/ai/prompts";
import { useAi } from "./use-ai";

export function AiAssistant({ defaultTask = "summarize" }: { defaultTask?: AssistantTask }) {
  const t = useT();
  const a = t.app.ai;
  const ids = { text: useId(), task: useId(), lang: useId(), q: useId() };
  const ai = useAi();
  const [text, setText] = useState("");
  const [task, setTask] = useState<AssistantTask>(defaultTask);
  const [language, setLanguage] = useState<OutputLanguage>("auto");
  const [question, setQuestion] = useState("");
  const [loadNote, setLoadNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const max = ai.status?.maxInputChars ?? 6000;
  const over = text.length > max;
  const outOfQuota = ai.status ? ai.status.remaining <= 0 : false;

  async function loadFile(file: File) {
    setLoadNote(null);
    if (file.name.toLowerCase().endsWith(".pdf")) {
      const { extractPdfText } = await import("@/lib/pdf/render");
      const r = await extractPdfText(new Uint8Array(await file.arrayBuffer()));
      if (r.likelyScanned) {
        setLoadNote(a.scannedNote);
        return;
      }
      setText(r.pages.join("\n\n"));
    } else {
      setText(await file.text());
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <GlassCard className="space-y-4 p-5 lg:col-span-3">
        <AiAvailability ai={ai} />
        <Field label={a.yourText} htmlFor={ids.text} hint={fmt(a.chars, { n: text.length.toLocaleString(), m: max.toLocaleString() })}>
          <Textarea id={ids.text} value={text} onChange={(e) => setText(e.target.value)} placeholder={a.placeholder} className="min-h-64" aria-invalid={over} />
        </Field>
        <Dropzone accept={["text", "pdf"]} maxBytes={10 * MB} onFiles={(f) => f[0] && void loadFile(f[0])} title={a.loadTitle} hint={a.loadHint} />
        {loadNote && <Notice tone="warning">{loadNote}</Notice>}
      </GlassCard>

      <div className="space-y-4 lg:col-span-2">
        <GlassCard className="space-y-4 p-5">
          <Field label={a.task} htmlFor={ids.task}>
            <Select id={ids.task} value={task} onChange={(e) => setTask(e.target.value as AssistantTask)}>
              {ASSISTANT_TASKS.map((tk) => (
                <option key={tk} value={tk}>
                  {a.tasks[tk]}
                </option>
              ))}
            </Select>
          </Field>
          {task === "ask" && (
            <Field label={a.question} htmlFor={ids.q}>
              <Input id={ids.q} value={question} maxLength={500} onChange={(e) => setQuestion(e.target.value)} placeholder={a.qPlaceholder} />
            </Field>
          )}
          <Field label={task === "translate" ? a.translateInto : a.outLang} htmlFor={ids.lang}>
            <Select id={ids.lang} value={language} onChange={(e) => setLanguage(e.target.value as OutputLanguage)}>
              {OUTPUT_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l === "auto" ? (task === "translate" ? a.enDefault : a.sameAsText) : l === "Armenian" ? "Հայերեն · Armenian" : l === "Russian" ? "Русский · Russian" : "English"}
                </option>
              ))}
            </Select>
          </Field>
          <Button
            className="w-full"
            loading={ai.state.status === "running"}
            disabled={!text.trim() || over || outOfQuota || ai.status?.configured === false || (task === "ask" && !question.trim())}
            onClick={() => {
              setCopied(false);
              void ai.call({ feature: "assistant", task, text, language, question: task === "ask" ? question : undefined });
              recordActivity({ tool: "ai", label: a.tasks[task] });
            }}
          >
            {fmt(a.run, { task: a.tasks[task] })}
          </Button>
          <p className="text-xs text-subtle">{a.sentNote}</p>
        </GlassCard>

        {ai.state.status === "error" && (
          <Notice tone="error" title={a.failTitle}>
            {ai.state.message}
            {ai.state.code === "daily_limit" && !ai.status?.signedIn && (
              <>
                {" "}
                <Link href="/login" className="text-accent underline">
                  {a.signIn}
                </Link>{" "}
                {a.forHigher}
              </>
            )}
          </Notice>
        )}
        {ai.state.status === "done" && (
          <GlassCard strong className="animate-fade-up space-y-3 p-5">
            <div className="whitespace-pre-wrap text-[15px] leading-relaxed">{ai.state.text}</div>
            <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
              <span className="truncate text-xs text-subtle">{a.mistakes}</span>
              <Button size="sm" variant="secondary" icon="copy" onClick={async () => ai.state.status === "done" && setCopied(await copyText(ai.state.text))}>
                {copied ? t.ui.copied : t.ui.copy}
              </Button>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}

export function AiAvailability({ ai }: { ai: ReturnType<typeof useAi> }) {
  const t = useT();
  if (!ai.status) return null;
  if (!ai.status.configured) {
    return <Notice tone="warning" title={t.app.ai.notAvail}>{t.app.ai.notAvailBody}</Notice>;
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Badge tone={ai.status.remaining > 0 ? "success" : "warning"}>{ai.status.plan}</Badge>
      <span className="text-muted">
        {fmt(t.app.ai.left, { n: ai.status.remaining, m: ai.status.limit })}
      </span>
    </div>
  );
}
