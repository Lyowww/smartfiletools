"use client";

import dynamic from "next/dynamic";
import type { EditorProps } from "./editors/frame";
import { CODE_EXTS } from "@/lib/workspace/code-lang";

const CodeEditor = dynamic(() => import("./editors/code-editor"), {
  ssr: false,
});
const TextEditor = dynamic(() => import("./editors/text-editor"), {
  ssr: false,
});
const GridEditor = dynamic(() => import("./editors/sheet-editor"), {
  ssr: false,
});
const SlidesEditor = dynamic(() => import("./editors/slides-editor"), {
  ssr: false,
});
const RichEditor = dynamic(() => import("./editors/rich-editor"), {
  ssr: false,
});
const DocEditor = dynamic(() => import("./editors/doc-editor"), {
  ssr: false,
});
const SiteBuilder = dynamic(() => import("./editors/site-builder"), {
  ssr: false,
});
const ImageEditor = dynamic(() => import("./editors/image-editor"), {
  ssr: false,
});
const PdfEditor = dynamic(() => import("./editors/pdf-editor"), { ssr: false });

const IMG = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "bmp",
  "avif",
  "svg",
  "ico",
]);
const TEXT = new Set([
  "txt",
  "md",
  "json",
  "xml",
  "srt",
  "vtt",
  "log",
  "yaml",
  "yml",
  "rtf",
]);

export type EditKind =
  "image" | "pdf" | "rich" | "doc" | "site" | "text" | "code" | "grid" | "slides";

export function editKind(name: string): EditKind | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (IMG.has(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "doc";
  if (ext === "html" || ext === "htm") return "site";
  if (ext === "csv" || ext === "tsv" || ext === "xlsx") return "grid";
  if (ext === "pptx") return "slides";
  if (ext === "rtf") return "text";
  if (TEXT.has(ext) || CODE_EXTS.includes(ext)) return "code";
  return null;
}

/** Opens the right editor for a generated file; calls onDone with the edited blob (and a new name if the type changed). */
export function OutputEditor(props: EditorProps & { kind: EditKind }) {
  const { kind, ...rest } = props;
  switch (kind) {
    case "image":
      return <ImageEditor {...rest} />;
    case "pdf":
      return <PdfEditor {...rest} />;
    case "doc":
      return <DocEditor {...rest} />;
    case "site":
      return <SiteBuilder {...rest} />;
    case "rich":
      return <RichEditor {...rest} />;
    case "code":
      return <CodeEditor {...rest} />;
    case "grid":
      return <GridEditor {...rest} />;
    case "slides":
      return <SlidesEditor {...rest} />;
    default:
      return <TextEditor {...rest} />;
  }
}
