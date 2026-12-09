import { NextResponse } from "next/server";
import { MAX_SITE_BYTES, SITE_LIMIT, siteUrl, slugProblem } from "@/lib/sites/config";
import { fail, requireUser, SITES_ROOT } from "@/lib/sites/server";
import { vercelConfigured } from "@/lib/sites/vercel";

export const dynamic = "force-dynamic";

const COLUMNS = "id, name, slug, title, published, version, updated_at, published_at";

/** The signed-in user's websites with their custom domains. Never returns page bodies. */
export async function GET(req: Request) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const [sites, domains] = await Promise.all([
    a.sb.from("sites").select(COLUMNS).eq("user_id", a.user.id).order("updated_at", { ascending: false }),
    a.sb.from("site_domains").select("id, site_id, domain, status, verification, message").eq("user_id", a.user.id),
  ]);
  if (sites.error || domains.error) return fail("db", "Could not load your websites. Is the database set up (migration 0002)?", 500);
  const origin = new URL(req.url).origin;
  return NextResponse.json({
    rootDomain: SITES_ROOT,
    domainsEnabled: vercelConfigured,
    limit: a.plan === "pro" ? SITE_LIMIT.pro : SITE_LIMIT.free,
    sites: sites.data.map((s) => ({ ...s, url: siteUrl(s.slug, SITES_ROOT, origin), domains: domains.data.filter((d) => d.site_id === s.id) })),
  });
}

/** Publishes a new site, or a new version of one the user owns (when `id` is given). */
export async function POST(req: Request) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const body = (await req.json().catch(() => null)) as { id?: string; name?: string; slug?: string; title?: string; html?: string } | null;
  const html = body?.html ?? "";
  const slug = (body?.slug ?? "").trim().toLowerCase();
  const name = (body?.name ?? "").trim().slice(0, 120) || slug;
  if (!html.trim()) return fail("empty", "There is nothing to publish.", 400);
  if (new TextEncoder().encode(html).byteLength > MAX_SITE_BYTES) return fail("too_big", "The page is larger than 3 MB. Remove big images or videos and try again.", 413);
  const problem = slugProblem(slug);
  if (problem) return fail(`slug_${problem}`, "That address isn't allowed. Use 3 to 40 letters, numbers or hyphens.", 400);
  const title = (body?.title ?? "").trim().slice(0, 200) || null;
  const now = new Date().toISOString();

  if (body?.id) {
    const cur = await a.sb.from("sites").select("version").eq("id", body.id).eq("user_id", a.user.id).maybeSingle();
    if (!cur.data) return fail("not_found", "That website no longer exists.", 404);
    const { data, error } = await a.sb
      .from("sites")
      .update({ name, slug, title, html, published: true, version: cur.data.version + 1, updated_at: now, published_at: now })
      .eq("id", body.id)
      .eq("user_id", a.user.id)
      .select(COLUMNS)
      .single();
    if (error) return error.code === "23505" ? fail("slug_taken", "That address is already taken.", 409) : fail("db", "Could not publish.", 500);
    return NextResponse.json({ site: { ...data, url: siteUrl(data.slug, SITES_ROOT, new URL(req.url).origin) } });
  }

  const limit = a.plan === "pro" ? SITE_LIMIT.pro : SITE_LIMIT.free;
  const count = await a.sb.from("sites").select("id", { count: "exact", head: true }).eq("user_id", a.user.id);
  if ((count.count ?? 0) >= limit) return fail("limit", `You can publish up to ${limit} websites. Unpublish or delete one first.`, 403);
  const { data, error } = await a.sb.from("sites").insert({ user_id: a.user.id, name, slug, title, html }).select(COLUMNS).single();
  if (error) return error.code === "23505" ? fail("slug_taken", "That address is already taken.", 409) : fail("db", "Could not publish.", 500);
  return NextResponse.json({ site: { ...data, url: siteUrl(data.slug, SITES_ROOT, new URL(req.url).origin) } }, { status: 201 });
}
