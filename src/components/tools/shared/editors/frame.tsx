"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Button, Notice } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { AiBar, type AiAdapter } from "./ai-bar";

/** When true the editor renders as a page section (inside the workspace shell) instead of a modal. */
export interface InlineApi {
  inline: boolean;
  /** Set to "draft" while the frame runs an autosave so the host stores a draft instead of a revision. */
  mode: { current: "save" | "draft" };
  /** Whether the editor supports silent background saves (heavy editors opt out). */
  autosave: boolean;
  onDirty?: (dirty: boolean) => void;
}
export const InlineCtx = createContext<InlineApi | null>(null);
/** Lets canvas/third-party editors report edits so autosave and the unsaved warning work. */
export const DirtyCtx = createContext<() => void>(() => {});

export interface EditorProps {
  name: string;
  blob: Blob;
  onDone: (blob: Blob, name?: string) => void;
  onClose: () => void;
}

/** Modal shell shared by every editor: title, scrolling body, Save / Cancel with error + busy state. */
export function EditorFrame({
  title,
  children,
  onSave,
  onClose,
  canSave = true,
  hint,
  ai,
}: {
  title: string;
  children: ReactNode;
  onSave: () => Promise<void>;
  onClose: () => void;
  canSave?: boolean;
  hint?: string;
  /** Lets the user change the file by describing the change. */
  ai?: AiAdapter;
}) {
  const t = useT();
  const ctx = useContext(InlineCtx);
  const inline = !!ctx?.inline;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (inline) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose, inline]);

  const [dirty, setDirty] = useState(false);
  // Every edit bumps `edits`, which restarts the autosave debounce (so later edits are drafted too).
  const [edits, setEdits] = useState(0);
  const markDirty = () => {
    if (!ctx?.autosave) return;
    setDirty(true);
    setEdits((n) => n + 1);
    ctx.onDirty?.(true);
  };

  // Debounced autosave: runs the same save path, but the host stores it as a draft.
  useEffect(() => {
    if (!ctx || !ctx.autosave || !dirty || busy) return;
    const timer = setTimeout(async () => {
      ctx.mode.current = "draft";
      try {
        await onSave();
      } catch {
        /* a failed draft must never interrupt editing; the explicit Save still reports errors */
      } finally {
        ctx.mode.current = "save";
      }
    }, 2500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edits, dirty, busy]);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave();
      setDirty(false);
      ctx?.onDirty?.(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  if (inline) {
    return (
      <div className="sft-editing space-y-3">
        <DirtyCtx.Provider value={markDirty}>
          {ai && canSave && <AiBar adapter={ai} onChange={markDirty} />}
          <div
            onInput={markDirty}
            onChange={markDirty}
            onKeyUp={(e) =>
              e.key.length === 1 || e.key === "Backspace" || e.key === "Delete"
                ? markDirty()
                : undefined
            }
            onClick={(e) =>
              (e.target as HTMLElement).closest(
                "button,select,input[type=range],input[type=color]",
              )
                ? markDirty()
                : undefined
            }
          >
            {children}
          </div>
        </DirtyCtx.Provider>
        {hint && <p className="text-xs text-subtle">{hint}</p>}
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex justify-end">
          <Button
            icon={busy ? "spinner" : "check"}
            onClick={save}
            disabled={busy || !canSave}
          >
            {busy ? t.ui.edit.saving : t.ui.edit.save}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="sft-editing fixed inset-0 z-[80] grid place-items-center bg-black/55 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="glass-strong flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h2 className="min-w-0 truncate text-base font-semibold">{title}</h2>
          <Button
            size="sm"
            variant="ghost"
            icon="x"
            onClick={onClose}
            aria-label={t.ui.edit.cancel}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-5 pb-3">
          {ai && canSave && <AiBar adapter={ai} onChange={markDirty} />}
          {children}
        </div>
        <div className="space-y-2 px-5 py-4">
          {hint && <p className="text-xs text-subtle">{hint}</p>}
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              {t.ui.edit.cancel}
            </Button>
            <Button
              icon={busy ? "spinner" : "check"}
              onClick={save}
              disabled={busy || !canSave}
            >
              {busy ? t.ui.edit.saving : t.ui.edit.save}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToolBtn({
  label,
  onClick,
  children,
  active,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`min-h-9 min-w-9 rounded-xl px-2.5 text-sm font-medium transition disabled:opacity-40 ${active ? "bg-grad" : "bg-[var(--line)] text-muted hover:text-fg"}`}
    >
      {children}
    </button>
  );
}

export function Loading() {
  return <p className="py-10 text-center text-sm text-muted">…</p>;
}
