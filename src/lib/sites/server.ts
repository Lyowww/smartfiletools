import "server-only";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { effectivePlan, type PlanId } from "@/lib/plans/entitlements";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";
import { SITES_ROOT } from "./env";

export interface Authed {
  sb: SupabaseClient;
  user: User;
  plan: PlanId;
}

export function fail(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** The signed-in user and their database client, or the response to send back. */
export async function requireUser(): Promise<Authed | NextResponse> {
  const sb = await getSupabaseServer();
  if (!sb) return fail("no_accounts", "Accounts are not set up on this server.", 501);
  const { data } = await sb.auth.getUser();
  if (!data.user) return fail("signed_out", "Sign in to publish websites.", 401);
  const { data: profile } = await sb.from("profiles").select("plan, plan_expires_at").eq("id", data.user.id).maybeSingle();
  return { sb, user: data.user, plan: effectivePlan(profile ?? { plan: "free" }) };
}

/** Reads published pages for visitors: the service role when present, otherwise the public anon key. */
export function publicReader(): SupabaseClient | null {
  const admin = getSupabaseAdmin();
  if (admin) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anon ? createClient(url, anon, { auth: { persistSession: false } }) : null;
}

export { SITES_ROOT };
