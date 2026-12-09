import { NextResponse } from "next/server";
import { fail, requireUser } from "@/lib/sites/server";
import { removeDomain, vercelConfigured } from "@/lib/sites/vercel";

type Ctx = { params: Promise<{ id: string }> };

/** Takes a site offline or puts it back online without losing the page. */
export async function PATCH(req: Request, ctx: Ctx) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { published?: boolean } | null;
  if (typeof body?.published !== "boolean") return fail("bad_request", "Say whether the site should be published.", 400);
  const { data, error } = await a.sb.from("sites").update({ published: body.published, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", a.user.id).select("id, published").maybeSingle();
  if (error || !data) return fail("not_found", "That website no longer exists.", 404);
  return NextResponse.json({ site: data });
}

/** Deletes a site and detaches its custom domains. */
export async function DELETE(_req: Request, ctx: Ctx) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const { id } = await ctx.params;
  const domains = await a.sb.from("site_domains").select("domain").eq("site_id", id).eq("user_id", a.user.id);
  const { error } = await a.sb.from("sites").delete().eq("id", id).eq("user_id", a.user.id);
  if (error) return fail("db", "Could not delete the website.", 500);
  if (vercelConfigured) await Promise.all((domains.data ?? []).map((d) => removeDomain(d.domain).catch(() => {})));
  return NextResponse.json({ ok: true });
}
