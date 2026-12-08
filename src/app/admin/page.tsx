import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ADMIN_COOKIE, adminPassword, validSession } from "@/lib/admin/auth";
import { getDatabase } from "@/lib/stats/store";
import { getKeyStore, type ApiKeyInfo } from "@/lib/api/keys";
import { revokeApiKey, signIn, signOut } from "./actions";

export const dynamic = "force-dynamic";

type Row = { day: string; kind: string; name: string; locale: string; count: number };
const RANGES = [1, 7, 30, 90] as const;

const lastDates = (days: number) => Array.from({ length: days }, (_, i) => new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
const total = (rows: Row[]) => rows.reduce((n, r) => n + r.count, 0);
const group = (rows: Row[], key: (r: Row) => string) => {
  const map = new Map<string, number>();
  for (const r of rows) map.set(key(r), (map.get(key(r)) ?? 0) + r.count);
  return [...map].sort((a, b) => b[1] - a[1]);
};

function Bars({ title, items, empty }: { title: string; items: [string, number][]; empty: string }) {
  const max = Math.max(1, ...items.map(([, n]) => n));
  return (
    <section className="glass space-y-3 rounded-3xl p-5">
      <h2 className="font-semibold">{title}</h2>
      {items.length === 0 && <p className="text-sm text-muted">{empty}</p>}
      <ul className="space-y-2">
        {items.map(([name, n]) => (
          <li key={name} className="grid grid-cols-[minmax(7rem,12rem)_1fr_auto] items-center gap-3 text-sm">
            <span className="truncate text-muted">{name}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-[var(--line)]">
              <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <span className="tabular-nums">{n.toLocaleString("en")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ error?: string; days?: string }> }) {
  const password = adminPassword();
  if (!password) notFound();
  const { error, days: wanted } = await searchParams;

  if (!validSession((await cookies()).get(ADMIN_COOKIE)?.value, password)) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-sm place-items-center px-4">
        <form action={signIn} className="glass w-full space-y-4 rounded-3xl p-6">
          <h1 className="text-xl font-semibold">SmartFileTools admin</h1>
          <label className="block space-y-1 text-sm">
            <span>Password</span>
            <input name="password" type="password" required autoComplete="current-password" className="glass h-11 w-full rounded-2xl px-4" />
          </label>
          {error && <p role="alert" className="text-sm text-danger">{error === "wait" ? "Too many attempts. Wait a minute." : "Wrong password."}</p>}
          <button className="h-11 w-full rounded-full bg-[var(--accent)] font-semibold text-white">Sign in</button>
        </form>
      </main>
    );
  }

  const days = RANGES.find((r) => r === Number(wanted)) ?? 30;
  const db = getDatabase();
  let rows: Row[] = [];
  let problem = db ? "" : "No database yet. Set DATABASE_URL to your Neon connection string and redeploy.";
  if (db) {
    try {
      rows = await db.rows(days);
    } catch {
      problem = "The database couldn't be reached. Check DATABASE_URL.";
    }
  }
  let keys: ApiKeyInfo[] = [];
  let keyProblem = "";
  try {
    keys = (await getKeyStore()?.list()) ?? [];
  } catch {
    keyProblem = "API keys couldn't be read from the database.";
  }
  const api = rows.filter((r) => r.kind === "api");
  const weekAgo = lastDates(7)[0]!;
  const fresh = keys.filter((k) => !k.revoked && k.createdAt >= weekAgo).length;
  const use = rows.filter((r) => r.kind === "use");
  const ai = rows.filter((r) => r.kind === "ai");
  const tools = rows.filter((r) => r.kind === "tool");
  const dates = lastDates(days);
  const daily = dates.map((d) => ({ d, n: total([...use, ...ai].filter((r) => r.day === d)) }));
  const peak = Math.max(1, ...daily.map((x) => x.n));
  const empty = "Nothing recorded in this period yet.";

  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Usage</h1>
        <div className="flex items-center gap-2">
          {RANGES.map((r) => (
            <a key={r} href={`/admin?days=${r}`} aria-current={r === days ? "page" : undefined} className={`rounded-full px-3 py-1.5 text-sm ${r === days ? "bg-[var(--accent)] text-white" : "bg-accent-soft"}`}>
              {r === 1 ? "Today" : `${r} days`}
            </a>
          ))}
          <form action={signOut}>
            <button className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-fg">Sign out</button>
          </form>
        </div>
      </header>
      {problem && <p className="glass rounded-3xl p-5 text-sm">{problem}</p>}
      <section className="glass space-y-3 rounded-3xl p-5">
        <h2 className="flex flex-wrap items-center gap-2 font-semibold">
          API key requests ({keys.filter((k) => !k.revoked).length} active)
          {fresh > 0 && <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs text-white">{fresh} new in 7 days</span>}
        </h2>
        {keyProblem && <p className="text-sm text-danger">{keyProblem}</p>}
        {!keyProblem && keys.length === 0 && <p className="text-sm text-muted">Nobody has asked for a key yet.</p>}
        {keys.length > 0 && (
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-subtle">
                <tr>
                  {["Requested (UTC)", "Email", "Company or app", "Key starts", "Calls today", ""].map((h) => (
                    <th key={h} className="py-1 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.hash} className="border-t border-[var(--line)]">
                    <td className="py-2 pr-4 text-muted">
                      {k.createdAt.slice(0, 16).replace("T", " ")}
                      {k.createdAt >= weekAgo && !k.revoked && <span className="ml-2 text-xs font-semibold text-accent">NEW</span>}
                    </td>
                    <td className="py-2 pr-4">{k.email ? <a href={`mailto:${encodeURIComponent(k.email).replace("%40", "@")}`} className="underline">{k.email}</a> : "none"}</td>
                    <td className="py-2 pr-4">{k.name}</td>
                    <td className="py-2 pr-4 font-mono">{k.prefix}…</td>
                    <td className="py-2 pr-4 tabular-nums">{k.requestsToday}</td>
                    <td className="py-2">
                      {k.revoked ? (
                        <span className="text-subtle">Revoked</span>
                      ) : (
                        <form action={revokeApiKey}>
                          <input type="hidden" name="hash" value={k.hash} />
                          <button className="text-danger hover:underline">Revoke</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Tool actions", total(use)],
          ["AI requests answered", total(ai.filter((r) => r.name.endsWith(":ok")))],
          ["AI failed", total(ai.filter((r) => r.name.endsWith(":failed")))],
          ["AI over limit", total(ai.filter((r) => r.name.endsWith(":limited")))],
        ].map(([label, n]) => (
          <div key={label} className="glass rounded-3xl p-5">
            <p className="text-3xl font-bold tabular-nums">{Number(n).toLocaleString("en")}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
      <section className="glass space-y-3 rounded-3xl p-5">
        <h2 className="font-semibold">Per day (tools and AI)</h2>
        <div className="flex h-40 items-end gap-px" role="img" aria-label={`Requests per day, highest ${peak}`}>
          {daily.map((x) => (
            <span key={x.d} title={`${x.d}: ${x.n}`} className="min-w-0 flex-1 rounded-t bg-[var(--accent)]" style={{ height: `${Math.max(x.n ? 3 : 1, (x.n / peak) * 100)}%`, opacity: x.n ? 1 : 0.2 }} />
          ))}
        </div>
        <p className="flex justify-between text-xs text-subtle">
          <span>{dates[0]}</span>
          <span>highest {peak.toLocaleString("en")}</span>
          <span>{dates.at(-1)}</span>
        </p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="Tools used" items={group(tools, (r) => r.name)} empty={empty} />
        <Bars title="AI by feature and result" items={group(ai, (r) => r.name.replace(":", " · "))} empty={empty} />
        <Bars title="Categories" items={group(use, (r) => r.name)} empty={empty} />
        <Bars title="Languages" items={group(tools.filter((r) => r.locale), (r) => ({ en: "English", hy: "Armenian", ru: "Russian" })[r.locale] ?? r.locale)} empty={empty} />
        <Bars title="API and MCP calls" items={group(api, (r) => r.name)} empty={empty} />
      </div>
      <p className="text-xs text-subtle">Only counts are stored: no addresses, file names or text (API keys keep the name and email their owner typed). Visitor traffic and pages are in Google Analytics.</p>
    </main>
  );
}
