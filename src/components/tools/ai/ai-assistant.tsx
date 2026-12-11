"use client";

import { fmt } from "@/i18n/dictionaries";
import { LocalLink as Link, useLocale, useT } from "@/i18n/provider";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { RobotIcon } from "@/components/helper/robot-icon";
import { Icon } from "@/components/ui/icon";
import { splitLocale } from "@/i18n/config";
import { designStrings } from "@/i18n/design-pages";
import { localizeTool } from "@/i18n/tool-copy";
import { cn } from "@/lib/core/cn";
import { getTool } from "@/lib/seo/tools";
import { Dropzone } from "@/components/ui/dropzone";
import { Badge, Button, Input, Notice, Select, Textarea } from "@/components/ui/primitives";
import { copyText } from "@/lib/core/download";
import { recordActivity } from "@/lib/core/history";
import { MB } from "@/lib/core/files";
import { ASSISTANT_TASKS, OUTPUT_LANGUAGES, type AssistantTask, type OutputLanguage } from "@/lib/ai/prompts";
import { useAi } from "./use-ai";

const MODES = [
  { id: "ai-assistant", color: "#a855f7" },
  { id: "document-summarizer", color: "#6366f1" },
  { id: "exam-ai", color: "#14b8a6" },
];

type Sent = { task: AssistantTask; text: string; question?: string; file?: string };

/** The AI workspace: the AI tools on the side, and a chat-like panel with the answer above the input. */
export function AiAssistant({ defaultTask = "summarize" }: { defaultTask?: AssistantTask }) {
  const t = useT();
  const a = t.app.ai;
  const locale = useLocale();
  const d = designStrings(locale).ai;
  const path = splitLocale(usePathname() ?? "/").rest;
  const ids = { text: useId(), task: useId(), lang: useId(), q: useId() };
  const ai = useAi();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | undefined>();
  const [task, setTask] = useState<AssistantTask>(defaultTask);
  const [language, setLanguage] = useState<OutputLanguage>("auto");
  const [question, setQuestion] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [loadNote, setLoadNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const max = ai.status?.maxInputChars ?? 6000;
  const over = text.length > max;
  const outOfQuota = ai.status ? ai.status.remaining <= 0 : false;
  const running = ai.state.status === "running";
  const blocked = running || outOfQuota || ai.status?.configured === false;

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
    setFileName(file.name);
  }

  function run(next: Sent, lang: OutputLanguage) {
    setCopied(false);
    setSent(next);
    void ai.call({ feature: "assistant", task: next.task, text: next.text, language: lang, question: next.question });
    recordActivity({ tool: "ai", label: a.tasks[next.task] });
  }

  function newChat() {
    ai.reset();
    setSent(null);
    setText("");
    setFileName(undefined);
    setQuestion("");
    setLoadNote(null);
  }

  const answer = ai.state.status === "done" ? ai.state.text : null;
  const chip = "rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted transition hover:bg-accent-soft hover:text-fg disabled:opacity-50";

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <aside className="glass flex flex-col gap-1 rounded-[var(--radius)] p-3">
        <p className="px-2 pt-1 pb-2 text-xs font-medium text-subtle">{d.tools}</p>
        <nav aria-label={d.tools} className="grid gap-1 sm:grid-cols-3 lg:grid-cols-1">
          {MODES.map((m) => {
            const entry = getTool(m.id);
            if (!entry) return null;
            const tool = localizeTool(entry, locale);
            const active = path === tool.href;
            return (
              <Link key={m.id} href={tool.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-accent-soft", active && "bg-accent-soft")}>
                <span className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white" style={{ background: m.color }}>
                  <Icon name={tool.icon} className="size-4" />
                </span>
                <span className="min-w-0 text-sm font-semibold">{tool.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-xl bg-[var(--line)] p-3 empty:hidden">
          <AiAvailability ai={ai} />
        </div>
      </aside>

      <div className="glass-strong flex min-h-[34rem] min-w-0 flex-col rounded-[var(--radius)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <p className="font-semibold">{a.tasks[task]}</p>
          <Button size="sm" variant="ghost" icon="plus" onClick={newChat}>{d.newChat}</Button>
        </div>

        <div aria-live="polite" className="flex flex-1 flex-col gap-5 p-5">
          {!sent && (
            <div className="m-auto flex max-w-sm flex-col items-center gap-3 text-center">
              <RobotIcon happy className="size-16" />
              <p className="text-sm text-muted">{d.empty}</p>
            </div>
          )}
          {sent && (
            <div className="ml-auto flex max-w-[85%] flex-col items-end gap-2">
              {sent.file && <span className="rounded-xl bg-[var(--line)] px-3 py-2 text-xs font-medium break-all">{sent.file}</span>}
              <div className="rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-fg">
                <p className="font-semibold">{sent.question ?? a.tasks[sent.task]}</p>
                <p className="mt-1 line-clamp-4 break-words whitespace-pre-wrap opacity-75">{sent.text}</p>
              </div>
            </div>
          )}
          {sent && (
            <div className="flex max-w-[92%] gap-3">
              <RobotIcon happy={ai.state.status === "done"} className="size-9 shrink-0" />
              <div className="min-w-0 space-y-3">
                {running && <p className="animate-pulse text-sm text-muted">{t.ui.working}</p>}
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
                {answer && (
                  <>
                    <div className="animate-fade-up text-[15px] leading-relaxed break-words whitespace-pre-wrap">{answer}</div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={chip} onClick={async () => setCopied(await copyText(answer))}>{copied ? t.ui.copied : t.ui.copy}</button>
                      <button type="button" className={chip} disabled={blocked} onClick={() => run({ task: "summarize", text: answer.slice(0, max) }, language)}>{d.shorter}</button>
                      <button type="button" className={chip} disabled={blocked} onClick={() => run({ task: "translate", text: answer.slice(0, max) }, "Armenian")}>{d.toArmenian}</button>
                    </div>
                    <p className="text-xs text-subtle">{a.mistakes}</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-line p-4">
          <label htmlFor={ids.text} className="sr-only">{a.yourText}</label>
          <Textarea id={ids.text} value={text} onChange={(e) => { setText(e.target.value); setFileName(undefined); }} placeholder={a.placeholder} className="min-h-28" aria-invalid={over} />
          {task === "ask" && <Input id={ids.q} aria-label={a.question} value={question} maxLength={500} onChange={(e) => setQuestion(e.target.value)} placeholder={a.qPlaceholder} />}
          <Dropzone variant="compact" accept={["text", "pdf"]} maxBytes={10 * MB} onFiles={(f) => f[0] && void loadFile(f[0])} title={d.attach} />
          {loadNote && <Notice tone="warning">{loadNote}</Notice>}
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-40 flex-1 sm:flex-none">
              <Select id={ids.task} label={a.task} value={task} onChange={(e) => setTask(e.target.value as AssistantTask)}>
                {ASSISTANT_TASKS.map((tk) => (
                  <option key={tk} value={tk}>
                    {a.tasks[tk]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="min-w-40 flex-1 sm:flex-none">
              <Select id={ids.lang} label={task === "translate" ? a.translateInto : a.outLang} value={language} onChange={(e) => setLanguage(e.target.value as OutputLanguage)}>
                {OUTPUT_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l === "auto" ? (task === "translate" ? a.enDefault : a.sameAsText) : l === "Armenian" ? "Հայերեն · Armenian" : l === "Russian" ? "Русский · Russian" : "English"}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              className="w-full sm:ml-auto sm:w-auto"
              icon="arrow-up"
              loading={running}
              disabled={!text.trim() || over || blocked || (task === "ask" && !question.trim())}
              onClick={() => run({ task, text, question: task === "ask" ? question : undefined, file: fileName }, language)}
            >
              {d.send}
            </Button>
          </div>
          <p className="flex flex-wrap justify-between gap-2 text-xs text-subtle">
            <span>{a.sentNote}</span>
            <span className={over ? "text-danger" : undefined}>{fmt(a.chars, { n: text.length.toLocaleString(), m: max.toLocaleString() })}</span>
          </p>
        </div>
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
