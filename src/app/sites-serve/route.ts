import { classifyHost } from "@/lib/sites/config";
import { MAIN_HOSTS, SITES_ROOT } from "@/lib/sites/env";
import { publicReader } from "@/lib/sites/server";

export const dynamic = "force-dynamic";

// The site's own scripts run (3D models, animations), but in an opaque origin: no cookies, no storage, no
// access to this app, and it can't be framed by other pages for clickjacking.
const SANDBOX_CSP =
  "sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals; default-src 'self' data: blob:; script-src 'unsafe-inline' 'unsafe-eval' data: blob:; style-src 'unsafe-inline' data:; img-src * data: blob:; media-src * data: blob:; font-src * data:; connect-src *; frame-ancestors 'none'";

function page(status: number, title: string, text: string) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="margin:0;display:grid;min-height:100vh;place-items:center;font:16px system-ui,sans-serif;background:#0f1020;color:#e8e8f4;text-align:center"><div style="padding:24px"><h1 style="font-size:28px;margin:0 0 8px">${title}</h1><p style="opacity:.7;margin:0">${text}</p></div></body>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

/** Serves the published page for the subdomain or custom domain in the Host header (the proxy rewrites here). */
export async function GET(req: Request) {
  const kind = classifyHost(req.headers.get("host"), SITES_ROOT, MAIN_HOSTS);
  // Asking for this URL on the app's own address is not a website request.
  if (kind.type === "main") return new Response("Not found", { status: 404 });

  const sb = publicReader();
  if (!sb) return page(503, "Temporarily unavailable", "Websites are not set up on this server.");

  let siteId: string | null = null;
  let slug: string | null = null;
  if (kind.type === "subdomain") slug = kind.slug;
  else {
    const d = await sb.from("site_domains").select("site_id").eq("domain", kind.host).eq("status", "active").maybeSingle();
    siteId = d.data?.site_id ?? null;
    if (!siteId) return page(404, "Nothing here yet", "This domain isn't connected to a website.");
  }

  const q = sb.from("sites").select("html, title").eq("published", true);
  const { data } = await (siteId ? q.eq("id", siteId) : q.eq("slug", slug!)).maybeSingle();
  if (!data) return page(404, "This website isn't published", "The address is free, or the owner has taken the site offline.");

  return new Response(data.html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": SANDBOX_CSP,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      Vary: "Host",
    },
  });
}
