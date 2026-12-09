"use client";

import { useState } from "react";
import { Badge, Button } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { DomainManager } from "./domain-manager";
import { sitesApi, type DomainRow, type SiteRow } from "./sites-client";

/** One published website: its address, take offline / delete, and its custom domains. */
export function SiteCard({
  site,
  domainsEnabled,
  onChange,
  onDelete,
  defaultOpen,
}: {
  site: SiteRow;
  domainsEnabled: boolean;
  onChange: (site: SiteRow) => void;
  onDelete: () => void;
  defaultOpen?: boolean;
}) {
  const tx = useTx();
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [busy, setBusy] = useState<"toggle" | "delete" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guard = async (kind: "toggle" | "delete", fn: () => Promise<void>) => {
    setBusy(kind);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(tx(e instanceof Error ? e.message : "Something went wrong."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--line)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{site.title || site.name}</p>
          <a href={site.url} target="_blank" rel="noreferrer" className="block truncate text-sm text-[var(--accent)] underline">
            {site.url.replace(/^https?:\/\//, "")}
          </a>
        </div>
        <Badge tone={site.published ? "success" : "neutral"}>{tx(site.published ? "Online" : "Offline")}</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            void navigator.clipboard?.writeText(site.url).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            });
          }}
        >
          {tx(copied ? "Copied" : "Copy link")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {tx("Domains")} {site.domains.length > 0 ? `(${site.domains.length})` : ""}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          loading={busy === "toggle"}
          onClick={() =>
            void guard("toggle", async () => {
              await sitesApi.setPublished(site.id, !site.published);
              onChange({ ...site, published: !site.published });
            })
          }
        >
          {tx(site.published ? "Take offline" : "Put online")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          loading={busy === "delete"}
          onClick={() => {
            if (!window.confirm(tx("Delete “{name}” and disconnect its domains? This can't be undone.", { name: site.title || site.name }))) return;
            void guard("delete", async () => {
              await sitesApi.remove(site.id);
              onDelete();
            });
          }}
        >
          {tx("Delete")}
        </Button>
      </div>
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
      {open && <DomainManager site={site} enabled={domainsEnabled} onChange={(domains: DomainRow[]) => onChange({ ...site, domains })} />}
    </div>
  );
}
