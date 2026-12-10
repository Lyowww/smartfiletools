"use client";

import { useTx } from "@/i18n/editor-strings";
import { useEffect, useRef, useState } from "react";
import {
  EditorContent,
  useEditor,
  type Editor,
} from "@tiptap/react";
import { Extension, Node, getHTMLFromFragment, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { TableKit, TableCell } from "@tiptap/extension-table";
import { Select } from "@/components/ui/select";
import { applyTextAnswer, hideDataUrls } from "@/lib/ai/edit";
import type { AiAdapter } from "./ai-bar";
import { EditorFrame, Loading, type EditorProps } from "./frame";
import { ColorBtn, Group, RB, Sep } from "./doc-icons";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    pageBreak: { insertPageBreak: () => ReturnType };
    paraSpacing: { setParaSpacing: (v: string) => ReturnType };
  }
}

/** Page break node, exported to DOCX as a real page break. */
const PageBreak = Node.create({
  name: "pageBreak",
  group: "block",
  parseHTML: () => [{ tag: "hr[data-page-break]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "hr",
    mergeAttributes(HTMLAttributes, { "data-page-break": "true", class: "page-break" }),
  ],
  addCommands() {
    return {
      insertPageBreak:
        () =>
        ({ commands }) =>
          commands.insertContent({ type: this.name }),
    };
  },
});

/** Paragraph line spacing (1, 1.15, 1.5, 2…), exported as DOCX paragraph spacing. */
const LineSpacing = Extension.create({
  name: "lineSpacing",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          lineHeight: {
            default: null,
            parseHTML: (el) => el.style.lineHeight || null,
            renderHTML: (a) => (a.lineHeight ? { style: `line-height:${a.lineHeight}` } : {}),
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setParaSpacing:
        (v: string) =>
        ({ commands }) =>
          commands.updateAttributes("paragraph", { lineHeight: v }) &&
          commands.updateAttributes("heading", { lineHeight: v }),
    };
  },
});

const Cell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (el: HTMLElement) => el.style.backgroundColor || null,
        renderHTML: (a: { backgroundColor?: string | null }) =>
          a.backgroundColor ? { style: `background-color:${a.backgroundColor}` } : {},
      },
    };
  },
});

const Img = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el: HTMLElement) => el.getAttribute("width"),
        renderHTML: (a: { width?: string | null }) => (a.width ? { width: a.width } : {}),
      },
    };
  },
});

const FONTS = [
  "Arial",
  "Calibri",
  "Cambria",
  "Times New Roman",
  "Georgia",
  "Garamond",
  "Palatino Linotype",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Courier New",
  "Comic Sans MS",
  "Impact",
];
const SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];
const STYLES: [string, string][] = [
  ["p", "Normal"],
  ["h1", "Heading 1"],
  ["h2", "Heading 2"],
  ["h3", "Heading 3"],
  ["h4", "Heading 4"],
  ["quote", "Quote"],
  ["code", "Code block"],
];

type Tab = "home" | "insert" | "table" | "layout" | "view";

function readFile(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}

function findAll(ed: Editor, term: string, matchCase: boolean) {
  const out: { from: number; to: number }[] = [];
  if (!term) return out;
  const needle = matchCase ? term : term.toLowerCase();
  ed.state.doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    const hay = matchCase ? node.text : node.text.toLowerCase();
    let i = hay.indexOf(needle);
    while (i !== -1) {
      out.push({ from: pos + i, to: pos + i + term.length });
      i = hay.indexOf(needle, i + needle.length);
    }
  });
  return out;
}

export default function DocEditor({ name, blob, onDone, onClose }: EditorProps) {
  const tx = useTx();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [zoom, setZoom] = useState(100);
  const [pageSize, setPageSize] = useState<"A4" | "Letter">("A4");
  const [landscape, setLandscape] = useState(false);
  const [margin, setMargin] = useState(1);
  const [header, setHeader] = useState("");
  const [footer, setFooter] = useState("");
  const [pageNumbers, setPageNumbers] = useState(true);
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [showFind, setShowFind] = useState(false);
  const [outline, setOutline] = useState(false);
  const [info, setInfo] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const aiRange = useRef<{ from: number; to: number; restore: (s: string) => string; source: string } | null>(null);
  const [initial, setInitial] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const { sanitizeRichHtml } = await import("@/lib/convert/html-tools");
      let html = "";
      if (blob.size) {
        const { docxToHtml } = await import("@/lib/convert/docx-read");
        const { html: raw, page } = await docxToHtml(await blob.arrayBuffer());
        html = await sanitizeRichHtml(raw);
        if (!alive) return;
        if (page.size) setPageSize(page.size);
        if (page.landscape !== undefined) setLandscape(page.landscape);
        if (page.marginIn) setMargin(page.marginIn);
        setHeader(page.header ?? "");
        setFooter(page.footer ?? "");
        setPageNumbers(page.pageNumbers ?? false);
      }
      if (alive) {
        setInitial(html);
        setReady(true);
      }
    })().catch(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [blob]);

  const editorRef = useRef<Editor | null>(null);
  async function insertImage(f: File, at?: number) {
    const src = await readFile(f);
    const ed = editorRef.current;
    if (!ed) return;
    const chain = ed.chain().focus();
    if (at !== undefined) chain.setTextSelection(at);
    chain.setImage({ src }).run();
    // The new picture stays selected, so the next one would replace it: carry on below instead.
    if ("node" in ed.state.selection) ed.commands.createParagraphNear();
  }

  const editor = useEditor(
    {
      immediatelyRender: false,
      shouldRerenderOnTransaction: true,
      extensions: [
        StarterKit.configure({ link: { openOnClick: false, autolink: true } }),
        TextStyleKit.configure({ lineHeight: false }),
        TextAlign.configure({ types: ["heading", "paragraph"] }),
        Highlight.configure({ multicolor: true }),
        Subscript,
        Superscript,
        Img.configure({ allowBase64: true }),
        TableKit.configure({ tableCell: false, table: { resizable: true } }),
        Cell,
        PageBreak,
        LineSpacing,
        CharacterCount,
        Placeholder.configure({ placeholder: tx("Start typing…") }),
      ],
      content: initial,
      editorProps: {
        attributes: { class: "doc-page-body", spellcheck: "true" },
        handlePaste(_v, ev) {
          const f = Array.from(ev.clipboardData?.files ?? []).find((x) => x.type.startsWith("image/"));
          if (!f) return false;
          void insertImage(f);
          return true;
        },
        handleDrop(view, ev, _slice, moved) {
          const f = Array.from(ev.dataTransfer?.files ?? []).find((x) => x.type.startsWith("image/"));
          if (moved || !f) return false;
          ev.preventDefault();
          void insertImage(f, view.posAtCoords({ left: ev.clientX, top: ev.clientY })?.pos);
          return true;
        },
      },
    },
    [ready],
  );
  useEffect(() => {
    editorRef.current = editor;
  });

  const save = async () => {
    if (!editor) throw new Error(tx("Editor isn't ready."));
    const { sanitizeRichHtml, htmlToDocx } = await import("@/lib/convert/html-tools");
    const html = await sanitizeRichHtml(editor.getHTML());
    onDone(await htmlToDocx(html, { size: pageSize, landscape, marginIn: margin, header, footer, pageNumbers }));
  };

  if (!ready || !editor)
    return (
      <EditorFrame title={name} onSave={save} onClose={onClose} canSave={false}>
        <Loading />
      </EditorFrame>
    );

  const ai: AiAdapter = {
    kind: "document",
    // With text selected, only the selection is sent and replaced.
    read: () => {
      const { from, to, empty } = editor.state.selection;
      const html = empty ? editor.getHTML() : getHTMLFromFragment(editor.state.doc.slice(from, to).content, editor.schema);
      const { text, restore } = hideDataUrls(html);
      aiRange.current = { from: empty ? -1 : from, to, restore, source: text };
      return text;
    },
    apply: async (answer) => {
      const at = aiRange.current!;
      const { text, note } = applyTextAnswer(answer, at.source);
      if (text === at.source) return { note };
      const { sanitizeRichHtml } = await import("@/lib/convert/html-tools");
      const html = await sanitizeRichHtml(at.restore(text));
      const before = editor.getJSON();
      if (at.from < 0) editor.commands.setContent(html);
      else editor.chain().focus().insertContentAt({ from: at.from, to: at.to }, html).run();
      return { note, undo: () => void editor.commands.setContent(before) };
    },
  };

  const c = () => editor.chain().focus();
  const ts = editor.getAttributes("textStyle") as { fontFamily?: string; fontSize?: string; color?: string };
  const curStyle = editor.isActive("heading", { level: 1 })
    ? "h1"
    : editor.isActive("heading", { level: 2 })
      ? "h2"
      : editor.isActive("heading", { level: 3 })
        ? "h3"
        : editor.isActive("heading", { level: 4 })
          ? "h4"
          : editor.isActive("blockquote")
            ? "quote"
            : editor.isActive("codeBlock")
              ? "code"
              : "p";
  const applyStyle = (v: string) => {
    const ch = c();
    if (v === "p") ch.setParagraph().run();
    else if (v === "quote") ch.setParagraph().toggleBlockquote().run();
    else if (v === "code") ch.toggleCodeBlock().run();
    else ch.setHeading({ level: Number(v[1]) as 1 | 2 | 3 | 4 }).run();
  };
  const curPt = ts.fontSize ? String(Math.round(parseFloat(ts.fontSize) * (ts.fontSize.endsWith("pt") ? 1 : 0.75))) : "11";
  const inTable = editor.isActive("table");

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(tx("Link address (leave empty to remove)"), prev ?? "https://");
    if (url === null) return;
    if (!url.trim()) c().extendMarkRange("link").unsetLink().run();
    else if (/^(https?:|mailto:|tel:|#|\/)/i.test(url.trim()))
      c().extendMarkRange("link").setLink({ href: url.trim() }).run();
    else window.alert(tx("Only http, https, mailto and tel links are allowed."));
  };
  const addImageUrl = () => {
    const url = window.prompt(tx("Image address (https://…)"));
    if (url && /^https?:\/\//i.test(url.trim())) c().setImage({ src: url.trim() }).run();
  };

  const doFindNext = (dir: 1 | -1 = 1) => {
    const all = findAll(editor, find, matchCase);
    if (!all.length) return setInfo(tx("No matches"));
    const { from, to } = editor.state.selection;
    const m =
      dir === 1
        ? (all.find((x) => x.from >= to) ?? all[0]!)
        : ([...all].reverse().find((x) => x.to <= from) ?? all[all.length - 1]!);
    editor.chain().focus().setTextSelection(m).scrollIntoView().run();
    setInfo(tx("{n} matches", { n: all.length }));
  };
  const replaceOne = () => {
    const { from, to } = editor.state.selection;
    const cur = editor.state.doc.textBetween(from, to);
    if (cur && (matchCase ? cur === find : cur.toLowerCase() === find.toLowerCase()))
      editor.chain().focus().insertContentAt({ from, to }, repl).run();
    doFindNext();
  };
  const replaceAll = () => {
    const all = findAll(editor, find, matchCase).reverse();
    if (!all.length) return setInfo(tx("No matches"));
    const ch = editor.chain().focus();
    all.forEach((m) => ch.insertContentAt({ from: m.from, to: m.to }, repl));
    ch.run();
    setInfo(tx("Replaced {n}", { n: all.length }));
  };

  const headings: { level: number; text: string; pos: number }[] = [];
  if (outline)
    editor.state.doc.descendants((n, pos) => {
      if (n.type.name === "heading") headings.push({ level: n.attrs.level as number, text: n.textContent, pos });
    });

  const print = () => {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    const d = f.contentDocument!;
    d.open();
    d.write(
      `<!doctype html><title>${name}</title><style>@page{size:${pageSize}${landscape ? " landscape" : ""};margin:${margin}in}body{font:11pt/1.5 Calibri,Arial,sans-serif;color:#000}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}img{max-width:100%}hr.page-break{break-after:page;border:0}blockquote{border-left:3px solid #999;margin-left:0;padding-left:12px}</style>${editor.getHTML()}`,
    );
    d.close();
    f.contentWindow!.focus();
    setTimeout(() => {
      f.contentWindow!.print();
      setTimeout(() => f.remove(), 1500);
    }, 250);
  };

  const pageW = (landscape ? (pageSize === "A4" ? 1123 : 1056) : pageSize === "A4" ? 794 : 816);
  const pageH = (landscape ? (pageSize === "A4" ? 794 : 816) : pageSize === "A4" ? 1123 : 1056);
  const words = editor.storage.characterCount.words() as number;
  const chars = editor.storage.characterCount.characters() as number;

  const tabs: [Tab, string][] = [
    ["home", "Home"],
    ["insert", "Insert"],
    ["table", "Table"],
    ["layout", "Layout"],
    ["view", "View"],
  ];

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} ai={ai}>
      <style>{`
        .doc-page{background:#fff;color:#111;box-shadow:0 8px 40px rgba(0,0,0,.35);margin:0 auto;box-sizing:border-box;transform-origin:top center}
        .doc-page-body{outline:none;min-height:100%;font:11pt/1.5 Calibri,Arial,sans-serif}
        .doc-page-body h1{font-size:2em;font-weight:700;margin:.6em 0 .3em}.doc-page-body h2{font-size:1.5em;font-weight:700;margin:.6em 0 .3em}
        .doc-page-body h3{font-size:1.2em;font-weight:700;margin:.5em 0 .3em}.doc-page-body h4{font-weight:700;margin:.5em 0 .3em}
        .doc-page-body p{margin:0 0 .6em}.doc-page-body ul{list-style:disc;margin:0 0 .6em 1.5em}.doc-page-body ol{list-style:decimal;margin:0 0 .6em 1.5em}
        .doc-page-body li>p{margin:0}.doc-page-body blockquote{border-left:3px solid #aaa;margin:0 0 .6em;padding-left:14px;color:#444}
        .doc-page-body pre{background:#f3f3f6;padding:10px;border-radius:6px;font:10pt/1.4 "Courier New",monospace;margin:0 0 .6em}
        .doc-page-body code{background:#f0f0f4;padding:0 3px;border-radius:3px;font-family:"Courier New",monospace}
        .doc-page-body a{color:#0563c1;text-decoration:underline}.doc-page-body img{max-width:100%;height:auto}
        .doc-page-body img.ProseMirror-selectednode{outline:2px solid #6366f1}
        .doc-page-body table{border-collapse:collapse;table-layout:fixed;width:100%;margin:.4em 0 .8em}
        .doc-page-body td,.doc-page-body th{border:1px solid #999;padding:4px 8px;vertical-align:top;position:relative;min-width:1em}
        .doc-page-body th{background:#f0f0f4;font-weight:700;text-align:left}
        .doc-page-body .selectedCell:after{content:"";position:absolute;inset:0;background:rgba(99,102,241,.25);pointer-events:none}
        .doc-page-body .column-resize-handle{position:absolute;right:-2px;top:0;bottom:0;width:4px;background:#6366f1;pointer-events:none}
        .doc-page-body hr.page-break{border:0;border-top:2px dashed #bbb;margin:1.2em 0;position:relative;height:0}
        .doc-page-body hr.page-break:after{content:"Page break";position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#fff;padding:0 8px;font-size:10px;color:#888}
        .doc-page-body mark{padding:0 1px}
        .doc-page-body p.is-editor-empty:first-child::before{content:attr(data-placeholder);color:#aaa;float:left;height:0;pointer-events:none}
      `}</style>

      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong,transparent)]">
        <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] px-2 pt-1.5">
          {tabs.map(([k, l]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-t-lg px-3 py-1.5 text-xs font-semibold ${tab === k ? "bg-[var(--line)] text-fg" : "text-muted hover:text-fg"}`}
            >
              {tx(l)}
            </button>
          ))}
          <span className="ms-auto flex items-center gap-1 pe-1">
            <RB label="Find & replace" icon="search" active={showFind} onClick={() => setShowFind((v) => !v)} />
            <RB label="Print / save as PDF" icon="print" onClick={print} />
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-y-2 bg-[var(--line)]/40 px-1.5 py-2">
          {tab === "home" && (
            <>
              <Group title="History">
                <RB label="Undo (Ctrl+Z)" icon="undo" disabled={!editor.can().undo()} onClick={() => c().undo().run()} />
                <RB label="Redo (Ctrl+Y)" icon="redo" disabled={!editor.can().redo()} onClick={() => c().redo().run()} />
              </Group>
              <Sep />
              <Group title="Style">
                <div className="w-44">
                  <Select value={curStyle} onChange={(e) => applyStyle(e.target.value)}>
                    {STYLES.map(([v, l]) => (
                      <option key={v} value={v}>
                        {tx(l)}
                      </option>
                    ))}
                  </Select>
                </div>
              </Group>
              <Sep />
              <Group title="Font">
                <div className="w-36">
                  <Select
                    value={ts.fontFamily?.split(",")[0]?.replace(/["']/g, "").trim() || "Calibri"}
                    onChange={(e) => c().setFontFamily(e.target.value).run()}
                  >
                    {FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="w-20">
                  <Select value={curPt} onChange={(e) => c().setFontSize(`${e.target.value}pt`).run()}>
                    {(SIZES.includes(Number(curPt)) ? SIZES : [...SIZES, Number(curPt)].sort((a, b) => a - b)).map((s) => (
                      <option key={s} value={String(s)}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
                <RB label="Bold (Ctrl+B)" icon="bold" active={editor.isActive("bold")} onClick={() => c().toggleBold().run()} />
                <RB label="Italic (Ctrl+I)" icon="italic" active={editor.isActive("italic")} onClick={() => c().toggleItalic().run()} />
                <RB label="Underline (Ctrl+U)" icon="underline" active={editor.isActive("underline")} onClick={() => c().toggleUnderline().run()} />
                <RB label="Strikethrough" icon="strike" active={editor.isActive("strike")} onClick={() => c().toggleStrike().run()} />
                <RB label="Subscript" icon="sub" active={editor.isActive("subscript")} onClick={() => c().toggleSubscript().run()} />
                <RB label="Superscript" icon="sup" active={editor.isActive("superscript")} onClick={() => c().toggleSuperscript().run()} />
                <ColorBtn label="Text colour" icon="text" value={ts.color || "#111111"} onChange={(v) => c().setColor(v).run()} />
                <ColorBtn
                  label="Highlight colour"
                  icon="highlight"
                  value={(editor.getAttributes("highlight").color as string) || "#ffee00"}
                  onChange={(v) => c().setHighlight({ color: v }).run()}
                />
                <RB
                  label="Clear formatting"
                  icon="eraser"
                  onClick={() => c().unsetAllMarks().clearNodes().run()}
                />
              </Group>
              <Sep />
              <Group title="Paragraph">
                <RB label="Bulleted list" icon="ul" active={editor.isActive("bulletList")} onClick={() => c().toggleBulletList().run()} />
                <RB label="Numbered list" icon="ol" active={editor.isActive("orderedList")} onClick={() => c().toggleOrderedList().run()} />
                <RB label="Decrease indent" icon="outdent" onClick={() => c().liftListItem("listItem").run()} />
                <RB label="Increase indent" icon="indent" onClick={() => c().sinkListItem("listItem").run()} />
                <RB label="Align left" icon="alignLeft" active={editor.isActive({ textAlign: "left" })} onClick={() => c().setTextAlign("left").run()} />
                <RB label="Align centre" icon="alignCenter" active={editor.isActive({ textAlign: "center" })} onClick={() => c().setTextAlign("center").run()} />
                <RB label="Align right" icon="alignRight" active={editor.isActive({ textAlign: "right" })} onClick={() => c().setTextAlign("right").run()} />
                <RB label="Justify" icon="alignJustify" active={editor.isActive({ textAlign: "justify" })} onClick={() => c().setTextAlign("justify").run()} />
                <div className="w-28">
                  <Select
                    value={(editor.getAttributes("paragraph").lineHeight as string) || "1.5"}
                    onChange={(e) => c().setParaSpacing(e.target.value).run()}
                  >
                    {["1", "1.15", "1.5", "2", "2.5", "3"].map((v) => (
                      <option key={v} value={v}>
                        {v}×
                      </option>
                    ))}
                  </Select>
                </div>
              </Group>
            </>
          )}

          {tab === "insert" && (
            <>
              <Group title="Elements">
                <RB label="Table 3×3" icon="table" text="Table" wide onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
                <RB label="Upload image" icon="image" text="Image" wide onClick={() => fileRef.current?.click()} />
                <RB label="Image from URL" icon="link" text="Image URL" wide onClick={addImageUrl} />
                <RB label="Link" icon="link" text="Link" wide active={editor.isActive("link")} onClick={setLink} />
              </Group>
              <Sep />
              <Group title="Blocks">
                <RB label="Quote" icon="quote" text="Quote" wide active={editor.isActive("blockquote")} onClick={() => c().toggleBlockquote().run()} />
                <RB label="Code block" icon="code" text="Code" wide active={editor.isActive("codeBlock")} onClick={() => c().toggleCodeBlock().run()} />
                <RB label="Horizontal line" icon="hr" text="Line" wide onClick={() => c().setHorizontalRule().run()} />
                <RB label="Page break" icon="pagebreak" text="Page break" wide onClick={() => c().insertPageBreak().run()} />
              </Group>
              <Sep />
              <Group title="Image size">
                {[
                  ["25%", "S"],
                  ["50%", "M"],
                  ["75%", "L"],
                  ["100%", "Full"],
                ].map(([w, l]) => (
                  <RB
                    key={w}
                    label={w ? tx("Image width {w}", { w }) : "Full"}
                    text={l}
                    wide
                    disabled={!editor.isActive("image")}
                    onClick={() => c().updateAttributes("image", { width: w }).run()}
                  />
                ))}
              </Group>
            </>
          )}

          {tab === "table" && (
            <>
              <Group title="Insert">
                <RB label="Insert table" icon="table" text="Table" wide onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
                <RB label="Row above" icon="plus" text="Row above" wide disabled={!inTable} onClick={() => c().addRowBefore().run()} />
                <RB label="Row below" icon="plus" text="Row below" wide disabled={!inTable} onClick={() => c().addRowAfter().run()} />
                <RB label="Column left" icon="plus" text="Column left" wide disabled={!inTable} onClick={() => c().addColumnBefore().run()} />
                <RB label="Column right" icon="plus" text="Column right" wide disabled={!inTable} onClick={() => c().addColumnAfter().run()} />
              </Group>
              <Sep />
              <Group title="Delete">
                <RB label="Delete row" icon="minus" text="Row" wide disabled={!inTable} onClick={() => c().deleteRow().run()} />
                <RB label="Delete column" icon="minus" text="Column" wide disabled={!inTable} onClick={() => c().deleteColumn().run()} />
                <RB label="Delete table" icon="trash" text="Table" wide disabled={!inTable} onClick={() => c().deleteTable().run()} />
              </Group>
              <Sep />
              <Group title="Cells">
                <RB label="Merge cells" icon="merge" text="Merge" wide disabled={!editor.can().mergeCells()} onClick={() => c().mergeCells().run()} />
                <RB label="Split cell" icon="split" text="Split" wide disabled={!editor.can().splitCell()} onClick={() => c().splitCell().run()} />
                <RB label="Toggle header row" icon="table" text="Header" wide disabled={!inTable} onClick={() => c().toggleHeaderRow().run()} />
                <ColorBtn
                  label="Cell shading"
                  icon="palette"
                  value={(editor.getAttributes("tableCell").backgroundColor as string) || "#ffffff"}
                  onChange={(v) => c().setCellAttribute("backgroundColor", v).run()}
                />
              </Group>
            </>
          )}

          {tab === "layout" && (
            <>
              <Group title="Page">
                <div className="w-28">
                  <Select value={pageSize} onChange={(e) => setPageSize(e.target.value as "A4" | "Letter")}>
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                  </Select>
                </div>
                <div className="w-32">
                  <Select value={landscape ? "l" : "p"} onChange={(e) => setLandscape(e.target.value === "l")}>
                    <option value="p">{tx("Portrait")}</option>
                    <option value="l">{tx("Landscape")}</option>
                  </Select>
                </div>
                <div className="w-36">
                  <Select value={String(margin)} onChange={(e) => setMargin(Number(e.target.value))}>
                    <option value="0.5">{tx("Narrow margins")}</option>
                    <option value="1">{tx("Normal margins")}</option>
                    <option value="1.5">{tx("Wide margins")}</option>
                  </Select>
                </div>
              </Group>
              <Sep />
              <Group title="Header & footer (exported to DOCX)">
                <input
                  value={header}
                  onChange={(e) => setHeader(e.target.value)}
                  placeholder={tx("Header text")}
                  aria-label={tx("Header text")}
                  className="h-8 w-40 rounded-lg bg-[var(--line)] px-2 text-xs outline-none"
                />
                <input
                  value={footer}
                  onChange={(e) => setFooter(e.target.value)}
                  placeholder={tx("Footer text")}
                  aria-label={tx("Footer text")}
                  className="h-8 w-40 rounded-lg bg-[var(--line)] px-2 text-xs outline-none"
                />
                <RB label="Page numbers" icon="list" text="Page numbers" wide active={pageNumbers} onClick={() => setPageNumbers((v) => !v)} />
              </Group>
            </>
          )}

          {tab === "view" && (
            <>
              <Group title="Zoom">
                <RB label="Zoom out" icon="zoomOut" onClick={() => setZoom((z) => Math.max(50, z - 10))} />
                <span className="w-10 text-center text-xs tabular-nums">{zoom}%</span>
                <RB label="Zoom in" icon="zoomIn" onClick={() => setZoom((z) => Math.min(200, z + 10))} />
                <RB label="Reset zoom" text="100%" wide onClick={() => setZoom(100)} />
              </Group>
              <Sep />
              <Group title="Panels">
                <RB label="Document outline" icon="list" text="Outline" wide active={outline} onClick={() => setOutline((v) => !v)} />
              </Group>
            </>
          )}
        </div>

        {showFind && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] px-3 py-2">
            <input
              value={find}
              onChange={(e) => setFind(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && doFindNext(e.shiftKey ? -1 : 1)}
              placeholder={tx("Find")}
              aria-label={tx("Find")}
              className="h-8 w-40 rounded-lg bg-[var(--line)] px-2 text-xs outline-none"
            />
            <input
              value={repl}
              onChange={(e) => setRepl(e.target.value)}
              placeholder={tx("Replace with")}
              aria-label={tx("Replace with")}
              className="h-8 w-40 rounded-lg bg-[var(--line)] px-2 text-xs outline-none"
            />
            <RB label="Previous" icon="chevL" onClick={() => doFindNext(-1)} />
            <RB label="Next" icon="chevR" onClick={() => doFindNext(1)} />
            <RB label="Replace" text="Replace" wide onClick={replaceOne} />
            <RB label="Replace all" text="Replace all" wide onClick={replaceAll} />
            <RB label="Match case" text="Aa" active={matchCase} onClick={() => setMatchCase((v) => !v)} />
          </div>
        )}
      </div>

      <div className="mt-3 flex gap-3">
        {outline && (
          <nav aria-label={tx("Outline")} className="hidden max-h-[62vh] w-52 shrink-0 overflow-auto rounded-2xl border border-[var(--line)] p-2 text-xs sm:block">
            {headings.length === 0 && <p className="p-2 text-subtle">{tx("Add headings to build an outline.")}</p>}
            {headings.map((h) => (
              <button
                key={h.pos}
                type="button"
                onClick={() => editor.chain().focus().setTextSelection(h.pos + 1).scrollIntoView().run()}
                className="block w-full truncate rounded-lg px-2 py-1 text-start hover:bg-[var(--line)]"
                style={{ paddingInlineStart: 8 + (h.level - 1) * 12 }}
              >
                {h.text || "(empty)"}
              </button>
            ))}
          </nav>
        )}
        <div className="h-[62vh] min-w-0 flex-1 overflow-auto rounded-2xl bg-[#6b7280]/30 p-4">
          <div
            className="doc-page"
            style={{
              width: pageW,
              minHeight: pageH,
              padding: margin * 96,
              zoom: zoom / 100,
            }}
          >
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
        <span>{words}{" "}{tx("words")}</span>
        <span>{chars}{" "}{tx("characters")}</span>
        <span>
          {pageSize} · {landscape ? "landscape" : "portrait"}
        </span>
        {info && <span>{info}</span>}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) await insertImage(f);
        }}
      />
    </EditorFrame>
  );
}
