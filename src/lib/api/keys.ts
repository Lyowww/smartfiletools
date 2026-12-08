/**
 * API keys and per-key rate limits. Only a hash of each key is stored; the key itself is shown once.
 * Postgres (Neon) in production; an in-memory store for local development and tests.
 */
import { createHash, randomBytes } from "node:crypto";
import type { Query } from "@/lib/stats/store";
import { ApiError } from "./errors";
import { API_LIMITS } from "./limits";

export interface ApiKeyInfo {
  /** Hash of the key; safe to show to the site owner and used to revoke it. */
  hash: string;
  prefix: string;
  name: string;
  email: string;
  createdAt: string;
  revoked: boolean;
  requestsToday: number;
}

export interface KeyStore {
  insert(key: { hash: string; prefix: string; name: string; email: string }): Promise<void>;
  isActive(hash: string): Promise<boolean>;
  /** Adds one to a counter and returns its new value. */
  count(subject: string, bucket: string): Promise<number>;
  list(): Promise<ApiKeyInfo[]>;
  revoke(hash: string): Promise<void>;
}

const day = (now: number) => `d:${new Date(now).toISOString().slice(0, 10)}`;
const minute = (now: number) => `m:${new Date(now).toISOString().slice(0, 16)}`;

export class MemoryKeyStore implements KeyStore {
  private keys = new Map<string, Omit<ApiKeyInfo, "requestsToday">>();
  private counts = new Map<string, number>();

  async insert(key: { hash: string; prefix: string; name: string; email: string }) {
    this.keys.set(key.hash, { ...key, createdAt: new Date().toISOString(), revoked: false });
  }
  async isActive(hash: string) {
    const key = this.keys.get(hash);
    return Boolean(key && !key.revoked);
  }
  async count(subject: string, bucket: string) {
    const id = `${subject}|${bucket}`;
    const next = (this.counts.get(id) ?? 0) + 1;
    this.counts.set(id, next);
    return next;
  }
  async list() {
    const today = day(Date.now());
    return [...this.keys.values()].reverse().map((k) => ({ ...k, requestsToday: this.counts.get(`${k.hash}|${today}`) ?? 0 }));
  }
  async revoke(hash: string) {
    const key = this.keys.get(hash);
    if (key) key.revoked = true;
  }
}

export class NeonKeyStore implements KeyStore {
  private ready: Promise<unknown> | null = null;
  constructor(private readonly query: Query) {}

  private setup() {
    this.ready ??= (async () => {
      await this.query(
        "CREATE TABLE IF NOT EXISTS sft_api_keys (hash text PRIMARY KEY, prefix text NOT NULL, name text NOT NULL, email text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz)",
      );
      await this.query("CREATE TABLE IF NOT EXISTS sft_api_usage (subject text NOT NULL, bucket text NOT NULL, count integer NOT NULL DEFAULT 0, at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (subject, bucket))");
    })().catch((err) => {
      this.ready = null;
      throw err;
    });
    return this.ready;
  }

  async insert(key: { hash: string; prefix: string; name: string; email: string }) {
    await this.setup();
    await this.query("INSERT INTO sft_api_keys (hash, prefix, name, email) VALUES ($1, $2, $3, $4)", [key.hash, key.prefix, key.name, key.email]);
  }
  async isActive(hash: string) {
    await this.setup();
    return (await this.query("SELECT 1 AS ok FROM sft_api_keys WHERE hash = $1 AND revoked_at IS NULL", [hash])).length > 0;
  }
  async count(subject: string, bucket: string) {
    await this.setup();
    const rows = await this.query("INSERT INTO sft_api_usage (subject, bucket, count) VALUES ($1, $2, 1) ON CONFLICT (subject, bucket) DO UPDATE SET count = sft_api_usage.count + 1 RETURNING count", [subject, bucket]);
    const count = Number(rows[0]?.count) || 1;
    // The first request of a day also clears counters nobody will read again.
    if (count === 1 && bucket.startsWith("d:")) await this.query("DELETE FROM sft_api_usage WHERE at < now() - interval '40 days' OR (bucket LIKE 'm:%' AND at < now() - interval '1 hour')");
    return count;
  }
  async list() {
    await this.setup();
    const rows = await this.query(
      "SELECT k.hash, k.prefix, k.name, k.email, to_char(k.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS created, k.revoked_at IS NOT NULL AS revoked, COALESCE(u.count, 0) AS today FROM sft_api_keys k LEFT JOIN sft_api_usage u ON u.subject = k.hash AND u.bucket = $1 ORDER BY k.created_at DESC LIMIT 500",
      [day(Date.now())],
    );
    return rows.map((r) => ({ hash: String(r.hash), prefix: String(r.prefix), name: String(r.name), email: String(r.email), createdAt: String(r.created), revoked: r.revoked === true || r.revoked === "t", requestsToday: Number(r.today) || 0 }));
  }
  async revoke(hash: string) {
    await this.setup();
    await this.query("UPDATE sft_api_keys SET revoked_at = now() WHERE hash = $1 AND revoked_at IS NULL", [hash]);
  }
}

// Next bundles routes separately in development, so the memory store lives on globalThis.
const shared = globalThis as { sftKeyStore?: KeyStore };

/** null in production without a database: keys held in one server's memory would vanish and not be shared. */
export function getKeyStore(env: Record<string, string | undefined> = process.env): KeyStore | null {
  const url = env.DATABASE_URL ?? env.POSTGRES_URL;
  if (!url && env.NODE_ENV === "production") return null;
  shared.sftKeyStore ??= url
    ? new NeonKeyStore(async (text, params) => {
        const { neon } = await import("@neondatabase/serverless");
        return (await neon(url).query(text, params)) as Record<string, unknown>[];
      })
    : new MemoryKeyStore();
  return shared.sftKeyStore;
}

export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

export async function createKey(store: KeyStore, input: { name: string; email: string; address: string }, now = Date.now()) {
  if ((await store.count(`new:${input.address}`, day(now))) > API_LIMITS.keysPerAddressPerDay) {
    throw new ApiError("key_limit", `At most ${API_LIMITS.keysPerAddressPerDay} new keys per day from one network. Try again tomorrow.`);
  }
  const key = `sft_${randomBytes(24).toString("base64url")}`;
  await store.insert({ hash: hashKey(key), prefix: key.slice(0, 10), name: input.name, email: input.email });
  return key;
}

/** The key from "Authorization: Bearer …" or "X-API-Key", checked against the store. Returns its hash. */
export async function authenticate(store: KeyStore, headers: Headers): Promise<string> {
  const auth = headers.get("authorization") ?? "";
  const key = (/^Bearer\s+(.+)$/i.exec(auth)?.[1] ?? headers.get("x-api-key") ?? "").trim();
  if (!key) throw new ApiError("missing_key", 'Send your API key as "Authorization: Bearer <key>".', { "WWW-Authenticate": "Bearer" });
  const hash = hashKey(key);
  if (!/^sft_[A-Za-z0-9_-]{32}$/.test(key) || !(await store.isActive(hash))) throw new ApiError("invalid_key", "This API key is unknown or has been revoked.", { "WWW-Authenticate": "Bearer" });
  return hash;
}

/** Counts one request against the key's minute and day. Returns the headers that report what is left. */
export async function consume(store: KeyStore, hash: string, now = Date.now()): Promise<Record<string, string>> {
  const { perMinute, perDay } = API_LIMITS;
  const inMinute = await store.count(hash, minute(now));
  if (inMinute > perMinute) {
    const wait = 60 - new Date(now).getUTCSeconds();
    throw new ApiError("rate_limited", `At most ${perMinute} requests a minute. Try again in ${wait} seconds.`, { "Retry-After": String(wait) });
  }
  const today = await store.count(hash, day(now));
  if (today > perDay) {
    const wait = Math.ceil((86_400_000 - (now % 86_400_000)) / 1000);
    throw new ApiError("daily_limit", `At most ${perDay} requests a day. The count resets at 00:00 UTC.`, { "Retry-After": String(wait) });
  }
  return {
    "X-RateLimit-Limit-Minute": String(perMinute),
    "X-RateLimit-Remaining-Minute": String(perMinute - inMinute),
    "X-RateLimit-Limit-Day": String(perDay),
    "X-RateLimit-Remaining-Day": String(perDay - today),
  };
}
