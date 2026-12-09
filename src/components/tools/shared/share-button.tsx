"use client";

import { useState } from "react";
import { trackEvent } from "@/components/layout/analytics";
import { Button } from "@/components/ui/primitives";
import { copyText } from "@/lib/core/download";
import { useT } from "@/i18n/provider";

/** Shares this page's link with the phone's share sheet, or copies it where there is none. */
export function ShareButton() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  async function share() {
    trackEvent("share_clicked", { page: location.pathname });
    const url = `${location.origin}${location.pathname}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: document.title, url });
        return;
      }
    } catch (err) {
      // The visitor closed the share sheet: nothing to do.
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    if (await copyText(url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }
  return (
    <Button variant="ghost" size="sm" icon="share" onClick={share} aria-live="polite">
      {copied ? t.ui.linkCopied : t.ui.share}
    </Button>
  );
}
