import "server-only";

/**
 * Custom domains are attached to this project through Vercel's REST API, which also issues the HTTPS
 * certificate. Needs VERCEL_API_TOKEN and VERCEL_PROJECT_ID (and VERCEL_TEAM_ID for a team project).
 */
const token = process.env.VERCEL_API_TOKEN;
const project = process.env.VERCEL_PROJECT_ID;
const team = process.env.VERCEL_TEAM_ID;

export const vercelConfigured = Boolean(token && project);

export interface VerifyRecord {
  type: string;
  domain: string;
  value: string;
}

export interface DomainState {
  status: "pending" | "active" | "error";
  verification: VerifyRecord[];
  message: string | null;
}

async function call(method: string, path: string, body?: unknown): Promise<{ ok: boolean; status: number; json: Record<string, unknown> }> {
  const url = new URL(`https://api.vercel.com${path}`);
  if (team) url.searchParams.set("teamId", team);
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, json };
}

function errorOf(json: Record<string, unknown>): { code: string; message: string } {
  const e = (json.error ?? {}) as { code?: string; message?: string };
  return { code: e.code ?? "unknown", message: (e.message ?? "Vercel rejected the request.").slice(0, 280) };
}

function records(json: Record<string, unknown>): VerifyRecord[] {
  const list = Array.isArray(json.verification) ? (json.verification as VerifyRecord[]) : [];
  return list.slice(0, 6).map((v) => ({ type: String(v.type), domain: String(v.domain), value: String(v.value) }));
}

/** Adds a domain to the project. Safe to call again for a domain that is already there. */
export async function addDomain(domain: string): Promise<DomainState> {
  const r = await call("POST", `/v10/projects/${project}/domains`, { name: domain });
  if (!r.ok) {
    const e = errorOf(r.json);
    if (e.code === "domain_already_in_use" || e.code === "domain_taken") {
      return { status: "error", verification: [], message: "This domain is already used by another Vercel project. Remove it there first." };
    }
    if (e.code !== "domain_already_exists" && e.code !== "domain_already_in_project") {
      return { status: "error", verification: [], message: e.message };
    }
  }
  return checkDomain(domain);
}

/** Asks Vercel whether the domain is verified and its DNS points here. */
export async function checkDomain(domain: string): Promise<DomainState> {
  const d = await call("GET", `/v9/projects/${project}/domains/${encodeURIComponent(domain)}`);
  if (!d.ok) return { status: "error", verification: [], message: errorOf(d.json).message };
  let verified = d.json.verified === true;
  let verification = records(d.json);
  if (!verified) {
    const v = await call("POST", `/v9/projects/${project}/domains/${encodeURIComponent(domain)}/verify`);
    if (v.ok) {
      verified = v.json.verified === true;
      verification = verified ? [] : records(v.json) || verification;
    }
  }
  if (!verified) {
    return { status: "pending", verification, message: verification.length ? "Add the verification record below, then check again." : "Waiting for Vercel to verify the domain." };
  }
  const cfg = await call("GET", `/v6/domains/${encodeURIComponent(domain)}/config`);
  if (cfg.ok && cfg.json.misconfigured === true) {
    return { status: "pending", verification: [], message: "Verified, but the DNS records don't point to us yet. They can take up to an hour to spread." };
  }
  return { status: "active", verification: [], message: null };
}

export async function removeDomain(domain: string): Promise<void> {
  await call("DELETE", `/v9/projects/${project}/domains/${encodeURIComponent(domain)}`);
}
