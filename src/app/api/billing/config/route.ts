import { NextResponse } from "next/server";
import { hostOf, isTestHost, polarFor } from "@/lib/billing/polar";

export const dynamic = "force-dynamic";

/** Lets the Plans page know whether paying is switched on here, whether it is the test site, and what it costs. */
export function GET(req: Request) {
  const host = hostOf(req);
  return NextResponse.json({ enabled: polarFor(host) !== null, test: isTestHost(host), price: process.env.NEXT_PUBLIC_PRO_PRICE ?? "" });
}
