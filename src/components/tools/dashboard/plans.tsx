"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Badge, Button, GlassCard } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { SITE_LIMIT } from "@/lib/sites/config";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { useAccount } from "./account";

export const PRO_PRICE_AMD = 799;

type IconName = React.ComponentProps<typeof Icon>["name"];

/** Planned, not built yet. The page says so. */
const AI_FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: "sparkles", title: "AI Site Studio", text: "Describe your business in a sentence and get a complete, editable website with text, layout and 3D sections." },
  { icon: "text", title: "Chat with your documents", text: "Ask questions about a PDF, contract or spreadsheet and get answers with the page they came from." },
  { icon: "cv", title: "CV tailor, unlimited", text: "Rewrite your CV for every job advert, keep several versions and track which one fits best." },
  { icon: "translate", title: "Whole-document translation", text: "Translate long PDFs and Word files in one go and keep their layout." },
  { icon: "scan", title: "Smart scan clean-up", text: "Straighten, de-shadow and sharpen phone photos of documents before OCR." },
  { icon: "summary", title: "Meeting and lecture notes", text: "Turn long text into summaries, action items and flashcards." },
];

const ROWS: { label: string; free: string; pro: string }[] = [
  { label: "AI requests per day", free: String(PLAN_ENTITLEMENTS.free.aiRequestsPerDay), pro: String(PLAN_ENTITLEMENTS.pro.aiRequestsPerDay) },
  { label: "AI input length", free: `${PLAN_ENTITLEMENTS.free.aiMaxInputChars / 1000}k`, pro: `${PLAN_ENTITLEMENTS.pro.aiMaxInputChars / 1000}k` },
  { label: "Largest file", free: `${PLAN_ENTITLEMENTS.free.maxFileMb} MB`, pro: `${PLAN_ENTITLEMENTS.pro.maxFileMb} MB` },
  { label: "Files per job", free: String(PLAN_ENTITLEMENTS.free.maxFilesPerJob), pro: String(PLAN_ENTITLEMENTS.pro.maxFilesPerJob) },
  { label: "OCR pages per job", free: String(PLAN_ENTITLEMENTS.free.ocrPagesPerJob), pro: String(PLAN_ENTITLEMENTS.pro.ocrPagesPerJob) },
  { label: "Published websites", free: String(SITE_LIMIT.free), pro: String(SITE_LIMIT.pro) },
];

const FREE_KEEPS = ["Every converter, PDF, OCR, CV and website tool", "Publishing with a free name.smartfiletools.app link", "Your own domain on a published site", "Cloud storage for your documents"];

export function PlansPage() {
  const tx = useTx();
  const acc = useAccount();
  const [waiting, setWaiting] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let off = false;
    const sb = getSupabaseBrowser();
    if (!sb) return;
    Promise.resolve(sb.from("pro_waitlist").select("user_id").eq("user_id", acc.userId).maybeSingle()).then(({ data }) => !off && setWaiting(Boolean(data)));
    return () => {
      off = true;
    };
  }, [acc.userId]);

  const toggle = async () => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    setBusy(true);
    setError(false);
    const res = waiting ? await sb.from("pro_waitlist").delete().eq("user_id", acc.userId) : await sb.from("pro_waitlist").insert({ user_id: acc.userId, email: acc.email });
    setBusy(false);
    if (res.error) return setError(true);
    setWaiting(!waiting);
  };

  return (
    <>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tx("Plans")}</h1>
        <p className="text-muted">{tx("Free stays free. Pro is for people who want more of the AI tools and bigger limits.")}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard className="flex flex-col space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{tx("Free")}</h2>
            {acc.plan !== "pro" && <Badge tone="success">{tx("Your plan")}</Badge>}
          </div>
          <p>
            <span className="text-4xl font-bold">0 ֏</span> <span className="text-muted">{tx("forever")}</span>
          </p>
          <ul className="space-y-2.5 text-sm">
            {FREE_KEEPS.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-success" />
                <span>{tx(f)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto rounded-xl bg-accent-soft p-3 text-xs text-muted">{tx("Free will not shrink when Pro launches. Everything above stays free.")}</p>
        </GlassCard>

        <GlassCard strong className="relative flex flex-col space-y-4 overflow-hidden p-6 ring-1 ring-fuchsia-400/40">
          <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-fuchsia-500/25 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <h2 className="text-xl font-semibold">Pro</h2>
            <span className="rounded-full bg-gradient-to-r from-accent to-fuchsia-500 px-3 py-1 text-xs font-bold text-white uppercase">{tx("Coming soon")}</span>
          </div>
          <p className="relative">
            <span className="text-4xl font-bold">{PRO_PRICE_AMD} ֏</span> <span className="text-muted">{tx("per month")}</span>
          </p>
          <ul className="relative space-y-2.5 text-sm">
            {["Up to 13 times more AI requests per day", "Files up to 150 MB and 100 files per job", "200 OCR pages per job", "Up to 25 published websites", "Every new AI tool below, first"].map((f) => (
              <li key={f} className="flex gap-2.5">
                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-fuchsia-300" />
                <span>{tx(f)}</span>
              </li>
            ))}
          </ul>
          <div className="relative mt-auto space-y-2">
            <Button className="w-full" variant={waiting ? "secondary" : "primary"} loading={busy} disabled={waiting === null} onClick={() => void toggle()}>
              {waiting ? tx("You're on the list. Tap to leave") : tx("Tell me when Pro launches")}
            </Button>
            {error && <p role="alert" className="text-xs text-red-400">{tx("Could not save that. Try again in a moment.")}</p>}
            <p className="text-center text-xs text-subtle">{tx("No payment is taken now. We will email you once.")}</p>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <caption className="p-5 text-left text-base font-semibold">{tx("Free and Pro side by side")}</caption>
          <thead>
            <tr className="border-y border-[var(--line)] text-left text-xs text-subtle uppercase">
              <th scope="col" className="px-5 py-2.5 font-medium">{tx("What you get")}</th>
              <th scope="col" className="px-3 py-2.5 font-medium">{tx("Free")}</th>
              <th scope="col" className="px-3 py-2.5 font-medium text-fuchsia-300">Pro</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-b border-[var(--line)] last:border-0">
                <th scope="row" className="px-5 py-3 text-left font-normal text-muted">{tx(r.label)}</th>
                <td className="px-3 py-3 tabular-nums">{r.free}</td>
                <td className="px-3 py-3 font-semibold tabular-nums">{r.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{tx("Planned for Pro: more AI, built into your tools")}</h2>
            <p className="text-sm text-muted">{tx("These are on our list. They are not available yet, and the list may change.")}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {AI_FEATURES.map((f) => (
            <GlassCard key={f.title} className="space-y-2 p-5">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-accent/25 to-fuchsia-500/25 text-fuchsia-300">
                  <Icon name={f.icon} className="size-5" />
                </span>
                <Badge tone="neutral">{tx("Planned")}</Badge>
              </div>
              <h3 className="font-semibold">{tx(f.title)}</h3>
              <p className="text-sm text-muted">{tx(f.text)}</p>
            </GlassCard>
          ))}
        </div>
      </section>
    </>
  );
}
