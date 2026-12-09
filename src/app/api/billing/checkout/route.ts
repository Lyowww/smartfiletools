import { NextResponse } from "next/server";
import { billingConfigured, createCheckout } from "@/lib/billing/polar";
import { fail, requireUser } from "@/lib/sites/server";

export async function POST(req: Request) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  if (!billingConfigured) return fail("not_configured", "Payments aren't switched on yet.", 501);
  if (a.plan === "pro") return fail("already_pro", "You already have Pro.", 409);
  const origin = new URL(req.url).origin;
  const locale = (await req.json().catch(() => ({})) as { locale?: string }).locale;
  const lang = locale === "ru" || locale === "hy" ? locale : "en";
  try {
    const url = await createCheckout({ userId: a.user.id, email: a.user.email ?? "", successUrl: `${origin}/${lang}/dashboard/plans?upgraded=1` });
    return NextResponse.json({ url });
  } catch {
    return fail("provider", "The payment page could not be opened. Try again in a moment.", 502);
  }
}
