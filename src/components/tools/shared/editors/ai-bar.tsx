"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import type { EditKindAi } from "@/lib/ai/edit";
import { trackFileProcessed } from "@/lib/gtag";

/** How an editor shows the AI its content and takes the changes back. */
export interface AiAdapter {
  kind: EditKindAi;
  read: () => string | Promise<string>;
  /** Applies the answer. Returns a short summary and a way to revert; throws if nothing could be applied. */
  apply: (answer: string) => Promise<{ note: string; undo?: () => void }> | { note: string; undo?: () => void };
}

export function AiBar({ adapter, onChange }: { adapter: AiAdapter; onChange: () => void }) {
  const tx = useTx();
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean; left?: number } | null>(null);
  const [undo, setUndo] = useState<{ run: () => void } | null>(null);

  const run = async () => {
    if (busy || instruction.trim().length < 2) return;
    setBusy(true);
    setStatus(null);
    try {
      const content = await adapter.read();
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "edit", kind: adapter.kind, instruction, content }),
      });
      const body = (await res.json().catch(() => ({}))) as { text?: string; message?: string; remaining?: number };
      if (!res.ok || !body.text) throw new Error(body.message ?? tx("AI is unavailable right now. Please try again."));
      const done = await adapter.apply(body.text);
      trackFileProcessed("ai-edit");
      setUndo(done.undo ? { run: done.undo } : null);
      setStatus({ text: done.note || tx("Done."), left: body.remaining });
      setInstruction("");
      onChange();
    } catch (e) {
      setStatus({ text: e instanceof Error ? tx(e.message) : tx("AI is unavailable right now. Please try again."), error: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    // Edits here must not count as edits of the file.
    <div className="glass mb-2 space-y-2 rounded-2xl p-3" onInput={(e) => e.stopPropagation()} onKeyUp={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onChange={(e) => e.stopPropagation()}>
      <div className="flex flex-wrap gap-2">
        <Input
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              e.preventDefault();
              void run();
            }
          }}
          maxLength={1000}
          placeholder={tx("Tell AI what to change…")}
          aria-label={tx("Tell AI what to change…")}
          className="h-10 min-w-56 flex-1"
        />
        <Button size="sm" icon={busy ? "spinner" : "sparkles"} disabled={busy || instruction.trim().length < 2} onClick={() => void run()}>
          {busy ? tx("Working…") : tx("Apply with AI")}
        </Button>
        {undo && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              undo.run();
              setUndo(null);
              setStatus(null);
              onChange();
            }}
          >
            {tx("Undo AI change")}
          </Button>
        )}
      </div>
      <p role="status" className={`text-xs ${status?.error ? "text-amber-600" : "text-subtle"}`}>
        {status ? status.text : tx("Pressing Apply sends this file's text to a free AI provider, which may store it. Don't use AI on private or sensitive files.")}
        {status?.left !== undefined && ` · ${tx("AI requests left today: {n}", { n: String(status.left) })}`}
      </p>
    </div>
  );
}
