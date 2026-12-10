"use client";

import Script from "next/script";
import { useState, useSyncExternalStore } from "react";
import { useTx } from "@/i18n/editor-strings";
import { LocalLink } from "@/i18n/provider";
import { ADS_ID, trackPageView, trackPendingSignup } from "@/lib/gtag";

const valid = (id: string) => (/^(G|AW)-[A-Z0-9]+$/i.test(id) ? id : "");
const GA = valid(process.env.NEXT_PUBLIC_GA_ID ?? "");
const ADS = valid(ADS_ID);
// "-ads": the question now covers ads too, so visitors who answered the older one are asked again.
const KEY = "sft-analytics-ads";

const OPTIONS = { allow_google_signals: false, allow_ad_personalization_signals: false };
const GRANTED = { ad_storage: "granted", ad_user_data: "granted", analytics_storage: "granted" };
const DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };

// Google Consent Mode: the Ads tag is on every page, but sets no cookies until the visitor presses "Allow".
// Google Analytics is only configured after that.
const INIT = `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=gtag;
var ok=false;try{ok=localStorage.getItem(${JSON.stringify(KEY)})==="yes"}catch(e){}
gtag("consent","default",${JSON.stringify(DENIED)});
if(ok)gtag("consent","update",${JSON.stringify(GRANTED)});
gtag("js",new Date());
${ADS ? `gtag("config",${JSON.stringify(ADS)},${JSON.stringify(OPTIONS)});` : ""}
${GA ? `if(ok)gtag("config",${JSON.stringify(GA)},${JSON.stringify(OPTIONS)});` : ""}`;

const saved = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};

/**
 * Records a named event. It does nothing unless the visitor agreed to cookies,
 * and it never sends file names, text or anything the visitor typed.
 */
export function trackEvent(name: "tool_used" | "file_processed" | "share_clicked" | "api_docs_viewed", params: Record<string, string | number> = {}) {
  if (saved() === "yes") window.gtag?.("event", name, params);
}

/** The Google Ads tag and Google Analytics (when configured), with the cookie question. */
export function Analytics() {
  const tx = useTx();
  const stored = useSyncExternalStore(() => () => {}, saved, () => "unknown");
  const [chosen, setChosen] = useState("");
  const choice = chosen || stored;
  const id = ADS || GA;
  if (!id) return null;

  const answer = (value: "yes" | "no") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* asked again next visit */
    }
    if (value === "yes") {
      window.gtag?.("consent", "update", GRANTED);
      if (GA) window.gtag?.("config", GA, OPTIONS);
    }
    setChosen(value);
  };
  return (
    <>
      {/* With only Google Analytics configured, nothing loads before the visitor agrees. */}
      {(ADS || choice === "yes") && (
        <>
          <Script id="gtag-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: INIT }} />
          {/* onReady sits here: for an inline script Next calls it before the code has run, so gtag wouldn't exist yet. */}
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
            strategy="afterInteractive"
            onReady={() => {
              trackPageView();
              trackPendingSignup();
            }}
          />
        </>
      )}
      {choice === "" && (
        <div role="dialog" aria-label={tx("Cookies")} className="menu-surface no-print fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-3xl p-4 text-sm sm:bottom-3">
          <p className="min-w-52 flex-1">
            {tx("May we use Google cookies to see which pages are popular and whether our ads work? Your files are never included.")}{" "}
            <LocalLink href="/privacy" className="underline">{tx("Privacy")}</LocalLink>
          </p>
          <button type="button" onClick={() => answer("no")} className="rounded-full bg-accent-soft px-4 py-2 font-medium">{tx("No thanks")}</button>
          <button type="button" onClick={() => answer("yes")} className="rounded-full bg-accent-soft px-4 py-2 font-medium">{tx("Allow")}</button>
        </div>
      )}
    </>
  );
}
