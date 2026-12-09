"use client";

import { useState } from "react";
import { Badge, Button, Input } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { cleanDomain, DNS_TARGETS, isApex } from "@/lib/sites/config";
import { sitesApi, type DomainRow, type SiteRow } from "./sites-client";

const TONE = { active: "success", pending: "warning", error: "danger" } as const;

function Code({ children }: { children: string }) {
  return <code className="break-all rounded bg-black/20 px-1.5 py-0.5 text-[11px]">{children}</code>;
}

/** What to set at the registrar, in the two ways Vercel supports. */
function DnsHelp({ row }: { row: DomainRow }) {
  const tx = useTx();
  const apex = isApex(row.domain);
  return (
    <div className="mt-2 space-y-2 rounded-xl border border-[var(--line)] p-3 text-xs">
      {row.verification.length > 0 && (
        <div className="space-y-1">
          <p className="font-medium">{tx("1. Prove you own it")}</p>
          {row.verification.map((v) => (
            <p key={v.domain + v.value}>
              {tx("Add a {type} record", { type: v.type })} <Code>{v.domain}</Code> → <Code>{v.value}</Code>
            </p>
          ))}
        </div>
      )}
      <div className="space-y-1">
        <p className="font-medium">{tx("Option A: point the domain (recommended)")}</p>
        {apex ? (
          <p>
            {tx("Add an A record")} <Code>@</Code> → <Code>{DNS_TARGETS.a}</Code>
          </p>
        ) : (
          <p>
            {tx("Add a CNAME record")} <Code>{row.domain.split(".")[0] ?? "www"}</Code> → <Code>{DNS_TARGETS.cname}</Code>
          </p>
        )}
      </div>
      <div className="space-y-1">
        <p className="font-medium">{tx("Option B: move the whole domain to our nameservers")}</p>
        <p>
          {tx("At your registrar, set the nameservers to")} <Code>{DNS_TARGETS.ns[0]}</Code> {tx("and")} <Code>{DNS_TARGETS.ns[1]}</Code>
        </p>
      </div>
      <p className="text-muted">{tx("DNS changes can take from a few minutes to a few hours. Press Check when you are done.")}</p>
    </div>
  );
}

/** Connect, check and remove custom domains for one site. */
export function DomainManager({ site, enabled, onChange }: { site: SiteRow; enabled: boolean; onChange: (domains: DomainRow[]) => void }) {
  const tx = useTx();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!enabled) {
    return <p className="rounded-xl border border-[var(--line)] p-3 text-xs text-muted">{tx("Custom domains aren't switched on for this server yet. The site is still available on its free address.")}</p>;
  }

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(tx(e instanceof Error ? e.message : "Something went wrong."));
    } finally {
      setBusy(null);
    }
  };

  const add = () =>
    run("add", async () => {
      const { domain } = await sitesApi.addDomain(site.id, cleanDomain(value));
      onChange([...site.domains.filter((d) => d.domain !== domain.domain), domain]);
      setValue("");
    });
  const check = () =>
    run("check", async () => {
      const { domains } = await sitesApi.checkDomains(site.id);
      onChange(domains);
    });
  const remove = (d: DomainRow) =>
    run(d.domain, async () => {
      await sitesApi.removeDomain(site.id, d.domain);
      onChange(site.domains.filter((x) => x.domain !== d.domain));
    });

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium">{tx("Your own domain")}</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) void add();
        }}
      >
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="www.mybrand.com" aria-label={tx("Your own domain")} autoCapitalize="none" spellCheck={false} />
        <Button type="submit" size="sm" loading={busy === "add"} disabled={!value.trim()}>
          {tx("Connect")}
        </Button>
      </form>
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
      <ul className="space-y-2">
        {site.domains.map((d) => (
          <li key={d.id} className="rounded-xl border border-[var(--line)] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{d.domain}</span>
              <Badge tone={TONE[d.status]}>{tx(d.status === "active" ? "Live" : d.status === "pending" ? "Waiting for DNS" : "Problem")}</Badge>
              {d.status === "active" && (
                <a className="text-xs underline" href={`https://${d.domain}`} target="_blank" rel="noreferrer">
                  {tx("Open")}
                </a>
              )}
              <Button size="sm" variant="ghost" loading={busy === d.domain} onClick={() => void remove(d)}>
                {tx("Remove")}
              </Button>
            </div>
            {d.status !== "active" && (
              <>
                {d.message && <p className="mt-1 text-xs text-muted">{tx(d.message)}</p>}
                <DnsHelp row={d} />
              </>
            )}
          </li>
        ))}
      </ul>
      {site.domains.some((d) => d.status !== "active") && (
        <Button size="sm" variant="secondary" loading={busy === "check"} onClick={() => void check()}>
          {tx("Check again")}
        </Button>
      )}
    </div>
  );
}
