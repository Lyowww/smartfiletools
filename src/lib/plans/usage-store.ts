import type { Subject, UsageStore } from "./quota";

interface Event {
  key: string;
  feature: string;
  units: number;
  at: number;
}

const subjectKey = (s: Subject) => (s.userId ? `u:${s.userId}` : `a:${s.anonKey ?? "unknown"}`);

/**
 * In-process store. Fine for local dev and as a fallback, but counts reset per serverless
 * instance — use SupabaseUsageStore in production.
 */
export class MemoryUsageStore implements UsageStore {
  private events: Event[] = [];

  async count(subject: Subject, feature: string, since: Date) {
    const key = subjectKey(subject);
    const t = since.getTime();
    return this.events.filter((e) => e.key === key && e.feature === feature && e.at >= t).reduce((n, e) => n + e.units, 0);
  }

  async countGlobal(feature: string, since: Date) {
    const t = since.getTime();
    return this.events.filter((e) => e.feature === feature && e.at >= t).reduce((n, e) => n + e.units, 0);
  }

  async record(subject: Subject, feature: string, units: number) {
    this.events.push({ key: subjectKey(subject), feature, units, at: Date.now() });
    if (this.events.length > 50_000) this.events.splice(0, 10_000);
  }
}

/** Minimal shape of the Supabase client we need (keeps this file framework-free). */
export interface UsageTableClient {
  from(table: "usage_events"): {
    select(columns: string, opts: { count: "exact"; head: true }): UsageQuery;
    insert(row: Record<string, unknown>): PromiseLike<{ error: { message: string } | null }>;
  };
}
interface UsageQuery extends PromiseLike<{ count: number | null; error: { message: string } | null }> {
  eq(column: string, value: string): UsageQuery;
  gte(column: string, value: string): UsageQuery;
}

/** Postgres-backed store; requires the service-role client (inserts bypass RLS by design). */
export class SupabaseUsageStore implements UsageStore {
  constructor(private readonly db: UsageTableClient) {}

  async count(subject: Subject, feature: string, since: Date) {
    let q = this.db.from("usage_events").select("id", { count: "exact", head: true }).eq("feature", feature).gte("created_at", since.toISOString());
    q = subject.userId ? q.eq("user_id", subject.userId) : q.eq("anon_key", subject.anonKey ?? "unknown");
    const { count, error } = await q;
    if (error) throw new Error(`usage count failed: ${error.message}`);
    return count ?? 0;
  }

  async countGlobal(feature: string, since: Date) {
    const { count, error } = await this.db
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("feature", feature)
      .gte("created_at", since.toISOString());
    if (error) throw new Error(`usage count failed: ${error.message}`);
    return count ?? 0;
  }

  async record(subject: Subject, feature: string, units: number) {
    const { error } = await this.db.from("usage_events").insert({
      user_id: subject.userId,
      anon_key: subject.userId ? null : subject.anonKey,
      feature,
      units,
    });
    if (error) throw new Error(`usage insert failed: ${error.message}`);
  }
}
