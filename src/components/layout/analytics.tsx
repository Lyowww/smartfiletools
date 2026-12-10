"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTx } from "@/i18n/editor-strings";
import { LocalLink } from "@/i18n/provider";

const ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
// Google Ads tag, so the ads can tell which clicks led to a file being processed. The id is public.
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-18563852724";
const IDS = [ID, ADS_ID].filter((id) => /^(G|AW)-[A-Z0-9]+$/i.test(id));
// "-ads": the question now covers ads too, so visitors who answered the older one are asked again.
const KEY = "sft-analytics-ads";

type Gtag = { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

function load() {
  const w = window as unknown as Gtag;
  if (w.gtag) return;
  w.dataLayer = [];
  // Google's snippet pushes the `arguments` object itself.
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  for (const id of IDS) w.gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${IDS[0]}`;
  document.head.appendChild(script);
}

const saved = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};

/**
 * Records a named event. It does nothing unless Google Analytics is configured and the visitor agreed,
 * and it never sends file names, text or anything the visitor typed.
 */
export function trackEvent(name: "tool_used" | "file_processed" | "share_clicked" | "api_docs_viewed", params: Record<string, string | number> = {}) {
  const gtag = (window as unknown as Gtag).gtag;
  if (gtag) gtag("event", name, params);
}

/** Google Analytics and the Google Ads tag, only when configured and only after the visitor agrees. */
export function Analytics() {
  const tx = useTx();
  const stored = useSyncExternalStore(() => () => {}, saved, () => "unknown");
  const [chosen, setChosen] = useState("");
  const choice = chosen || stored;
  const enabled = IDS.length > 0;

  useEffect(() => {
    if (enabled && choice === "yes") load();
  }, [enabled, choice]);

  if (!enabled || choice !== "") return null;
  const answer = (value: "yes" | "no") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* asked again next visit */
    }
    setChosen(value);
  };
  return (
    <div role="dialog" aria-label={tx("Cookies")} className="menu-surface no-print fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-3xl p-4 text-sm sm:bottom-3">
      <p className="min-w-52 flex-1">
        {tx("May we use Google cookies to see which pages are popular and whether our ads work? Your files are never included.")}{" "}
        <LocalLink href="/privacy" className="underline">{tx("Privacy")}</LocalLink>
      </p>
      <button type="button" onClick={() => answer("no")} className="rounded-full bg-accent-soft px-4 py-2 font-medium">{tx("No thanks")}</button>
      <button type="button" onClick={() => answer("yes")} className="rounded-full bg-accent-soft px-4 py-2 font-medium">{tx("Allow")}</button>
    </div>
  );
}
