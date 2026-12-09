"use client";

/** "Add the job description": the AI suggests changes that fit the CV to the advert; each can be applied and undone. */
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button, GlassCard, Notice, Textarea } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { matchJob } from "@/lib/cv/ats";
import type { CvData } from "@/lib/cv/model";
import { applySuggestion, buildSuggestions, cvForTailor, isApplied, parseTailorAnswer, revertSuggestion, type TailorSuggestion } from "@/lib/cv/tailor";
import { useAi } from "../ai/use-ai";
import { askAi } from "./cv-assistant";

type Ai = ReturnType<typeof useAi>;

export function CvTailor({ cv, ai, advert, setAdvert, onApply }: { cv: CvData; ai: Ai; advert: string; setAdvert: (v: string) => void; onApply: (next: CvData) => void }) {
  const t = useT();
  const tx = useTx();
  const [items, setItems] = useState<TailorSuggestion[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = Boolean(cv.summary.trim() || cv.skills.trim() || cv.experience.some((e) => e.role.trim() || e.bullets.trim()));
  const jobReady = advert.trim().length >= 40;
  const match = jobReady ? matchJob(cv, advert) : null;
  const canAsk = Boolean(ai.status?.configured && ai.status.remaining > 0);

  async function suggest() {
    if (busy || !ready || !jobReady) return;
    setBusy(true);
    setError("");
    const answer = await askAi({ feature: "cv", mode: "tailor", content: cvForTailor(cv), job: advert.trim().slice(0, 4000) });
    setBusy(false);
    void ai.refresh();
    if ("error" in answer) return setError(tx(answer.error));
    const raw = parseTailorAnswer(answer.text);
    if (!raw) return setError(tx("The AI answer couldn't be used. Please try again."));
    setItems(buildSuggestions(cv, raw));
  }

  return (
    <GlassCard className="no-print space-y-3 p-4" id="cv-tailor">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent"><Icon name="sparkles" className="size-5" /></span>
        <div className="min-w-0">
          <h3 className="font-semibold">{tx("Add the job description")}</h3>
          <p className="text-sm text-muted">{tx("Paste the job advert and the AI will suggest changes that make your CV fit it. Nothing changes until you press Apply.")}</p>
        </div>
      </div>
      <Textarea value={advert} onChange={(e) => setAdvert(e.target.value)} aria-label={tx("Job description")} placeholder={tx("Paste the job description here.")} className="max-h-60 min-h-24" maxLength={12000} />
      {match && <p className="text-xs text-muted">{tx("Job keywords in your CV: {n}%", { n: match.score })}</p>}
      {!ready && <p className="text-sm text-subtle">{tx("Fill in your CV first, then add the job description.")}</p>}
      {ai.status?.configured === false && <p className="text-sm text-subtle">{tx("AI suggestions are not available right now.")}</p>}
      {ai.status?.configured && (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" icon="sparkles" loading={busy} disabled={!ready || !jobReady || !canAsk} onClick={() => void suggest()}>
            {items ? tx("Suggest again") : tx("Suggest changes")}
          </Button>
          <span className="text-xs text-subtle">{fmt(t.cv.aiLeft, { n: ai.status.remaining })}</span>
        </div>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {items && items.length === 0 && <Notice tone="info">{tx("The AI found nothing to change for this advert.")}</Notice>}
      {items && items.length > 0 && <SuggestionList cv={cv} items={items} onApply={onApply} />}
      <p className="text-xs text-subtle">{tx("Suggest changes sends your CV text and the job description to a free AI provider, which may store it.")}</p>
    </GlassCard>
  );
}

/** Suggested changes with Apply and Undo for each, and for all of them. Shared by the job and ATS panels. */
export function SuggestionList({ cv, items, onApply }: { cv: CvData; items: TailorSuggestion[]; onApply: (next: CvData) => void }) {
  const tx = useTx();
  const pending = items.filter((s) => !isApplied(cv, s));
  const applied = items.filter((s) => isApplied(cv, s));
  const label = (s: TailorSuggestion) =>
    s.kind === "summary" ? tx("Profile summary")
    : s.kind === "title" ? tx("Job title")
    : s.kind === "skills" ? tx("Skills to add")
    : s.kind === "layout" ? tx("Use a one-column design that screening programs read well")
    : s.kind === "photo" ? tx("Remove the photo")
    : tx("Achievement at {job}", { job: cv.experience[s.exp ?? 0]?.company.trim() || cv.experience[s.exp ?? 0]?.role.trim() || "…" });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">{tx("Suggested changes")} <span className="font-normal text-subtle">({tx("{n} of {total} applied", { n: applied.length, total: items.length })})</span></p>
        <div className="flex gap-2">
          {pending.length > 0 && <Button size="sm" icon="check" onClick={() => onApply(pending.reduce((next, s) => applySuggestion(next, s), cv))}>{tx("Apply all")}</Button>}
          {applied.length > 0 && <Button size="sm" variant="ghost" onClick={() => onApply(applied.reduce((next, s) => revertSuggestion(next, s), cv))}>{tx("Undo all")}</Button>}
        </div>
      </div>
      <ul className="space-y-2">
        {items.map((s) => {
          const done = isApplied(cv, s);
          const plain = s.kind === "layout" || s.kind === "photo";
          return (
            <li key={s.id} className={`space-y-1.5 rounded-2xl border p-3 text-sm ${done ? "border-[var(--success)]" : "border-line"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{label(s)}</p>
                <Button size="sm" variant={done ? "ghost" : "secondary"} onClick={() => onApply(done ? revertSuggestion(cv, s) : applySuggestion(cv, s))}>{done ? tx("Undo") : tx("Apply")}</Button>
              </div>
              {!plain && s.before && <p className="text-muted line-through decoration-1"><span className="sr-only">{tx("Now")}: </span>{s.before}</p>}
              {s.kind === "skills" ? (
                <div className="flex flex-wrap gap-1.5">
                  {s.items?.map((x) => <span key={x} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs">+ {x}</span>)}
                </div>
              ) : !plain ? (
                <p className="rounded-xl bg-accent-soft px-2.5 py-1.5"><span className="sr-only">{tx("New")}: </span>{s.after}</p>
              ) : null}
              {s.kind === "skills" && <p className="text-xs text-subtle">{tx("Add these only if they are true for you.")}</p>}
              {s.why && <p className="text-xs text-subtle">{s.why}</p>}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-subtle">{tx("The AI may only reword what is already in your CV. New numbers are rejected, so check each change before you keep it.")}</p>
    </div>
  );
}
