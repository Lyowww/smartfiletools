import { NextResponse } from "next/server";
import { billingConfigured } from "@/lib/billing/polar";

export const dynamic = "force-dynamic";

/** Lets the Plans page know whether paying is switched on and what it costs. */
export function GET() {
  return NextResponse.json({ enabled: billingConfigured, price: process.env.NEXT_PUBLIC_PRO_PRICE ?? "" });
}
