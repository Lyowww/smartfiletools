import "server-only";
import { SITES_ROOT } from "@/lib/sites/env";

/** Currency the checkout charges in. Polar supports AMD, so 799 ֏ is charged as 799 ֏. */
const CURRENCY = (process.env.POLAR_CURRENCY ?? "amd").trim().toLowerCase();

export interface PolarConfig {
  base: string;
  token: string;
  product: string;
  webhookSecret: string;
  sandbox: boolean;
}

/** The test site (dev.<root>) and local development use Polar's sandbox with fake cards. */
export function isTestHost(host: string | null): boolean {
  const h = (host ?? "").toLowerCase().split(":")[0];
  const dev = (process.env.NEXT_PUBLIC_DEV_HOST ?? (SITES_ROOT ? `dev.${SITES_ROOT}` : "")).toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || (dev !== "" && h === dev);
}

export function hostOf(req: Request): string | null {
  return req.headers.get("x-forwarded-host") ?? req.headers.get("host");
}

/**
 * Which Polar account this host charges through, or null when paying is not switched on here.
 * Test hosts use the POLAR_SANDBOX_* variables. The real site uses POLAR_* and only once POLAR_LIVE=on,
 * so it can keep showing "Coming soon" until the live Polar account is approved.
 */
export function polarFor(host: string | null): PolarConfig | null {
  const test = isTestHost(host);
  const v = (name: string) => (process.env[test ? `POLAR_SANDBOX_${name}` : `POLAR_${name}`] ?? "").trim();
  if (!test && process.env.POLAR_LIVE !== "on") return null;
  const token = v("ACCESS_TOKEN");
  const product = v("PRO_PRODUCT_ID");
  const webhookSecret = v("WEBHOOK_SECRET");
  if (!token || !product || !webhookSecret) return null;
  return { base: test ? "https://sandbox-api.polar.sh" : "https://api.polar.sh", token, product, webhookSecret, sandbox: test };
}

async function call<T>(cfg: PolarConfig, path: string, body: unknown): Promise<T> {
  const res = await fetch(`${cfg.base}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Polar ${path} ${res.status}`);
  return (await res.json()) as T;
}

/** A hosted checkout page for the Pro product, tied to this account. */
export async function createCheckout(cfg: PolarConfig, input: { userId: string; email: string; successUrl: string }): Promise<string> {
  const c = await call<{ url: string }>(cfg, "/v1/checkouts/", {
    products: [cfg.product],
    currency: CURRENCY,
    external_customer_id: input.userId,
    customer_email: input.email,
    success_url: input.successUrl,
    metadata: { user_id: input.userId },
  });
  return c.url;
}

/** Polar's page where the customer updates the card, sees invoices or cancels. */
export async function createPortal(cfg: PolarConfig, input: { userId: string; returnUrl: string }): Promise<string> {
  const s = await call<{ customer_portal_url: string }>(cfg, "/v1/customer-sessions/", { external_customer_id: input.userId, return_url: input.returnUrl });
  return s.customer_portal_url;
}
