"use client";

import { useEffect, useState } from "react";
import { Button, Input } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { slugify, slugProblem } from "@/lib/sites/config";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { SiteCard } from "../../sites/site-card";
import { sitesApi, type SiteRow, type SitesList } from "../../sites/sites-client";

type Auth = "checking" | "off" | "out" | "in";

const MEMORY = "sft-site-for:";

function titleOf(html: string): string {
  return new DOMParser().parseFromString(html, "text/html").title.trim();
}

/** Publish the page being edited to its own address. Needs an account; everything else in the editor does not. */
export function PublishDialog({ name, getHtml, onClose }: { name: string; getHtml: () => string; onClose: () => void }) {
  const tx = useTx();
  const [auth, setAuth] = useState<Auth>("checking");
  const [data, setData] = useState<SitesList | null>(null);
  const [target, setTarget] = useState<string>("new");
  const [slug, setSlug] = useState(() => slugify(name));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let off = false;
    const sb = getSupabaseBrowser();
    const finish = (a: Auth) => !off && setAuth(a);
    if (!sb) {
      finish("off");
      return;
    }
    sb.auth.getUser().then(async ({ data: u }) => {
      if (!u.user) return finish("out");
      try {
        const list = await sitesApi.list();
        if (off) return;
        setData(list);
        const remembered = localStorage.getItem(MEMORY + name);
        const hit = list.sites.find((s) => s.id === remembered);
        if (hit) {
          setTarget(hit.id);
          setSlug(hit.slug);
        }
        finish("in");
      } catch {
        finish("in");
        setError(tx("Could not load your websites. Try again in a moment."));
      }
    });
    return () => {
      off = true;
    };
    // tick re-runs the check after the person signs in on the other tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, tick]);

  const problem = slugProblem(slug);
  const root = data?.rootDomain || "localhost";
  const current = data?.sites.find((s) => s.id === target);

  const publish = async () => {
    setBusy(true);
    setError(null);
    try {
      const html = getHtml();
      const { site } = await sitesApi.publish({ id: target === "new" ? undefined : target, name: name.replace(/\.[^.]+$/, ""), slug, title: titleOf(html), html });
      localStorage.setItem(MEMORY + name, site.id);
      const fresh = await sitesApi.list();
      setData(fresh);
      setTarget(site.id);
      setDone(site.id);
    } catch (e) {
      setError(tx(e instanceof Error ? e.message : "Something went wrong."));
    } finally {
      setBusy(false);
    }
  };

  const published = data?.sites.find((s) => s.id === done);
  const update = (s: SiteRow) => setData((d) => d && { ...d, sites: d.sites.map((x) => (x.id === s.id ? s : x)) });

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={tx("Publish website")}>
      <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--surface-strong,#16172b)] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{tx("Publish website")}</h2>
            <p className="text-xs text-muted">{tx("Get a free link anyone can open, and connect your own domain if you have one.")}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose}>
            {tx("Close")}
          </Button>
        </div>

        {auth === "checking" && <p className="text-sm text-subtle">{tx("Loading…")}</p>}
        {auth === "off" && <p className="text-sm text-muted">{tx("Accounts are not set up on this server.")}</p>}
        {auth === "out" && (
          <div className="space-y-3 rounded-2xl border border-[var(--line)] p-4 text-sm">
            <p>{tx("Everything in the editor works without an account. Publishing needs a free one so the site stays yours.")}</p>
            <div className="flex flex-wrap gap-2">
              <a href="/login" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-xl bg-[var(--accent)] px-4 text-sm font-medium text-white">
                {tx("Sign in (opens a new tab)")}
              </a>
              <Button variant="secondary" onClick={() => { setAuth("checking"); setTick((n) => n + 1); }}>
                {tx("I've signed in")}
              </Button>
            </div>
            <p className="text-xs text-muted">{tx("Your page stays open here, nothing is lost.")}</p>
          </div>
        )}

        {auth === "in" && data && (
          <>
            {data.sites.length > 0 && (
              <label className="block space-y-1 text-xs">
                <span className="font-medium">{tx("Where to publish")}</span>
                <select
                  className="h-10 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 text-sm"
                  value={target}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    setDone(null);
                    const s = data.sites.find((x) => x.id === e.target.value);
                    setSlug(s ? s.slug : slugify(name));
                  }}
                >
                  <option value="new">{tx("A new website")}</option>
                  {data.sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {tx("Update")} {s.title || s.name} ({s.slug})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block space-y-1 text-xs">
              <span className="font-medium">{tx("Website address")}</span>
              <span className="flex items-center gap-2">
                <Input value={slug} onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")); setDone(null); }} aria-invalid={Boolean(problem)} autoCapitalize="none" spellCheck={false} />
                <span className="shrink-0 text-muted">.{root}</span>
              </span>
              {problem && slug.length > 0 && <span className="text-red-400">{tx("Use 3 to 40 letters, numbers or hyphens. Some words are reserved.")}</span>}
            </label>
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            <Button className="w-full" loading={busy} disabled={Boolean(problem)} onClick={() => void publish()}>
              {tx(target === "new" ? "Publish" : "Publish update")}
            </Button>
            {published && (
              <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-300">
                {tx("Your website is live.")}{" "}
                <a href={published.url} target="_blank" rel="noreferrer" className="font-medium underline">
                  {published.url.replace(/^https?:\/\//, "")}
                </a>
              </p>
            )}
            {(published ?? current) && <SiteCard key={(published ?? current)!.id} site={(published ?? current)!} domainsEnabled={data.domainsEnabled} onChange={update} onDelete={() => { setData((d) => d && { ...d, sites: d.sites.filter((x) => x.id !== target) }); setTarget("new"); setDone(null); }} defaultOpen={Boolean(published)} />}
          </>
        )}
      </div>
    </div>
  );
}
