"use client";

import { applyTextAnswer } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/primitives";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, type EditorProps } from "./frame";

/** Plain-text style formats: txt, md, json, xml, srt, vtt, rtf. */
export default function TextEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const raw = await blob.text();
      if (ext === "rtf") {
        const { rtfToText } = await import("@/lib/convert/text-formats");
        if (alive) setText(rtfToText(raw));
      } else if (alive) setText(raw);
    })();
    return () => {
      alive = false;
    };
  }, [blob, ext]);

  const save = async () => {
    if (text === null) return;
    if (ext === "json") {
      try {
        JSON.parse(text);
      } catch (e) {
        throw new Error(
          fmt(t.ui.edit.badJson, { msg: e instanceof Error ? e.message : "" }),
        );
      }
    }
    if (ext === "rtf") {
      const { textToRtf } = await import("@/lib/convert/html-tools");
      onDone(new Blob([textToRtf(text)], { type: "application/rtf" }));
    } else onDone(new Blob([text], { type: blob.type || "text/plain" }));
  };

  const ai: AiAdapter = {
    kind: "text",
    read: () => text ?? "",
    apply: (answer) => {
      const before = text ?? "";
      const done = applyTextAnswer(answer, before);
      setText(done.text);
      return { note: done.note, undo: done.text === before ? undefined : () => setText(before) };
    },
  };

  return (
    <EditorFrame
      ai={ai}
      title={name}
      onSave={save}
      onClose={onClose}
      canSave={text !== null}
    >
      {text === null ? (
        <Loading />
      ) : (
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          aria-label={name}
          className="h-[60vh] w-full font-mono text-sm"
        />
      )}
    </EditorFrame>
  );
}
