import test from "node:test";
import assert from "node:assert/strict";
import { createSession, validSession } from "../src/lib/admin/auth";
import { applyBaseline, NeonStatsStore, type Query } from "../src/lib/stats/store";

/** A tiny stand-in for Postgres that understands the store's statements. */
function fakeDb(): Query {
  const rows: { day: string; kind: string; name: string; locale: string; count: number }[] = [];
  return async (text, params = []) => {
    if (text.startsWith("INSERT")) {
      const [day, kind, name, locale] = params as string[];
      const hit = rows.find((r) => r.day === day && r.kind === kind && r.name === name && r.locale === locale);
      if (hit) hit.count++;
      else rows.push({ day: day!, kind: kind!, name: name!, locale: locale!, count: 1 });
    }
    if (text.includes("GROUP BY name")) return rows.filter((r) => r.kind === "use").map((r) => ({ name: r.name, count: String(r.count) }));
    if (text.includes("MIN(day)")) return [{ day: rows[0]?.day ?? null }];
    if (text.startsWith("SELECT to_char(day")) return rows;
    return [];
  };
}

test("real usage adds on top of the starting figures and survives a new server instance", async () => {
  const db = fakeDb();
  await new NeonStatsStore(db).increment("cv");
  await new NeonStatsStore(db).increment("cv");
  await new NeonStatsStore(db).record("ai", "edit:ok");
  const snap = applyBaseline(await new NeonStatsStore(db).snapshot(), { STATS_BASELINE: '{"cv":100,"pdf":5}' });
  assert.equal(snap.counts.cv, 102);
  assert.equal(snap.total, 107);
  assert.equal(snap.daily.at(-1)!.count, 2);
});

test("an admin session is only valid with the right password and before it expires", () => {
  const token = createSession("a-long-password", 1_000_000);
  assert.ok(validSession(token, "a-long-password", 2_000_000));
  assert.ok(!validSession(token, "another-password", 2_000_000));
  assert.ok(!validSession(token, "a-long-password", 1_000_000 + 8 * 86_400_000));
  assert.ok(!validSession(`9999999999.${token.split(".")[1]}`, "a-long-password"));
});
