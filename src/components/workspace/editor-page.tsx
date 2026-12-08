"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Notice } from "@/components/ui/primitives";
import {
  OutputEditor,
  type EditKind,
} from "@/components/tools/shared/output-editor";
import { InlineCtx } from "@/components/tools/shared/editors/frame";
import { downloadBlob } from "@/lib/core/download";
import { formatBytes } from "@/lib/core/files";
import { fmt } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import {
  availableTargets,
  formatFromName,
  type Format,
} from "@/lib/convert/registry";
import { capabilityFor, type Support } from "@/lib/workspace/registry";
import * as store from "@/lib/workspace/store";
import type { WsFile } from "@/lib/workspace/store";
import { FileBadge } from "./file-badge";
import { useWs } from "./strings";
import { Viewer } from "./viewer";
import { useTx } from "@/i18n/editor-strings";
import { fileWarnings } from "@/lib/workspace/file-warnings";
import { Icon } from "@/components/ui/icon";

export function EditorPage({ id }: { id: string }) {
  const w = useWs();
  const [file, setFile] = useState<WsFile | null | undefined>(undefined);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState<"saved" | "saving" | "failed">("saved");
  const [showHistory, setShowHistory] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [editName, setEditName] = useState<string | null>(null);
  const [draft, setDraft] = useState<store.Draft | null>(null);
  const [draftAt, setDraftAt] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [bump, setBump] = useState(0);
  const [warnings, setWarnings] = useState<string[]>([]);
  const tx = useTx();
  const ext = file?.ext;
  useEffect(() => {
    if (!blob || !ext) return;
    let alive = true;
    blob
      .arrayBuffer()
      .then((data) => fileWarnings(ext, data))
      .catch(() => [])
      .then((found) => alive && setWarnings(found));
    return () => {
      alive = false;
    };
  }, [blob, ext]);
  const mode = useRef<"save" | "draft">("save");

  const load = useCallback(async () => {
    const f = await store.getFile(id);
    if (!f || f.trashed) return setFile(null);
    setFile(f);
    setBlob((await store.getBlob(id, f.rev)) ?? null);
    const d = await store.getDraft(id);
    setDraft(d && d.at > f.updatedAt ? d : null);
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load().then(() => store.touchOpened(id).catch(() => {}));
  }, [load, id]);

  // Warn before leaving while edits have not reached a draft yet.
  useEffect(() => {
    if (!dirty || draftAt) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", h);
    return () => removeEventListener("beforeunload", h);
  }, [dirty, draftAt]);

  const commit = async (b: Blob, newName?: string, note?: string) => {
    if (mode.current === "draft") {
      await store.putDraft(id, b, newName);
      setDraftAt(Date.now());
      return;
    }
    setStatus("saving");
    try {
      const f = await store.saveRevision(id, b, { name: newName, note });
      setFile(f);
      setBlob(b);
      setStatus("saved");
      setDraft(null);
      setDraftAt(null);
      setDirty(false);
      await store.clearDraft(id);
    } catch (e) {
      setStatus("failed");
      throw e;
    }
  };

  const api = useMemo(
    () => ({ inline: true, mode, autosave: true, onDirty: setDirty }),
    [],
  );

  if (file === undefined)
    return <p className="py-20 text-center text-muted">…</p>;
  if (file === null || !blob)
    return (
      <div className="glass mx-auto max-w-md space-y-2 rounded-3xl p-8 text-center">
        <h1 className="text-xl font-semibold">{w.notFound}</h1>
        <p className="text-muted">{w.notFoundBody}</p>
        <LocalLink
          href="/workspace"
          className="inline-block pt-2 text-accent underline"
        >
          {w.back}
        </LocalLink>
      </div>
    );

  const cap = capabilityFor(file.ext);
  const from = formatFromName(file.name);
  const targets = from ? availableTargets(from) : [];
  const supportLabel: Record<Support, string> = {
    full: w.supportFull,
    partial: w.supportPartial,
    preview: w.supportPreview,
    unsupported: w.supportNone,
  };
  const editable = cap.editor !== "viewer";

  const exportAs = async (to: Format) => {
    setShowExport(false);
    setErr(null);
    try {
      const { convertFile } = await import("@/lib/convert/browser");
      const out = await convertFile(
        new File([blob], file.name, { type: blob.type }),
        from as Format,
        to,
      );
      out.forEach((o, i) =>
        setTimeout(() => downloadBlob(o.blob, o.name), i * 250),
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : w.convertFail);
    }
  };

  const downloadRev = async (rev: number | "orig") => {
    const b = await store.getBlob(id, rev);
    if (b) downloadBlob(b, file.name);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <LocalLink
          href="/workspace"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <Icon name="arrow-left" className="size-4" /> {w.back}
        </LocalLink>
        <FileBadge ext={file.ext} className="size-9" />
        {editName === null ? (
          <button
            className="min-w-0 truncate text-lg font-semibold hover:text-accent"
            title={w.rename}
            onClick={() => setEditName(file.name)}
          >
            {file.name}
          </button>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const n = editName.trim();
              setEditName(null);
              if (n && n !== file.name) setFile(await store.rename(id, n));
            }}
          >
            <input
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={() => setEditName(null)}
              aria-label={w.rename}
              className="h-9 rounded-lg bg-[var(--line)] px-2 text-lg font-semibold outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </form>
        )}
        <span
          role="status"
          className={`text-sm ${status === "failed" ? "text-danger" : "text-subtle"}`}
        >
          {status === "saving"
            ? w.saving
            : status === "failed"
              ? w.failed
              : dirty && draftAt
                ? `${w.draftSaved} ${new Date(draftAt).toLocaleTimeString()}`
                : dirty
                  ? w.unsaved
                  : `${w.saved} · ${fmt(w.version, { n: file.rev })}`}
        </span>
        <div className="relative ml-auto flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setShowHistory((s) => !s);
              setShowExport(false);
            }}
            aria-expanded={showHistory}
          >
            {w.history}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon="download"
            onClick={() => {
              setShowExport((s) => !s);
              setShowHistory(false);
            }}
            aria-expanded={showExport}
            aria-haspopup="menu"
          >
            {w.export}
          </Button>
          {showExport && (
            <div
              role="menu"
              className="menu-surface absolute right-0 top-full z-30 mt-2 w-64 rounded-2xl p-1.5"
            >
              <button
                role="menuitem"
                className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-accent-soft"
                onClick={() => {
                  downloadBlob(blob, file.name);
                  setShowExport(false);
                }}
              >
                {w.downloadCurrent} ({file.ext.toUpperCase()})
              </button>
              {targets.map((t) => (
                <button
                  key={t}
                  role="menuitem"
                  className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-accent-soft"
                  onClick={() => exportAs(t)}
                >
                  {fmt(w.exportAs, { fmt: t.toUpperCase() })}
                </button>
              ))}
              <button
                role="menuitem"
                className="w-full rounded-xl px-3 py-2 text-left text-sm text-muted hover:bg-accent-soft"
                onClick={() => {
                  void downloadRev("orig");
                  setShowExport(false);
                }}
              >
                {w.downloadOriginal}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <span className="rounded-full bg-[var(--line)] px-2.5 py-1">
          {supportLabel[cap.support]}
        </span>
        <span>
          {cap.label} · {formatBytes(file.size)}
        </span>
      </div>
      {cap.note && cap.support === "partial" && (
        <Notice tone="warning" title={w.noteLabel}>
          {cap.note}
        </Notice>
      )}
      {warnings.length > 0 && (
        <Notice tone="warning" title={tx("This file contains things the editor can't save")}>
          {warnings.map((name) => tx(name)).join(", ")}. {tx("Your original stays available in version history.")}
        </Notice>
      )}
      {err && <Notice tone="error">{err}</Notice>}

      {showHistory && (
        <ul className="glass divide-y divide-[var(--line)] rounded-2xl text-sm">
          {[...file.revs].reverse().map((r) => (
            <li
              key={r.rev}
              className="flex flex-wrap items-center gap-3 px-3 py-2.5"
            >
              <span className="font-medium">
                {r.rev === 0 ? w.original : fmt(w.version, { n: r.rev })}
              </span>
              {r.rev === file.rev && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                  {w.current}
                </span>
              )}
              <span className="text-subtle">
                {new Date(r.at).toLocaleString()} · {formatBytes(r.size)}
                {r.note && r.rev !== 0 ? ` · ${r.note}` : ""}
              </span>
              <span className="ml-auto flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  icon="download"
                  aria-label={w.download}
                  title={w.download}
                  onClick={() => downloadRev(r.rev)}
                />
                {r.rev !== file.rev && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      setFile(await store.restoreRevision(id, r.rev));
                      setBlob((await store.getBlob(id, r.rev)) ?? blob);
                    }}
                  >
                    {w.restoreVersion}
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {draft && (
        <Notice tone="info" title={w.draftFound}>
          <span className="flex flex-wrap items-center gap-2">
            {new Date(draft.at).toLocaleString()}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setBlob(draft.blob);
                if (draft.name) setFile({ ...file, name: draft.name });
                setDraft(null);
                setBump((b) => b + 1);
                setDirty(true);
              }}
            >
              {w.draftRestore}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                await store.clearDraft(id);
                setDraft(null);
              }}
            >
              {w.draftDiscard}
            </Button>
          </span>
        </Notice>
      )}
      {editable ? (
        <InlineCtx.Provider value={api}>
          <OutputEditor
            key={`${file.rev}-${file.name}-${bump}`}
            kind={cap.editor as EditKind}
            name={file.name}
            blob={blob}
            onClose={() => {}}
            onDone={(b, n) => commit(b, n)}
          />
        </InlineCtx.Provider>
      ) : (
        <Viewer ext={file.ext} name={file.name} blob={blob} />
      )}
    </div>
  );
}
