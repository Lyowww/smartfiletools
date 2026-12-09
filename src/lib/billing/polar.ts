import "server-only";

const TOKEN = process.env.POLAR_ACCESS_TOKEN;
const PRODUCT = process.env.POLAR_PRO_PRODUCT_ID;
export const POLAR_WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET ?? "";
/** Currency the checkout charges in. Polar supports AMD, so 799 ֏ is charged as 799 ֏. */
const CURRENCY = (process.env.POLAR_CURRENCY ?? "amd").trim().toLowerCase();
const BASE = process.env.POLAR_ENV === "sandbox" ? "https://sandbox-api.polar.sh" : "https://api.polar.sh";

/** Paid plans are switched on only when Polar is fully set up. */
export const billingConfigured = Boolean(TOKEN && PRODUCT && POLAR_WEBHOOK_SECRET);

async function call<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Polar ${path} ${res.status}`);
  return (await res.json()) as T;
}

/** A hosted checkout page for the Pro product, tied to this account. */
export async function createCheckout(input: { userId: string; email: string; successUrl: string }): Promise<string> {
  const c = await call<{ url: string }>("/v1/checkouts/", {
    products: [PRODUCT],
    currency: CURRENCY,
    external_customer_id: input.userId,
    customer_email: input.email,
    success_url: input.successUrl,
    metadata: { user_id: input.userId },
  });
  return c.url;
}

/** Polar's page where the customer updates the card, sees invoices or cancels. */
export async function createPortal(input: { userId: string; returnUrl: string }): Promise<string> {
  const s = await call<{ customer_portal_url: string }>("/v1/customer-sessions/", { external_customer_id: input.userId, return_url: input.returnUrl });
  return s.customer_portal_url;
}
