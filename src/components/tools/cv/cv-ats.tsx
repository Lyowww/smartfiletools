"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { GlassCard, Textarea } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { cn } from "@/lib/core/cn";
import { checkAts, matchJob } from "@/lib/cv/ats";
import type { CvData } from "@/lib/cv/model";
import { getTemplate } from "@/lib/cv/templates";

const tone = (score: number) => (score >= 80 ? "var(--success)" : score >= 55 ? "#f59e0b" : "var(--danger)");

function Ring({ score }: { score: number }) {
  return (
    <span role="img" aria-label={`${score} / 100`} className="grid size-20 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${tone(score)} ${score * 3.6}deg, var(--line) 0)` }}>
      <span className="grid size-16 place-items-center rounded-full bg-[var(--bg)] text-xl font-bold tabular-nums">{score}</span>
    </span>
  );
}

export function CvAts({ cv }: { cv: CvData }) {
  const tx = useTx();
  const [advert, setAdvert] = useState("");
  const [all, setAll] = useState(false);
  const { score, checks } = checkAts(cv, { atsTemplate: Boolean(getTemplate(cv.template)?.atsSafe) });
  const failed = checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight);
  const shown = all ? checks : failed;
  const match = advert.trim().length > 40 ? matchJob(cv, advert) : null;

  return (
    <GlassCard className="no-print space-y-4 p-5">
      <div className="flex items-center gap-4">
        <Ring score={score} />
        <div className="min-w-0">
          <h3 className="font-semibold">{tx("ATS check")}</h3>
          <p className="text-sm text-muted">
            {score >= 80 ? tx("Screening programs should read this CV well.") : score >= 55 ? tx("Good start. Fix the points below to pass more filters.") : tx("Several things screening programs look for are missing.")}
          </p>
        </div>
      </div>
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

      <div className="space-y-2 border-t border-line pt-3">
        <p className="text-sm font-medium">{tx("Match with a job advert")}</p>
        <Textarea value={advert} onChange={(e) => setAdvert(e.target.value)} aria-label={tx("Match with a job advert")} placeholder={tx("Paste the job advert here to see which of its keywords your CV has.")} className="min-h-24" maxLength={12000} />
        {match && (
          <div className="space-y-2 text-sm">
            <p className="font-medium" style={{ color: tone(match.score) }}>{tx("Your CV has {n}% of the keywords.", { n: match.score })}</p>
            {[
              [tx("Missing"), match.missing, "border border-dashed border-line"],
              [tx("Found"), match.found, "bg-accent-soft"],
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
        <p className="text-xs text-subtle">{tx("Checked on your device. This is guidance; each employer's system is different.")}</p>
      </div>
    </GlassCard>
  );
}
