"use client";

import { applyTextAnswer } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { useContext, useEffect, useRef, useState } from "react";
import { Button, Notice } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import {
  formatJson,
  formatXml,
  formatYaml,
  jsonToYaml,
  languageFor,
  validateJson,
  validateXml,
  validateYaml,
  yamlToJson,
} from "@/lib/workspace/code-lang";
import {
  EditorFrame,
  InlineCtx,
  Loading,
  ToolBtn,
  type EditorProps,
} from "./frame";
import { JsonTree } from "./json-tree";

type Tab = "source" | "tree" | "preview";

/** Source editor (CodeMirror 6) for text, data and code files, with validation, formatting, JSON tree and Markdown preview. */
export default function CodeEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const inline = useContext(InlineCtx);
  const e = t.ui.edit;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<import("@codemirror/view").EditorView | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("source");
  const [msg, setMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState("");
  const [initial, setInitial] = useState<string | null>(null);
  const aiRange = useRef<{ from: number; to?: number; source: string } | null>(null);

  useEffect(() => {
    let alive = true;
    blob.text().then((s) => {
      if (!alive) return;
      setInitial(s);
      setText(s);
    });
    return () => {
      alive = false;
    };
  }, [blob]);

  // Create the CodeMirror view once the text is loaded.
  useEffect(() => {
    if (initial === null || !host.current) return;
    let destroyed = false;
    (async () => {
      const [
        { EditorView, basicSetup },
        { EditorState },
        { linter, lintGutter },
        lang,
      ] = await Promise.all([
        import("codemirror"),
        import("@codemirror/state"),
        import("@codemirror/lint"),
        languageFor(ext)?.() ?? Promise.resolve(null),
      ]);
      if (destroyed || !host.current) return;
      const dark = document.documentElement.classList.contains("dark");
      const exts = [
        basicSetup,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": name }),
        EditorView.updateListener.of(
          (u) => u.docChanged && setText(u.state.doc.toString()),
        ),
        EditorView.theme({
          "&": { maxHeight: "60vh", minHeight: "40vh", fontSize: "13px" },
          ".cm-scroller": {
            overflow: "auto",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          },
        }),
      ];
      if (dark) exts.push((await import("@codemirror/theme-one-dark")).oneDark);
      if (lang) exts.push(lang);
      const toDiag = (ps: { from: number; to: number; message: string }[]) =>
        ps.map((p) => ({ ...p, severity: "error" as const }));
      if (ext === "json" || ext === "jsonc")
        exts.push(
          linter((v) => toDiag(validateJson(v.state.doc.toString()))),
          lintGutter(),
        );
      if (ext === "xml" || ext === "svg")
        exts.push(
          linter((v) => toDiag(validateXml(v.state.doc.toString()))),
          lintGutter(),
        );
      if (ext === "yaml" || ext === "yml")
        exts.push(
          linter(async (v) =>
            toDiag(await validateYaml(v.state.doc.toString())),
          ),
          lintGutter(),
        );
      view.current = new EditorView({
        parent: host.current,
        state: EditorState.create({ doc: initial, extensions: exts }),
      });
    })();
    return () => {
      destroyed = true;
      view.current?.destroy();
      view.current = null;
    };
  }, [initial, ext, name]);

  const setDoc = (s: string) => {
    const v = view.current;
    if (v)
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: s } });
    setText(s);
  };

  const run = async (fn: (s: string) => string | Promise<string>) => {
    setMsg(null);
    try {
      setDoc(await fn(text ?? ""));
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed");
    }
  };

  useEffect(() => {
    if (tab !== "preview" || ext !== "md" || text === null) return;
    let alive = true;
    import("@/lib/convert/html-tools").then(async (m) => {
      const html = await m.markdownToHtml(text);
      if (alive) setPreview(html);
    });
    return () => {
      alive = false;
    };
  }, [tab, text, ext]);

  const isJson = ext === "json" || ext === "jsonc";
  const parsed = (() => {
    if (!isJson || text === null) return { ok: false as const };
    try {
      return { ok: true as const, v: JSON.parse(text) as unknown };
    } catch {
      return { ok: false as const };
    }
  })();

  const save = async () => {
    if (text === null) return;
    // Drafts are saved even while the JSON is mid-edit and invalid; only a real Save is validated.
    if (
      inline?.mode.current !== "draft" &&
      ext === "json" &&
      validateJson(text).length
    )
      throw new Error(validateJson(text)[0]!.message);
    onDone(new Blob([text], { type: blob.type || "text/plain" }));
  };

  // With text selected, only the selection is sent and replaced.
  const ai: AiAdapter = {
    kind: "text",
    read: () => {
      const v = view.current;
      const sel = v?.state.selection.main;
      aiRange.current = sel && !sel.empty ? { from: sel.from, to: sel.to, source: v!.state.sliceDoc(sel.from, sel.to) } : { from: 0, source: text ?? "" };
      return aiRange.current.source;
    },
    apply: (answer) => {
      const at = aiRange.current!;
      const done = applyTextAnswer(answer, at.source);
      if (done.text === at.source) return { note: done.note };
      const before = text ?? "";
      const v = view.current;
      if (v) v.dispatch({ changes: { from: at.from, to: at.to ?? v.state.doc.length, insert: done.text } });
      else setText(done.text);
      return { note: done.note, undo: () => setDoc(before) };
    },
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "source", label: "Source" },
    ...(isJson ? [{ id: "tree" as const, label: "Tree" }] : []),
    ...(ext === "md" ? [{ id: "preview" as const, label: "Preview" }] : []),
  ];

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
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.length > 1 &&
              tabs.map((x) => (
                <ToolBtn
                  key={x.id}
                  label={x.label}
                  active={tab === x.id}
                  onClick={() => setTab(x.id)}
                >
                  {x.label}
                </ToolBtn>
              ))}
            {isJson && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => run((s) => formatJson(s))}
                >
                  Format
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => run((s) => formatJson(s, true))}
                >
                  Minify
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        await jsonToYaml(text),
                      );
                      setMsg("YAML copied to clipboard.");
                    } catch (err) {
                      setMsg(err instanceof Error ? err.message : "Failed");
                    }
                  }}
                >
                  Copy as YAML
                </Button>
              </>
            )}
            {(ext === "xml" || ext === "svg") && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => run(formatXml)}
              >
                Format XML
              </Button>
            )}
            {(ext === "yaml" || ext === "yml") && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => run(formatYaml)}
                >
                  Format
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        await yamlToJson(text),
                      );
                      setMsg("JSON copied to clipboard.");
                    } catch (err) {
                      setMsg(err instanceof Error ? err.message : "Failed");
                    }
                  }}
                >
                  Copy as JSON
                </Button>
              </>
            )}
            <span className="ml-auto text-xs text-subtle">
              {text.length.toLocaleString()} chars ·{" "}
              {text ? text.split("\n").length : 0} lines
            </span>
          </div>
          {msg && <Notice tone="info">{msg}</Notice>}
          <div
            ref={host}
            hidden={tab !== "source"}
            className="overflow-hidden rounded-2xl bg-[var(--line)]"
          />
          {tab === "tree" &&
            (parsed.ok ? (
              <JsonTree
                value={parsed.v}
                onChange={(v) => setDoc(JSON.stringify(v, null, 2) + "\n")}
              />
            ) : (
              <Notice tone="warning">
                {e.badJson.replace(
                  "{msg}",
                  validateJson(text)[0]?.message ?? "",
                )}
              </Notice>
            ))}
          {tab === "preview" && (
            <div
              className="prose-sm max-h-[60vh] overflow-auto rounded-2xl bg-white p-4 text-neutral-900 [&_a]:text-blue-600 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-auto [&_pre]:rounded-lg [&_pre]:bg-neutral-100 [&_pre]:p-3 [&_table]:border-collapse [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2"
              dangerouslySetInnerHTML={{ __html: preview }}
            />
          )}
        </div>
      )}
    </EditorFrame>
  );
}
