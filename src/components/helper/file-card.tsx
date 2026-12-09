"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { Locale } from "@/i18n/config";
import { LocalLink } from "@/i18n/provider";
import { formatBytes } from "@/lib/core/files";
import { pairSlug } from "@/lib/convert/pairs";
import { FORMAT_INFO } from "@/lib/convert/registry";
import { placeById } from "@/lib/helper/catalog";
import { correctedName, type FileAdvice } from "@/lib/helper/file-advice";
import { setHandoff } from "@/lib/helper/file-handoff";
import * as store from "@/lib/workspace/store";
import type { Detection } from "@/lib/workspace/registry";

export interface FileText {
  openEdit: string;
  openView: string;
  tools: string;
  convert: string;
  fixed: string;
  local: string;
  legacy: string;
  archive: string;
  unsupported: string;
  openFail: string;
}

export interface HelperFile {
  file: File;
  detection: Detection;
  advice: FileAdvice;
}

const chip = "rounded-full border border-[var(--line)] bg-[var(--glass-a)] px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent-soft";

/** What Fily shows after someone gives it a file: what it really is, and one tap to open or use it. */
export function FileCard({ item, text, locale, onLeave }: { item: HelperFile; text: FileText; locale: Locale; onLeave: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const { file, detection, advice } = item;
  const name = correctedName(file.name, detection);
  // Tools check the extension, so they get the file under the name its content calls for.
  const forTool = name === file.name ? file : new File([file], name, { type: file.type, lastModified: file.lastModified });

  async function openInWorkspace() {
    setError("");
    try {
      const saved = await store.addFile(file, file.name, detection);
      onLeave();
      router.push(`/${locale}/workspace/${saved.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : text.openFail);
    }
  }

  const note = advice.note ? text[advice.note] : "";

  return (
    <div className="space-y-2.5 rounded-2xl border border-[var(--line)] bg-[var(--glass-a)] p-3">
      <div className="flex items-center gap-2.5">
        <span className="bg-grad grid size-9 shrink-0 place-items-center rounded-xl">
          <Icon name="text" className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="text-xs text-muted">
            {advice.label} · {formatBytes(file.size)}
          </p>
        </div>
      </div>

      {advice.mismatch && advice.ext !== "bin" && <p className="text-xs text-muted">{text.fixed.replace("{type}", advice.label)}</p>}
      {note && <p className="text-xs text-muted">{note}</p>}

      {advice.open && (
        <button type="button" onClick={() => void openInWorkspace()} className="flex w-full items-center justify-between gap-2 rounded-xl bg-accent px-3.5 py-2.5 font-semibold text-accent-fg">
          {advice.open === "edit" ? text.openEdit : text.openView}
          <Icon name="arrow-right" className="size-4" />
        </button>
      )}

      {advice.tools.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted">{text.tools}</p>
          <div className="flex flex-wrap gap-1.5">
            {advice.tools.map((id) => {
              const place = placeById(id);
              return (
                place && (
                  <LocalLink
                    key={id}
                    href={place.href}
                    onClick={() => {
                      setHandoff(forTool, place.href);
                      onLeave();
                    }}
                    className={chip}
                  >
                    {place.name[locale]}
                  </LocalLink>
                )
              );
            })}
          </div>
        </div>
      )}

      {advice.converts.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted">{text.convert}</p>
          <div className="flex flex-wrap gap-1.5">
            {advice.converts.map((to) => {
              const from = advice.ext === "jpeg" ? "jpg" : advice.ext;
              const href = `/convert/${pairSlug(from as never, to)}`;
              return (
                <LocalLink
                  key={to}
                  href={href}
                  onClick={() => {
                    setHandoff(forTool, href);
                    onLeave();
                  }}
                  className={chip}
                >
                  → {FORMAT_INFO[to].label}
                </LocalLink>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-[11px] text-subtle">{text.local}</p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
