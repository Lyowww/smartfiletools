import { NextResponse } from "next/server";
import { cleanDomain, domainProblem } from "@/lib/sites/config";
import { fail, requireUser, SITES_ROOT } from "@/lib/sites/server";
import { addDomain, checkDomain, removeDomain, vercelConfigured, type DomainState } from "@/lib/sites/vercel";
import { getSupabaseAdmin } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };
const MAX_DOMAINS = 5;

const NOT_SET_UP = "Custom domains aren't switched on for this server yet.";

/** Connects a domain: records it, then asks Vercel for the verification and DNS details. */
export async function POST(req: Request, ctx: Ctx) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const admin = getSupabaseAdmin();
  if (!vercelConfigured || !admin) return fail("not_configured", NOT_SET_UP, 501);
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { domain?: string } | null;
  const domain = cleanDomain(body?.domain ?? "");
  const problem = domainProblem(domain, SITES_ROOT);
  if (problem) return fail(`domain_${problem}`, problem === "ours" ? "That address already belongs to this service. Use your own domain." : "That doesn't look like a domain name, for example www.mybrand.com.", 400);

  const own = await a.sb.from("sites").select("id").eq("id", id).eq("user_id", a.user.id).maybeSingle();
  if (!own.data) return fail("not_found", "That website no longer exists.", 404);

  const existing = await admin.from("site_domains").select("id, user_id, status").eq("domain", domain).maybeSingle();
  if (existing.data) {
    if (existing.data.user_id === a.user.id && existing.data.status !== "pending") return fail("domain_taken", "You already connected this domain.", 409);
    // Someone else's claim that never got verified does not block the real owner.
    if (existing.data.user_id !== a.user.id && existing.data.status === "active") return fail("domain_taken", "This domain is connected to another account.", 409);
    await admin.from("site_domains").delete().eq("id", existing.data.id);
  }
  const count = await a.sb.from("site_domains").select("id", { count: "exact", head: true }).eq("user_id", a.user.id);
  if ((count.count ?? 0) >= MAX_DOMAINS) return fail("limit", `You can connect up to ${MAX_DOMAINS} domains.`, 403);

  const state: DomainState = await addDomain(domain);
  if (state.status === "error") return fail("vercel", state.message ?? "The domain could not be added.", 422);
  const { data, error } = await admin
    .from("site_domains")
    .insert({ site_id: id, user_id: a.user.id, domain, status: state.status, verification: state.verification, message: state.message })
    .select("id, site_id, domain, status, verification, message")
    .single();
  if (error) return fail("db", "Could not save the domain.", 500);
  return NextResponse.json({ domain: data }, { status: 201 });
}

/** Re-checks every domain of the site against Vercel and returns the fresh state. */
export async function GET(_req: Request, ctx: Ctx) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const admin = getSupabaseAdmin();
  if (!vercelConfigured || !admin) return fail("not_configured", NOT_SET_UP, 501);
  const { id } = await ctx.params;
  const rows = await a.sb.from("site_domains").select("id, site_id, domain, status, verification, message").eq("site_id", id).eq("user_id", a.user.id);
  if (rows.error) return fail("db", "Could not load the domains.", 500);
  const fresh = await Promise.all(
    rows.data.map(async (r) => {
      const s = await checkDomain(r.domain).catch((): DomainState => ({ status: r.status, verification: r.verification, message: r.message }));
      if (s.status !== r.status || s.message !== r.message) await admin.from("site_domains").update({ status: s.status, verification: s.verification, message: s.message }).eq("id", r.id);
      return { ...r, ...s };
    }),
  );
  return NextResponse.json({ domains: fresh });
}

/** Disconnects a domain: /api/sites/<id>/domains?domain=example.com */
export async function DELETE(req: Request, ctx: Ctx) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const { id } = await ctx.params;
  const domain = cleanDomain(new URL(req.url).searchParams.get("domain") ?? "");
  const { data } = await a.sb.from("site_domains").delete().eq("site_id", id).eq("user_id", a.user.id).eq("domain", domain).select("id");
  if (!data?.length) return fail("not_found", "That domain isn't connected.", 404);
  if (vercelConfigured) await removeDomain(domain).catch(() => {});
  return NextResponse.json({ ok: true });
}
