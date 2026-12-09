"use client";

import { useEffect, useState } from "react";
import { GlassCard, LinkButton } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { SiteCard } from "./site-card";
import { sitesApi, type SiteRow, type SitesList } from "./sites-client";

/** The dashboard's list of published websites. Only rendered for signed-in users. */
export function MySites() {
  const tx = useTx();
  const [data, setData] = useState<SitesList | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let off = false;
    sitesApi
      .list()
      .then((d) => !off && setData(d))
      .catch(() => !off && setFailed(true));
    return () => {
      off = true;
    };
  }, []);

  const update = (site: SiteRow) => setData((d) => d && { ...d, sites: d.sites.map((s) => (s.id === site.id ? site : s)) });

  return (
    <GlassCard className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">{tx("My websites")}</h2>
          {data && (
            <p className="text-xs text-muted">
              {tx("{n} of {max} used", { n: data.sites.length, max: data.limit })}
            </p>
          )}
        </div>
        <LinkButton href="/workspace" size="sm" variant="secondary">
          {tx("Build a website")}
        </LinkButton>
      </div>
      {failed ? (
        <p className="text-sm text-muted">{tx("Could not load your websites.")}</p>
      ) : !data ? (
        <p className="text-sm text-subtle">{tx("Loading…")}</p>
      ) : data.sites.length === 0 ? (
        <p className="text-sm text-muted">{tx("Nothing published yet. Open a website in your files, press Publish and it gets its own link.")}</p>
      ) : (
        <div className="space-y-3">
          {data.sites.map((s) => (
            <SiteCard
              key={s.id}
              site={s}
              domainsEnabled={data.domainsEnabled}
              onChange={update}
              onDelete={() => setData((d) => d && { ...d, sites: d.sites.filter((x) => x.id !== s.id) })}
            />
          ))}
        </div>
      )}
    </GlassCard>
  );
}
