"use client";

import { useEffect, useState } from "react";
import { Button, Input } from "@/components/ui/primitives";
import { Select } from "@/components/ui/select";
import { useTx } from "@/i18n/editor-strings";
import { slugify, slugProblem } from "@/lib/sites/config";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { OtpLogin } from "../../dashboard/otp-login";
import { SiteCard } from "../../sites/site-card";
import { sitesApi, type SiteRow, type SitesList } from "../../sites/sites-client";

type Auth = "checking" | "off" | "out" | "in";
type Avail = "checking" | "free" | "mine" | "taken" | "reserved" | "invalid";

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
  const [avail, setAvail] = useState<Avail>("checking");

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

  // Ask the server whether the address is free, a moment after the person stops typing.
  useEffect(() => {
    if (auth !== "in") return;
    let off = false;
    const own = data?.sites.find((x) => x.id === target);
    const timer = setTimeout(async () => {
      if (slugProblem(slug) === null && own?.slug === slug) return !off && setAvail("mine");
      try {
        const res = await fetch(`/api/sites/check?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
        const j = (await res.json()) as { status?: Avail };
        if (!off) setAvail(res.ok && j.status ? j.status : "invalid");
      } catch {
        if (!off) setAvail("checking");
      }
    }, 350);
    return () => {
      off = true;
      clearTimeout(timer);
    };
  }, [slug, auth, target, data]);

  const changeSlug = (value: string) => {
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
    setDone(null);
    setAvail("checking");
  };

  const problem = slugProblem(slug);
  const canPublish = !problem && (avail === "free" || avail === "mine");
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
            <OtpLogin onSignedIn={() => { setAuth("checking"); setTick((n) => n + 1); }} />
            <p className="text-xs text-muted">{tx("Your page stays open here, nothing is lost.")}</p>
          </div>
        )}

        {auth === "in" && data && (
          <>
            {data.sites.length > 0 && (
              <div className="space-y-1 text-xs">
                <span className="font-medium">{tx("Where to publish")}</span>
                <Select
                  label={tx("Where to publish")}
                  value={target}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    setDone(null);
                    setAvail("checking");
                    const x = data.sites.find((y) => y.id === e.target.value);
                    setSlug(x ? x.slug : slugify(name));
                  }}
                >
                  <option value="new">{tx("A new website")}</option>
                  {data.sites.map((x) => (
                    <option key={x.id} value={x.id}>
                      {`${x.title || x.name} · ${x.slug}.${root}`}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <div className="space-y-1 text-xs">
              <label htmlFor="site-slug" className="font-medium">{tx("Website address")}</label>
              <div className="flex items-center gap-2">
                <Input id="site-slug" value={slug} onChange={(e) => changeSlug(e.target.value)} aria-invalid={!canPublish && avail !== "checking"} aria-describedby="site-slug-status" autoCapitalize="none" spellCheck={false} />
                <span className="shrink-0 text-muted">.{root}</span>
              </div>
              <p id="site-slug-status" role="status" className={problem || avail === "taken" || avail === "reserved" || avail === "invalid" ? "text-red-400" : avail === "free" || avail === "mine" ? "text-emerald-400" : "text-muted"}>
                {problem === "reserved" || avail === "reserved"
                  ? tx("That address is reserved. Pick another.")
                  : problem
                    ? tx("Use 3 to 40 letters, numbers or hyphens.")
                    : avail === "checking"
                      ? tx("Checking…")
                      : avail === "taken"
                        ? tx("{slug}.{root} is already taken. Try another name.", { slug, root })
                        : avail === "mine"
                          ? tx("This is your website's current address.")
                          : avail === "free"
                            ? tx("{slug}.{root} is available.", { slug, root })
                            : tx("That address can't be used.")}
              </p>
            </div>
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            <Button className="w-full" loading={busy} disabled={!canPublish} onClick={() => void publish()}>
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
