"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/components/ui/primitives";
import { fmt } from "@/i18n/dictionaries";
import { downloadBlob } from "@/lib/core/download";
import { safeName } from "@/lib/workspace/registry";
import { useWs } from "./strings";
import { Icon } from "@/components/ui/icon";

const MAX_LIST = 300;

/** Read-only viewers for formats that have no editor: media playback and a safe archive listing. */
export function Viewer({
  ext,
  name,
  blob,
}: {
  ext: string;
  name: string;
  blob: Blob;
}) {
  const w = useWs();
  const [url, setUrl] = useState<string | null>(null);
  const [entries, setEntries] = useState<
    { name: string; size: number }[] | null
  >(null);
  const media = ["mp3", "wav", "ogg", "m4a"].includes(ext)
    ? "audio"
    : ["mp4", "webm", "mov"].includes(ext)
      ? "video"
      : null;

  useEffect(() => {
    if (!media) return;
    const u = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob, media]);

  useEffect(() => {
    if (ext !== "zip") return;
    let alive = true;
    import("jszip")
      .then(async ({ default: JSZip }) => {
        const z = await JSZip.loadAsync(blob);
        const list = Object.values(z.files)
          .filter((f) => !f.dir)
          .slice(0, MAX_LIST)
          .map((f) => ({
            name: f.name,
            size:
              (f as unknown as { _data?: { uncompressedSize?: number } })._data
                ?.uncompressedSize ?? 0,
          }));
        if (alive) setEntries(list);
      })
      .catch(() => alive && setEntries([]));
    return () => {
      alive = false;
    };
  }, [blob, ext]);

  /** Downloads one file out of the archive. Names are flattened so nothing can write outside the download folder. */
  const extract = async (path: string) => {
    const { default: JSZip } = await import("jszip");
    const data = await (await JSZip.loadAsync(blob)).file(path)?.async("blob");
    if (data) downloadBlob(data, safeName(path.split("/").pop() ?? "file"));
  };

  if (media === "audio" && url)
    return <audio controls src={url} className="w-full" aria-label={name} />;
  if (media === "video" && url)
    return (
      <video
        controls
        src={url}
        className="max-h-[70vh] w-full rounded-2xl bg-black"
        aria-label={name}
      />
    );
  if (ext === "zip") {
    return entries === null ? (
      <p className="text-muted">…</p>
    ) : (
      <div className="space-y-2">
        <p className="text-sm text-muted">
          {fmt(w.entries, { n: entries.length })}
        </p>
        <ul className="glass max-h-[60vh] divide-y divide-[var(--line)] overflow-auto rounded-2xl text-sm">
          {entries.map((e, i) => (
            <li key={i}>
              <button type="button" onClick={() => void extract(e.name)} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-accent-soft">
                <Icon name="download" className="size-4 shrink-0 text-accent" />
                <span className="truncate">{e.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {entries.length >= MAX_LIST && (
          <p className="text-xs text-subtle">
            {fmt(w.moreEntries, { n: MAX_LIST })}
          </p>
        )}
      </div>
    );
  }
  return (
    <Notice tone="info" title={w.noEditor}>
      {w.noEditorBody}
    </Notice>
  );
}
