"use client";

import { useCallback, useEffect, useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Icon } from "@/components/ui/icon";
import { GlassCard, Notice } from "@/components/ui/primitives";
import { formatBytes, MB, safeFileName } from "@/lib/core/files";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { getEntitlements, type PlanId } from "@/lib/plans/entitlements";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { IconBtn } from "../shared/job";

interface DocRow {
  id: string;
  name: string;
  size_bytes: number;
  mime_type: string;
  storage_path: string | null;
  favorite: boolean;
  updated_at: string;
}

const BUCKET = "user-files";

/** Cloud documents for signed-in users. Access control is enforced by Supabase RLS + storage policies. */
export function SavedDocuments({ userId, plan }: { userId: string; plan: PlanId }) {
  const t = useT();
  const d0 = t.app.dash;
  const sb = getSupabaseBrowser();
  const [docs, setDocs] = useState<DocRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const maxBytes = getEntitlements(plan).maxFileMb * MB;

  const load = useCallback(async () => {
    if (!sb) return;
    const { data, error: e } = await sb.from("documents").select("id, name, size_bytes, mime_type, storage_path, favorite, updated_at").order("favorite", { ascending: false }).order("updated_at", { ascending: false }).limit(100);
    if (e) setError(d0.loadFail);
    else setDocs(data as DocRow[]);
  }, [sb, d0.loadFail]);

  useEffect(() => {
    if (!sb) return;
    let off = false;
    Promise.resolve(sb.from("documents").select("id, name, size_bytes, mime_type, storage_path, favorite, updated_at").order("favorite", { ascending: false }).order("updated_at", { ascending: false }).limit(100)).then(({ data, error: e }) => {
      if (off) return;
      if (e) setError(d0.loadFail);
      else setDocs(data as DocRow[]);
    });
    return () => {
      off = true;
    };
  }, [sb, d0.loadFail]);

  if (!sb) return null;

  async function upload(files: File[]) {
    if (!sb) return;
    setBusy(true);
    setError(null);
    try {
      for (const f of files) {
        const name = safeFileName(f.name);
        const path = `${userId}/${crypto.randomUUID()}-${name.replace(/\s+/g, "_")}`;
        const up = await sb.storage.from(BUCKET).upload(path, f, { contentType: f.type || "application/octet-stream" });
        if (up.error) throw up.error;
        const ins = await sb.from("documents").insert({ user_id: userId, name, mime_type: f.type || "application/octet-stream", size_bytes: f.size, storage_path: path });
        if (ins.error) {
          await sb.storage.from(BUCKET).remove([path]);
          throw ins.error;
        }
      }
      await load();
    } catch {
      setError(d0.uploadFail);
    } finally {
      setBusy(false);
    }
  }

  async function open(d: DocRow) {
    if (!sb || !d.storage_path) return;
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(d.storage_path, 60, { download: d.name });
    if (data?.signedUrl) window.location.assign(data.signedUrl);
  }

  async function remove(d: DocRow) {
    if (!sb || !window.confirm(fmt(d0.confirmDelete, { name: d.name }))) return;
    if (d.storage_path) await sb.storage.from(BUCKET).remove([d.storage_path]);
    await sb.from("documents").delete().eq("id", d.id);
    setDocs((cur) => cur?.filter((x) => x.id !== d.id) ?? null);
  }

  async function toggleFavorite(d: DocRow) {
    if (!sb) return;
    await sb.from("documents").update({ favorite: !d.favorite }).eq("id", d.id);
    setDocs((cur) => cur?.map((x) => (x.id === d.id ? { ...x, favorite: !x.favorite } : x)) ?? null);
  }

  return (
    <GlassCard className="space-y-4 p-5">
      <h2 className="font-semibold">{d0.saved}</h2>
      <Dropzone accept={["pdf", "image", "text", "csv", "docx", "xlsx", "pptx", "rtf"]} multiple maxBytes={maxBytes} maxFiles={10} onFiles={(f) => void upload(f)} title={busy ? d0.uploading : d0.saveFiles} hint={fmt(d0.savedHint, { size: formatBytes(maxBytes) })} />
      {error && <Notice tone="error">{error}</Notice>}
      {docs === null ? (
        <p className="text-sm text-subtle">{d0.loading}</p>
      ) : docs.length === 0 ? (
        <p className="text-sm text-muted">{d0.noDocs}</p>
      ) : (
        <ul className="divide-y divide-[var(--line)]">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-2 py-2">
              <button type="button" aria-label={d.favorite ? d0.removeFav : d0.addFav} aria-pressed={d.favorite} onClick={() => void toggleFavorite(d)} className={d.favorite ? "text-warning" : "text-subtle hover:text-fg"}>
                <svg viewBox="0 0 24 24" className="size-5" fill={d.favorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} aria-hidden>
                  <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
                </svg>
              </button>
              <button type="button" className="min-w-0 flex-1 truncate text-left text-sm hover:text-accent" onClick={() => void open(d)}>
                {d.name}
              </button>
              <span className="hidden text-xs text-subtle sm:inline">{formatBytes(d.size_bytes)}</span>
              <button type="button" aria-label={fmt(d0.download, { name: d.name })} onClick={() => void open(d)} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-accent-soft">
                <Icon name="download" className="size-4" />
              </button>
              <IconBtn label={fmt(d0.del, { name: d.name })} icon="trash" onClick={() => void remove(d)} />
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
