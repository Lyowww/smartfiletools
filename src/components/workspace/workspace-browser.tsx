"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Input, Notice, Select } from "@/components/ui/primitives";
import { useRouter } from "next/navigation";
import { downloadBlob } from "@/lib/core/download";
import { formatBytes } from "@/lib/core/files";
import { fmt } from "@/i18n/dictionaries";
import { LocalLink, useLocale } from "@/i18n/provider";
import { NEW_FILE_TYPES, capabilityFor } from "@/lib/workspace/registry";
import { makeNew, type NewType } from "@/lib/workspace/templates";
import * as store from "@/lib/workspace/store";
import type { WsFile } from "@/lib/workspace/store";
import { FileBadge } from "./file-badge";
import { Icon } from "@/components/ui/icon";
import { useFileDrop } from "@/components/ui/use-file-drop";
import { useWs } from "./strings";

type View = "all" | "recent" | "starred" | "trash";
type Sort = "updated" | "name" | "size" | "type";

export function WorkspaceBrowser() {
  const w = useWs();
  const router = useRouter();
  const locale = useLocale();
  const [files, setFiles] = useState<WsFile[] | null>(null);
  const [view, setView] = useState<View>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("updated");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [used, setUsed] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      const all = await store.listFiles();
      setFiles(all);
      setUsed(await store.usage());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Storage error");
      setFiles([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };

  const add = async (list: File[]) => {
    setInfo(null);
    await run(async () => {
      for (const f of list) {
        const d = await store.inspect(f, f.name);
        const nf = await store.addFile(f, f.name, d);
        if (d.mismatch)
          setInfo(
            fmt(nf.ext === "bin" ? w.binary : w.mismatch, {
              name: f.name,
              ext: nf.ext.toUpperCase(),
            }),
          );
      }
    });
  };

  const dragging = useFileDrop(root, (list) => void add(list));

  const create = (type: NewType) =>
    run(async () => {
      setMenu(false);
      const name = `${w.untitled}.${type}`;
      const f = await store.addFile(await makeNew(type, w.untitled), name);
      router.push(`/${locale}/workspace/${f.id}`);
    });

  const shown = useMemo(() => {
    let l = (files ?? []).filter((f) =>
      view === "trash" ? f.trashed : !f.trashed,
    );
    if (view === "starred") l = l.filter((f) => f.starred);
    const s = q.trim().toLowerCase();
    if (s) l = l.filter((f) => f.name.toLowerCase().includes(s));
    const by: Record<Sort, (a: WsFile, b: WsFile) => number> = {
      updated: (a, b) => b.updatedAt - a.updatedAt,
      name: (a, b) => a.name.localeCompare(b.name),
      size: (a, b) => b.size - a.size,
      type: (a, b) =>
        a.ext.localeCompare(b.ext) || a.name.localeCompare(b.name),
    };
    if (view === "recent")
      return [...l].sort((a, b) => b.openedAt - a.openedAt).slice(0, 20);
    return [...l].sort(by[sort]);
  }, [files, view, q, sort]);

  const download = async (f: WsFile) => {
    const b = await store.getBlob(f.id, f.rev);
    if (b) downloadBlob(b, f.name);
  };

  const when = (t: number) =>
    new Date(t).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  const tabs: { id: View; label: string }[] = [
    { id: "all", label: w.all },
    { id: "recent", label: w.recent },
    { id: "starred", label: w.starred },
    { id: "trash", label: w.trash },
  ];
  const newItems: { type: NewType; label: string }[] = [
    { type: "docx", label: w.doc },
    { type: "xlsx", label: w.sheet },
    { type: "pptx", label: w.slides },
    { type: "txt", label: w.text },
    { type: "md", label: w.markdown },
    { type: "json", label: w.json },
    { type: "csv", label: w.csv },
    { type: "html", label: w.html },
  ];
  void NEW_FILE_TYPES;

  return (
    <div
      className="space-y-5"
      ref={root}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{w.title}</h1>
          <p className="text-muted">{w.sub}</p>
        </header>
        <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
            <Button
              icon="plus"
              onClick={() => setMenu((m) => !m)}
              aria-expanded={menu}
              aria-haspopup="menu"
            >
              {w.newFile}
            </Button>
            {menu && (
              <div
                role="menu"
                className="menu-surface absolute right-0 top-full z-30 mt-2 w-56 rounded-2xl p-1.5"
              >
                {newItems.map((n) => (
                  <button
                    key={n.type}
                    role="menuitem"
                    onClick={() => create(n.type)}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-accent-soft"
                  >
                    <FileBadge ext={n.type} className="size-8" /> {n.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            variant="secondary"
            icon="upload"
            onClick={() => input.current?.click()}
          >
            {w.upload}
          </Button>
          <input
            ref={input}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              void add([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {newItems.slice(0, 4).map((n) => (
          <li key={n.type}>
            <button
              type="button"
              onClick={() => create(n.type)}
              className="glass flex w-full items-center gap-3 rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5"
            >
              <FileBadge ext={n.type} className="size-10" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{n.label}</span>
                <span className="block text-xs text-subtle uppercase">.{n.type}</span>
              </span>
              <Icon name="plus" className="ml-auto size-4 shrink-0 text-subtle" />
            </button>
          </li>
        ))}
      </ul>

      {/* One row on wide screens: tabs, then search filling the space, sort and layout. */}
      <div className="glass-strong flex flex-col gap-2 rounded-2xl p-2 lg:flex-row lg:items-center">
        <div className="flex gap-1 rounded-xl bg-[var(--line)] p-1" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={view === t.id}
              onClick={() => setView(t.id)}
              className={`min-h-9 flex-1 rounded-lg px-2 text-sm font-medium whitespace-nowrap transition sm:px-4 lg:flex-none ${view === t.id ? "bg-grad" : "text-muted hover:text-fg"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:flex-1 lg:flex-nowrap lg:justify-end">
          <div className="w-full min-w-0 sm:w-auto sm:flex-1 lg:max-w-72">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={w.search}
              aria-label={w.search}
            />
          </div>
          <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
            <Select
              id="ws-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              <option value="updated">{w.sortUpdated}</option>
              <option value="name">{w.sortName}</option>
              <option value="size">{w.sortSize}</option>
              <option value="type">{w.sortType}</option>
            </Select>
          </div>
          <div
            className="inline-flex shrink-0 rounded-xl bg-[var(--line)] p-1"
            role="group"
          >
            {(["grid", "list"] as const).map((l) => (
              <button
                key={l}
                aria-pressed={layout === l}
                onClick={() => setLayout(l)}
                className={`min-h-9 rounded-lg px-3 text-sm ${layout === l ? "bg-grad" : "text-muted"}`}
              >
                {l === "grid" ? w.grid : w.list}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {info && <Notice tone="info">{info}</Notice>}
      {dragging && (
        <div className="glass-strong grid h-28 place-items-center rounded-3xl text-muted">
          {w.drop}
        </div>
      )}

      {files === null ? (
        <p className="py-16 text-center text-muted">…</p>
      ) : shown.length === 0 ? (
        <div className="glass grid place-items-center gap-1 rounded-3xl px-6 py-16 text-center">
          <p className="font-medium">
            {q ? w.noMatch : view === "trash" ? w.emptyTrash : w.empty}
          </p>
          {!q && view !== "trash" && (
            <p className="text-sm text-muted">{w.emptyHint}</p>
          )}
        </div>
      ) : (
        <ul
          className={
            layout === "grid"
              ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              : "glass divide-y divide-[var(--line)] rounded-2xl"
          }
        >
          {shown.map((f) => (
            <li
              key={f.id}
              className={
                layout === "grid"
                  ? "glass flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl p-3"
                  : "flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5"
              }
            >
              <FileBadge ext={f.ext} />
              <div className={`min-w-0 flex-1 ${layout === "list" ? "basis-40" : ""}`}>
                {renaming === f.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const v = new FormData(e.currentTarget).get(
                        "n",
                      ) as string;
                      setRenaming(null);
                      if (v.trim()) void run(() => store.rename(f.id, v));
                    }}
                  >
                    <Input
                      name="n"
                      defaultValue={f.name}
                      autoFocus
                      onBlur={() => setRenaming(null)}
                      aria-label={w.rename}
                      className="h-9"
                    />
                  </form>
                ) : view === "trash" ? (
                  <p className="truncate text-sm font-medium">{f.name}</p>
                ) : (
                  <LocalLink
                    href={`/workspace/${f.id}`}
                    className="block truncate text-sm font-medium hover:text-accent"
                  >
                    {f.name}
                  </LocalLink>
                )}
                <p className="truncate text-xs text-subtle">
                  {formatBytes(f.size)} · {capabilityFor(f.ext).label} ·{" "}
                  {fmt(w.modified, { when: when(f.updatedAt) })}
                </p>
              </div>
              <div className={`flex shrink-0 justify-end ${layout === "grid" ? "w-full" : "ml-auto"}`}>
                {view === "trash" ? (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => run(() => store.setTrashed(f.id, false))}
                    >
                      {w.restore}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="trash"
                      aria-label={w.deleteForever}
                      title={w.deleteForever}
                      onClick={() =>
                        confirm(fmt(w.confirmDelete, { name: f.name })) &&
                        run(() => store.deleteForever(f.id))
                      }
                    />
                  </>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="check"
                      aria-pressed={f.starred}
                      aria-label={f.starred ? w.unstar : w.star}
                      title={f.starred ? w.unstar : w.star}
                      className={f.starred ? "text-accent" : ""}
                      onClick={() =>
                        run(() => store.setStarred(f.id, !f.starred))
                      }
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="edit"
                      aria-label={w.rename}
                      title={w.rename}
                      onClick={() => setRenaming(f.id)}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="copy"
                      aria-label={w.duplicate}
                      title={w.duplicate}
                      onClick={() => run(() => store.duplicate(f.id))}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="download"
                      aria-label={w.download}
                      title={w.download}
                      onClick={() => run(() => download(f))}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="trash"
                      aria-label={w.toTrash}
                      title={w.toTrash}
                      onClick={() => run(() => store.setTrashed(f.id, true))}
                    />
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-subtle">
        {fmt(w.storage, { size: formatBytes(used) })} · {w.localNote}
      </p>
    </div>
  );
}
