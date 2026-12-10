"use client";

/** Upload an existing CV into the form, and tell the AI what to change. */
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button, GlassCard, Notice, Textarea } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { useFileDrop } from "@/components/ui/use-file-drop";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { recordActivity } from "@/lib/core/history";
import { trackFileProcessed } from "@/lib/gtag";
import { applyCvChanges, cvForAi, parseCvAnswer } from "@/lib/cv/ai-changes";
import { emptyCv, type CvData, type CvLocale } from "@/lib/cv/model";
import { parseCvText } from "@/lib/cv/parse-text";
import { CV_FILE_TYPES, MAX_CV_BYTES, readCvFile } from "@/lib/cv/read-file";
import { useAi } from "../ai/use-ai";
import { Ic } from "@/components/tools/shared/editors/doc-icons";

type Ai = ReturnType<typeof useAi>;

/** One AI request, returning the answer directly instead of through hook state. */
export async function askAi(body: Record<string, unknown>): Promise<{ text: string } | { error: string }> {
  try {
    const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = (await res.json().catch(() => ({}))) as { text?: string; message?: string };
    if (!res.ok || !json.text) return { error: json.message ?? "AI is temporarily unavailable." };
    // An import only fills in the form; the result comes when the CV is downloaded.
    if (body.mode !== "import") trackFileProcessed("ai-cv");
    return { text: json.text };
  } catch {
    return { error: "Couldn't reach the server. Check your connection." };
  }
}

const localeOf = (text: string): CvLocale => {
  const count = (re: RegExp) => text.match(re)?.length ?? 0;
  const [hy, ru, en] = [count(/\p{Script=Armenian}/gu), count(/\p{Script=Cyrillic}/gu), count(/[a-z]/gi)];
  return hy > en && hy > ru ? "hy" : ru > en ? "ru" : "en";
};

export function CvImport({ cv, ai, onImport }: { cv: CvData; ai: Ai; onImport: (next: CvData) => void }) {
  const t = useT();
  const tx = useTx();
  const input = useRef<HTMLInputElement>(null);
  const useSmart = useRef(true);
  const [busy, setBusy] = useState("");
  const [smartRun, setSmartRun] = useState(true);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const aiReady = Boolean(ai.status?.configured && ai.status.remaining > 0);

  async function read(file: File, smart: boolean) {
    if (file.size > MAX_CV_BYTES) return setMessage({ tone: "error", text: tx("That file is larger than 15 MB.") });
    setMessage(null);
    setSmartRun(smart);
    setBusy(tx("Reading your file…"));
    try {
      const text = (await readCvFile(file, cv.locale, (p) => setBusy(tx("Recognising text… {n}%", { n: Math.round(p * 100) })))).trim();
      if (text.length < 30) return setMessage({ tone: "error", text: tx("No readable text was found in that file.") });
      let changes: Record<string, unknown> | null = null;
      let why = "";
      if (smart && aiReady) {
        setBusy(tx("The AI is understanding your CV… this can take up to a minute."));
        const answer = await askAi({ feature: "cv", mode: "import", content: text.slice(0, Math.min(30_000, (ai.status?.maxInputChars ?? 6_000) * 4)) });
        if ("text" in answer) changes = parseCvAnswer(answer.text)?.changes ?? null;
        else why = tx(answer.error);
        void ai.refresh();
      }
      const usedAi = Boolean(changes);
      // A fresh CV that keeps the chosen look and photo.
      const base = { ...emptyCv(localeOf(text)), template: cv.template, accent: cv.accent, font: cv.font, photo: cv.photo };
      const next = applyCvChanges(base, changes ?? parseCvText(text)).cv;
      if (!next.experience.length) next.experience = emptyCv().experience;
      if (!next.education.length) next.education = emptyCv().education;
      onImport(next);
      recordActivity({ tool: "cv", label: "CV imported" });
      setMessage({
        tone: "info",
        text: usedAi
          ? tx("Done. Your details are filled in below. Please check them.")
          : `${why ? `${why} ` : ""}${tx("Filled in on your device. Please check the fields, as some may need moving.")}`,
      });
    } catch (err) {
      setMessage({ tone: "error", text: (err as Error).message === "unsupported" ? tx("Use a PDF, Word (.docx), text file or a picture.") : tx("Couldn't read that file.") });
    } finally {
      setBusy("");
    }
  }

  const card = useRef<HTMLDivElement>(null);
  const over = useFileDrop(card, (files, inside) => {
    const file = files[0];
    if (!file || busy) return;
    const filled = cv.name.trim() || cv.summary.trim() || cv.skills.trim() || cv.experience.some((e) => e.role.trim());
    if (filled && !window.confirm(tx("Replace your CV with the details from this file?"))) return;
    // Only a file put on this card goes to the AI; one pasted or dropped elsewhere is read on the device.
    void read(file, inside && aiReady);
  });

  const pick = (smart: boolean) => {
    useSmart.current = smart;
    input.current?.click();
  };

  return (
    <div ref={card} className="no-print">
    <GlassCard className={`space-y-3 p-4 ${over ? "ring-2 ring-[var(--accent)]" : ""}`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent"><Icon name="upload" className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{tx("Already have a CV? Upload it")}</p>
          <p className="text-sm text-muted">{tx("PDF, Word, text or a photo. Your details are filled into the fields for you to edit.")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ai.status?.configured && (
            <Button icon="sparkles" loading={Boolean(busy) && smartRun} disabled={Boolean(busy) || !aiReady} onClick={() => pick(true)}>{tx("Upload and read with AI")}</Button>
          )}
          <Button variant="secondary" icon="lock" disabled={Boolean(busy)} onClick={() => pick(false)}>{tx("Read on this device only")}</Button>
        </div>
        <input ref={input} type="file" accept={CV_FILE_TYPES} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void read(file, useSmart.current);
        }} />
      </div>
      <p className="text-xs text-subtle">
        {tx("“Read with AI” sends the text of your CV to a free AI provider, which may store it. “This device only” sends nothing.")}
        {ai.status?.configured && ` ${fmt(t.cv.aiLeft, { n: ai.status.remaining })}.`}
      </p>
      {busy && <p role="status" className="text-sm font-medium text-accent">{busy}</p>}
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
    </GlassCard>
    </div>
  );
}

interface Turn {
  ask: string;
  reply: string;
  before?: CvData;
}

export function CvAssistant({ cv, ai, onApply }: { cv: CvData; ai: Ai; onApply: (next: CvData) => void }) {
  const t = useT();
  const tx = useTx();
  const [text, setText] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!ai.status?.configured) return null;
  const ideas = [tx("Make my profile summary shorter and stronger"), tx("Rewrite my achievements with action verbs"), tx("Fix spelling and grammar"), tx("Translate my CV into English"), tx("Use a modern blue design")];

  async function send(instruction: string) {
    if (instruction.trim().length < 2 || busy) return;
    setBusy(true);
    setError("");
    const answer = await askAi({ feature: "cv", mode: "edit", content: cvForAi(cv), instruction: instruction.trim() });
    setBusy(false);
    void ai.refresh();
    if ("error" in answer) return setError(tx(answer.error));
    const parsed = parseCvAnswer(answer.text);
    if (!parsed) return setError(tx("The AI answer couldn't be used. Nothing was changed; try saying it differently."));
    const result = applyCvChanges(cv, parsed.changes);
    if (result.changed.length) onApply(result.cv);
    setTurns((all) => [...all, { ask: instruction.trim(), reply: parsed.note || (result.changed.length ? tx("Done.") : tx("Nothing was changed.")), before: result.changed.length ? cv : undefined }].slice(-6));
    setText("");
  }

  const last = turns.at(-1);
  return (
    <GlassCard className="no-print space-y-3 p-4">
      <p className="flex items-center gap-2 font-semibold"><Icon name="sparkles" className="size-4 text-accent" /> {tx("AI assistant")}</p>
      {turns.length > 0 && (
        <ul className="max-h-48 space-y-2 overflow-y-auto text-sm" aria-live="polite">
          {turns.map((turn, i) => (
            <li key={i} className="space-y-1">
              <p className="ml-8 rounded-2xl bg-accent-soft px-3 py-2">{turn.ask}</p>
              <p className="mr-8 rounded-2xl bg-[var(--line)] px-3 py-2">{turn.reply}</p>
            </li>
          ))}
        </ul>
      )}
      {last?.before && (
        <Button size="sm" variant="ghost" onClick={() => { onApply(last.before!); setTurns((all) => [...all.slice(0, -1), { ask: last.ask, reply: tx("Undone.") }]); }}><Ic n="undo" size={15} /> {tx("Undo last change")}</Button>
      )}
      <Textarea
        value={text}
        aria-label={tx("Tell the AI what to change")}
        placeholder={tx("Tell me what to change, e.g. “add that I know Photoshop”")}
        className="min-h-16"
        maxLength={1000}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void send(text);
          }
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" icon="sparkles" loading={busy} disabled={text.trim().length < 2 || ai.status.remaining <= 0} onClick={() => void send(text)}>{tx("Apply")}</Button>
        <span className="text-xs text-subtle">{fmt(t.cv.aiLeft, { n: ai.status.remaining })}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ideas.map((idea) => (
          <button key={idea} type="button" onClick={() => setText(idea)} className="rounded-full border border-dashed border-line px-2.5 py-1 text-xs text-muted hover:bg-accent-soft hover:text-fg">{idea}</button>
        ))}
      </div>
      <p className="text-xs text-subtle">{tx("Pressing Apply sends your CV text to a free AI provider, which may store it.")}</p>
      {error && <Notice tone="error">{error}</Notice>}
    </GlassCard>
  );
}
