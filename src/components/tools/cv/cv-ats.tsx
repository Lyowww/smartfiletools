"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Textarea } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { cn } from "@/lib/core/cn";
import { checkAts, jobVerdict, matchJob, PASS_KEYWORDS, PASS_READABILITY, type Verdict } from "@/lib/cv/ats";
import type { CvData } from "@/lib/cv/model";
import { getTemplate } from "@/lib/cv/templates";
import { Section } from "./section";

const tone = (score: number) => (score >= 80 ? "var(--success)" : score >= 55 ? "#f59e0b" : "var(--danger)");

const VERDICTS: Record<Verdict, { title: string; text: string; icon: "check" | "alert" | "x"; color: string }> = {
  pass: { title: "Likely to pass", text: "Your CV covers what this advert asks for.", icon: "check", color: "var(--success)" },
  maybe: { title: "Might pass", text: "You are close. Add the missing words that are true for you.", icon: "alert", color: "#f59e0b" },
  fail: { title: "Likely not to pass", text: "Too much of what the advert asks for is not in your CV.", icon: "x", color: "var(--danger)" },
};

function Ring({ score }: { score: number }) {
  return (
    <span role="img" aria-label={`${score} / 100`} className="grid size-14 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${tone(score)} ${score * 3.6}deg, var(--line) 0)` }}>
      <span className="grid size-11 place-items-center rounded-full bg-[var(--bg)] text-base font-bold tabular-nums">{score}</span>
    </span>
  );
}

export function CvAts({ cv }: { cv: CvData }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [advert, setAdvert] = useState("");
  const [all, setAll] = useState(false);
  const { score, checks } = checkAts(cv, { atsTemplate: Boolean(getTemplate(cv.template)?.atsSafe) });
  const failed = checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight);
  const shown = all ? checks : failed;
  const match = advert.trim().length > 40 ? matchJob(cv, advert) : null;
  // A few words are too little to judge an advert by.
  const judged = match && match.found.length + match.missing.length >= 5 ? match : null;
  const verdict = judged ? VERDICTS[jobVerdict(score, judged.score)] : null;

  return (
    <Section
      className="no-print"
      title={tx("ATS check")}
      summary={verdict ? tx(verdict.title) : tx("Add a job description to see if you would pass")}
      aside={<Ring score={score} />}
      open={open}
      onToggle={() => setOpen((v) => !v)}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium">{tx("Will you pass for this job?")}</p>
          <Textarea value={advert} onChange={(e) => setAdvert(e.target.value)} aria-label={tx("Job description")} placeholder={tx("Paste the job description here.")} className="max-h-60 min-h-24" maxLength={12000} />
          {advert.trim() && !judged && <p className="text-xs text-subtle">{tx("Paste more of the job description to get a result.")}</p>}
          {judged && verdict && (
            <div className="space-y-3 text-sm">
              <div role="status" className="space-y-1 rounded-2xl border-2 p-3" style={{ borderColor: verdict.color }}>
                <p className="flex items-center gap-2 text-lg font-bold" style={{ color: verdict.color }}>
                  <Icon name={verdict.icon} className="size-5" /> {tx(verdict.title)}
                </p>
                <p>{tx(verdict.text)}</p>
                <p className="text-xs text-muted">{tx("Job keywords in your CV: {n}% (aim for {goal}% or more)", { n: judged.score, goal: PASS_KEYWORDS })}</p>
                <p className="text-xs text-muted">{tx("CV readability: {n} of 100 (aim for {goal} or more)", { n: score, goal: PASS_READABILITY })}</p>
              </div>
              {[
                [tx("Missing"), judged.missing, "border border-dashed border-line"],
                [tx("Found"), judged.found, "bg-accent-soft"],
              ].map(([label, words, style]) =>
                (words as string[]).length ? (
                  <div key={label as string} className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-subtle">{label as string}:</span>
                    {(words as string[]).map((w) => (
                      <span key={w} className={cn("rounded-full px-2.5 py-0.5 text-xs", style as string)}>{w}</span>
                    ))}
                  </div>
                ) : null,
              )}
              <p className="text-xs text-subtle">{tx("Add a missing word only if it is true for you.")}</p>
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-line pt-3">
          <p className="text-sm text-muted">
            {score >= 80 ? tx("Screening programs should read this CV well.") : score >= 55 ? tx("Good start. Fix the points below to pass more filters.") : tx("Several things screening programs look for are missing.")}
          </p>
          <ul className="space-y-1.5 text-sm">
            {shown.map((c) => (
              <li key={c.id} className="flex items-start gap-2">
                <Icon name={c.ok ? "check" : "alert"} className={cn("mt-0.5 size-4 shrink-0", c.ok ? "text-success" : "text-accent")} />
                <span className={c.ok ? "text-muted" : undefined}>{tx(c.message, c.vars)}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setAll((v) => !v)} className="text-xs text-subtle underline">
            {all ? tx("Show only what to fix") : tx("Show all {n} checks", { n: checks.length })}
          </button>
          <p className="text-xs text-subtle">{tx("This is an estimate made on your device. Each employer's system is different.")}</p>
        </div>
      </div>
    </Section>
  );
}
