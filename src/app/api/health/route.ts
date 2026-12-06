import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Liveness + which optional integrations are configured (booleans only, never values). */
export function GET() {
  return NextResponse.json({
    ok: true,
    ai: Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_MODELS),
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    usageTracking: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    office: process.env.NEXT_PUBLIC_FEATURE_OFFICE === "true" && Boolean(process.env.ONLYOFFICE_URL),
  });
}
