"use client";

import { trackEvent } from "@/components/layout/analytics";
import { ShareButton } from "./share-button";
import { moveItems } from "@/lib/core/reorder";
import { useSortable } from "./use-sortable";
import { useCallback, useEffect, useRef, useState } from "react";
import { OutputPreview } from "./output-preview";
import { OutputEditor, editKind } from "./output-editor";
import { Icon } from "@/components/ui/icon";
import {
  Button,
  GlassCard,
  Notice,
  Progress,
} from "@/components/ui/primitives";
import { downloadBlob } from "@/lib/core/download";
import { formatBytes } from "@/lib/core/files";
import { recordActivity } from "@/lib/core/history";
import { trackFileProcessed } from "@/lib/gtag";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { useT } from "@/i18n/provider";

export interface OutputFile {
  name: string;
  blob: Blob;
}

export type JobState =
  | { status: "idle" }
  | { status: "running"; progress?: number; label?: string }
  | { status: "done"; outputs: OutputFile[]; message?: string }
  | { status: "error"; message: string };

/** Uniform async job state for every tool: idle → running → done | error. */
export function useJob(tool: string) {
  const t = useT();
  const [state, setState] = useState<JobState>({ status: "idle" });

  const run = useCallback(
    async (
      label: string,
      work: (
        progress: (p: number, label?: string) => void,
      ) => Promise<{ outputs: OutputFile[]; message?: string }>,
      fileName?: string,
    ) => {
      setState({ status: "running", label });
      try {
        const res = await work((p, l) =>
          setState({ status: "running", progress: p, label: l ?? label }),
        );
        setState({ status: "done", ...res });
        recordActivity({ tool, label, fileName });
        if (res.outputs.length) trackFileProcessed(tool);
      } catch (err) {
        setState({
          status: "error",
          message: localizeMessage(
            err instanceof Error ? err.message : "Something went wrong.",
            t,
          ),
        });
      }
    },
    [tool, t],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);
  return { state, run, reset, busy: state.status === "running" };
}

export function JobStatus({
  state,
  onReset,
}: {
  state: JobState;
  onReset?: () => void;
}) {
  const t = useT();
  if (state.status === "idle") return null;
  if (state.status === "running") {
    return (
      <GlassCard className="space-y-3 p-5" aria-live="polite">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Icon name="spinner" className="size-4 animate-spin text-accent" />{" "}
          {state.label ?? t.ui.working}
        </p>
        {state.progress !== undefined && <Progress value={state.progress} />}
      </GlassCard>
    );
  }
  if (state.status === "error") {
    return (
      <Notice tone="error" title={t.ui.failed}>
        {state.message}
      </Notice>
    );
  }
  return (
    <Results
      outputs={state.outputs}
      message={state.message}
      onReset={onReset}
    />
  );
}

export function Results({
  outputs,
  message,
  onReset,
}: {
  outputs: OutputFile[];
  message?: string;
  onReset?: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [edited, setEdited] = useState<Record<string, OutputFile>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const files = outputs.map((o) => edited[o.name] ?? o);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    trackEvent("tool_used", { page: location.pathname });
    trackEvent("file_processed", { page: location.pathname, files: outputs.length });
    // Once per finished job: the results screen mounts when the job completes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="scroll-mt-24">
      <GlassCard
        strong
        className="animate-fade-up space-y-4 p-5"
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 font-medium">
              <Icon name="check" className="size-5 text-success" /> {t.ui.done}
            </p>
            {message && <p className="mt-1 text-sm text-muted">{message}</p>}
          </div>
          <div className="flex shrink-0 gap-1">
            <ShareButton />
            {onReset && (
              <Button variant="ghost" size="sm" onClick={onReset}>
                {t.ui.startOver}
              </Button>
            )}
          </div>
        </div>
        <ul className="divide-y divide-[var(--line)]">
          {outputs.map((orig, idx) => {
            const o = files[idx]!;
            const kind = editKind(o.name);
            return (
              <li key={orig.name} className="py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-sm">
                    {o.name}{" "}
                    <span className="text-subtle">
                      · {formatBytes(o.blob.size)}
                    </span>
                    {edited[orig.name] && (
                      <span className="ml-2 text-xs text-accent">
                        {t.ui.edit.edited}
                      </span>
                    )}
                  </span>
                  <div className="flex shrink-0 gap-2">
                    {kind && (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon="edit"
                        onClick={() => setEditing(orig.name)}
                      >
                        {t.ui.edit.edit}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      icon="download"
                      onClick={() => downloadBlob(o.blob, o.name)}
                    >
                      {t.ui.download}
                    </Button>
                  </div>
                </div>
                <OutputPreview
                  name={o.name}
                  blob={o.blob}
                  defaultOpen={outputs.length <= 3}
                />
                {editing === orig.name && kind && (
                  <OutputEditor
                    kind={kind}
                    name={o.name}
                    blob={o.blob}
                    onClose={() => setEditing(null)}
                    onDone={(blob, name) => {
                      setEdited((m) => ({
                        ...m,
                        [orig.name]: { name: name ?? o.name, blob },
                      }));
                      setEditing(null);
                    }}
                  />
                )}
              </li>
            );
          })}
        </ul>
        {outputs.length > 1 && (
          <Button
            icon="download"
            onClick={() => {
              files.forEach((o, i) =>
                setTimeout(() => downloadBlob(o.blob, o.name), i * 250),
              );
            }}
          >
            {t.ui.downloadAll} ({outputs.length})
          </Button>
        )}
      </GlassCard>
    </div>
  );
}

/** Ordered file list: drag a row, or use the arrow buttons from the keyboard. */
export function FileList({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const t = useT();
  const { drag, item } = useSortable((from, to) => onChange(moveItems(files, [from], to)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...files];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  return (
    <ol className="glass divide-y divide-[var(--line)] rounded-2xl">
      {files.map((f, i) => (
        <li
          key={`${f.name}-${f.size}-${f.lastModified}-${i}`}
          {...item(i, "files")}
          className={`flex cursor-grab select-none items-center gap-2 px-3 py-2 ${drag?.from === i ? "opacity-40" : ""} ${drag && drag.over === i && drag.from !== i ? "bg-accent-soft" : ""}`}
        >
          <span aria-hidden className="text-subtle">⠿</span>
          <span className="w-6 text-center text-xs text-subtle tabular-nums">
            {i + 1}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm">{f.name}</span>
          <span className="hidden text-xs text-subtle sm:inline">
            {formatBytes(f.size)}
          </span>
          <IconBtn
            label={fmt(t.app.pdf.moveUp, { name: f.name })}
            icon="arrow-up"
            disabled={i === 0}
            onClick={() => move(i, -1)}
          />
          <IconBtn
            label={fmt(t.app.pdf.moveDown, { name: f.name })}
            icon="arrow-down"
            disabled={i === files.length - 1}
            onClick={() => move(i, 1)}
          />
          <IconBtn
            label={fmt(t.app.pdf.remove, { name: f.name })}
            icon="x"
            onClick={() => onChange(files.filter((_, k) => k !== i))}
          />
        </li>
      ))}
    </ol>
  );
}

export function IconBtn({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: "arrow-up" | "arrow-down" | "x" | "trash";
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-accent-soft hover:text-fg disabled:opacity-30"
    >
      <Icon name={icon} className="size-4" />
    </button>
  );
}
