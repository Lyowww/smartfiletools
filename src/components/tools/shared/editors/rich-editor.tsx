"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, ToolBtn, type EditorProps } from "./frame";

const WRAP = (body: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>body{font:16px/1.6 system-ui,sans-serif;margin:24px;color:#111;background:#fff}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 8px}img{max-width:100%}</style></head><body>${body}</body></html>`;

/** WYSIWYG editor for HTML and DOCX (DOCX is edited as HTML and written back to DOCX). */
export default function RichEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const [src, setSrc] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      let html: string;
      if (ext === "docx") {
        const mammoth = await import("mammoth");
        const { sanitizeHtml } = await import("@/lib/convert/html-tools");
        html = WRAP(
          await sanitizeHtml(
            (
              await mammoth.convertToHtml({
                arrayBuffer: await blob.arrayBuffer(),
              })
            ).value,
          ),
        );
      } else html = await blob.text();
      if (alive) setSrc(html);
    })();
    return () => {
      alive = false;
    };
  }, [blob, ext]);

  const doc = () => frame.current?.contentDocument ?? null;
  const cmd = (c: string, v?: string) => {
    const d = doc();
    if (!d) return;
    frame.current?.contentWindow?.focus();
    d.execCommand(c, false, v);
  };

  const save = async () => {
    const d = doc();
    if (!d) throw new Error("Editor isn't ready.");
    d.designMode = "off";
    d.querySelectorAll("script").forEach((n) => n.remove());
    d.querySelectorAll("*").forEach((n) =>
      [...n.attributes].forEach(
        (a) => a.name.startsWith("on") && n.removeAttribute(a.name),
      ),
    );
    if (ext === "docx") {
      const { sanitizeHtml, htmlToDocx } =
        await import("@/lib/convert/html-tools");
      onDone(await htmlToDocx(await sanitizeHtml(d.body.innerHTML)));
    } else
      onDone(
        new Blob(["<!doctype html>\n" + d.documentElement.outerHTML], {
          type: "text/html",
        }),
      );
  };

  const e = t.ui.edit;
  return (
    <EditorFrame
      title={name}
      onSave={save}
      onClose={onClose}
      canSave={src !== null}
      hint={ext === "docx" ? e.hintFormat : undefined}
    >
      {src === null ? (
        <Loading />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <ToolBtn label={e.undo} onClick={() => cmd("undo")}>
              ↶
            </ToolBtn>
            <ToolBtn label={e.redo} onClick={() => cmd("redo")}>
              ↷
            </ToolBtn>
            <ToolBtn label={e.bold} onClick={() => cmd("bold")}>
              <b>B</b>
            </ToolBtn>
            <ToolBtn label={e.italic} onClick={() => cmd("italic")}>
              <i>I</i>
            </ToolBtn>
            <ToolBtn label={e.underline} onClick={() => cmd("underline")}>
              <u>U</u>
            </ToolBtn>
            <ToolBtn
              label={`${e.heading} 1`}
              onClick={() => cmd("formatBlock", "h1")}
            >
              H1
            </ToolBtn>
            <ToolBtn
              label={`${e.heading} 2`}
              onClick={() => cmd("formatBlock", "h2")}
            >
              H2
            </ToolBtn>
            <ToolBtn
              label={e.paragraph}
              onClick={() => cmd("formatBlock", "p")}
            >
              ¶
            </ToolBtn>
            <ToolBtn
              label={e.bullets}
              onClick={() => cmd("insertUnorderedList")}
            >
              • —
            </ToolBtn>
            <ToolBtn label={e.numbers} onClick={() => cmd("insertOrderedList")}>
              1.
            </ToolBtn>
            <ToolBtn
              label={`${e.align}: left`}
              onClick={() => cmd("justifyLeft")}
            >
              ⇤
            </ToolBtn>
            <ToolBtn
              label={`${e.align}: center`}
              onClick={() => cmd("justifyCenter")}
            >
              ↔
            </ToolBtn>
            <ToolBtn
              label={`${e.align}: right`}
              onClick={() => cmd("justifyRight")}
            >
              ⇥
            </ToolBtn>
            <label className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--line)] px-2.5 text-sm text-muted">
              {e.color}
              <input
                type="color"
                defaultValue="#d33a3a"
                aria-label={e.color}
                onChange={(ev) => cmd("foreColor", ev.target.value)}
                className="size-5 cursor-pointer bg-transparent"
              />
            </label>
          </div>
          <iframe
            ref={frame}
            title={name}
            sandbox="allow-same-origin"
            srcDoc={src}
            onLoad={() => {
              const d = doc();
              if (d) d.designMode = "on";
            }}
            className="h-[58vh] w-full rounded-2xl bg-white"
          />
        </div>
      )}
    </EditorFrame>
  );
}
