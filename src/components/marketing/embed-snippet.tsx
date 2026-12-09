"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import { copyText } from "@/lib/core/download";
import { useT } from "@/i18n/provider";

/** The iframe code for putting a tool on another site. */
export function EmbedSnippet({ code }: { code: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="glass space-y-3 rounded-2xl p-5">
      <div>
        <h2 className="font-semibold">{t.toolPage.embedTitle}</h2>
        <p className="mt-1 text-sm text-muted">{t.toolPage.embedBody}</p>
      </div>
      <pre className="overflow-x-auto rounded-xl bg-[var(--surface-2,rgb(0_0_0/0.06))] p-3 text-xs" tabIndex={0}>
        <code>{code}</code>
      </pre>
      <Button
        size="sm"
        variant="secondary"
        icon="copy"
        onClick={async () => {
          if (await copyText(code)) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }
        }}
      >
        {copied ? t.toolPage.embedCopied : t.toolPage.embedCopy}
      </Button>
    </div>
  );
}
