import { NextResponse } from "next/server";
import { createPortal, hostOf, polarFor } from "@/lib/billing/polar";
import { fail, requireUser } from "@/lib/sites/server";

export async function POST(req: Request) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const cfg = polarFor(hostOf(req));
  if (!cfg) return fail("not_configured", "Payments aren't switched on yet.", 501);
  const origin = new URL(req.url).origin;
  const locale = (await req.json().catch(() => ({})) as { locale?: string }).locale;
  const lang = locale === "ru" || locale === "hy" ? locale : "en";
  try {
    return NextResponse.json({ url: await createPortal(cfg, { userId: a.user.id, returnUrl: `${origin}/${lang}/dashboard/plans` }) });
  } catch {
    return fail("provider", "The billing page could not be opened. Try again in a moment.", 502);
  }
}
