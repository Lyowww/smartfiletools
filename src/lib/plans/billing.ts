/**
 * Billing abstraction. No payment provider is integrated yet: Pro is granted manually by
 * setting profiles.plan = 'pro' (and optionally plan_expires_at) with the service role.
 * A future Stripe/Paddle/Lemon Squeezy provider implements this interface.
 */
export interface CheckoutSession {
  url: string;
}

export interface BillingProvider {
  readonly id: string;
  readonly available: boolean;
  createCheckout(input: { userId: string; priceId: string; returnUrl: string }): Promise<CheckoutSession>;
  createPortal(input: { userId: string; returnUrl: string }): Promise<CheckoutSession>;
}

export class NoBillingProvider implements BillingProvider {
  readonly id = "none";
  readonly available = false;
  async createCheckout(): Promise<CheckoutSession> {
    throw new Error("Billing is not configured yet.");
  }
  async createPortal(): Promise<CheckoutSession> {
    throw new Error("Billing is not configured yet.");
  }
}

export function getBillingProvider(): BillingProvider {
  return new NoBillingProvider();
}
