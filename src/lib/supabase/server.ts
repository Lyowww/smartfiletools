import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseConfigured = Boolean(url && anon);

/** Per-request client acting as the signed-in user (RLS applies). Null when Supabase isn't configured. */
export async function getSupabaseServer(): Promise<SupabaseClient | null> {
  if (!url || !anon) return null;
  const store = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component — the proxy refreshes the session instead */
        }
      },
    },
  });
}

let admin: SupabaseClient | null = null;

/** Service-role client for trusted server writes (usage events). Never import in client code. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!url || !service) return null;
  admin ??= createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

export interface SessionInfo {
  userId: string | null;
  email: string | null;
  plan: import("@/lib/plans/entitlements").PlanId;
}

/** Who is signed in, from the session token alone (verified locally, no database call). */
export async function getIdentity(): Promise<{ userId: string; email: string | null } | null> {
  const sb = await getSupabaseServer();
  if (!sb) return null;
  const { data } = await sb.auth.getClaims();
  const c = data?.claims;
  return c?.sub ? { userId: c.sub, email: typeof c.email === "string" ? c.email : null } : null;
}

/** Resolve the current user and effective plan (anonymous when signed out or unconfigured). */
export async function getSession(): Promise<SessionInfo> {
  const { effectivePlan } = await import("@/lib/plans/entitlements");
  const sb = await getSupabaseServer();
  const who = await getIdentity();
  if (!sb || !who) return { userId: null, email: null, plan: "anonymous" };
  const { data: profile } = await sb.from("profiles").select("plan, plan_expires_at").eq("id", who.userId).maybeSingle();
  return { userId: who.userId, email: who.email, plan: effectivePlan(profile ?? { plan: "free" }) };
}
