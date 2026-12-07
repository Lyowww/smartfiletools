"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Notice } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";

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
}: {
  title: string;
  children: ReactNode;
  onSave: () => Promise<void>;
  onClose: () => void;
  canSave?: boolean;
  hint?: string;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/55 p-3 backdrop-blur-sm"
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
        <div className="min-h-0 flex-1 overflow-auto px-5 pb-3">{children}</div>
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
