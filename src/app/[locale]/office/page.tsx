import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GlassCard, Notice } from "@/components/ui/primitives";
import { LocalLink } from "@/i18n/provider";
import { FLAGS } from "@/config/flags";

export const metadata: Metadata = { title: "Office Workspace", robots: { index: false } };

/**
 * Flagged off by default. When enabled, documents open in ONLYOFFICE Docs (a separately hosted
 * Document Server) via /api/office/config. This is not Microsoft Office.
 */
export default function OfficePage() {
  if (!FLAGS.office) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Office Workspace</h1>
      <Notice tone="info" title="Powered by ONLYOFFICE Docs">
        DOCX, XLSX and PPTX files open in ONLYOFFICE, an open-source editor compatible with Microsoft Office formats. It is not Microsoft Office.
      </Notice>
      <GlassCard className="p-6 text-muted">
        Open a saved .docx, .xlsx or .pptx from your <LocalLink className="text-accent underline" href="/dashboard">dashboard</LocalLink> to edit it.
      </GlassCard>
    </div>
  );
}
