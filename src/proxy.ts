import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { classifyHost } from "@/lib/sites/config";
import { MAIN_HOSTS, SITES_ROOT } from "@/lib/sites/env";
import { isLocale, localePath, negotiateLocale, splitLocale } from "@/i18n/config";

/**
 * 1. Sends every un-prefixed URL to the visitor's language ("/pdf" → "/hy/pdf") so each language has its own indexable URL.
 * 2. Sends requests for a published website (name.smartfiletools.app or a visitor's own domain) to its page.
 * 3. Refreshes the Supabase auth session cookie on navigation (no-op when Supabase isn't configured).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // A published website: every path on its address shows the site, never the app.
  if (classifyHost(request.headers.get("host"), SITES_ROOT, MAIN_HOSTS).type !== "main") {
    return NextResponse.rewrite(new URL("/sites-serve", request.url));
  }
  const { locale } = splitLocale(pathname);
  if (!locale) {
    const cookie = request.cookies.get("NEXT_LOCALE")?.value;
    const preferred = isLocale(cookie) ? cookie : negotiateLocale(request.headers.get("accept-language"));
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferred, pathname);
    url.search = search;
    const res = NextResponse.redirect(url, 307);
    res.headers.set("Vary", "Accept-Language, Cookie");
    return res;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !anon) return response;

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Signed-out visitors have no session cookie: nothing to refresh, so no database round trip at all.
  // getClaims() checks the token's signature locally and only goes to the network when it has to refresh it.
  if (request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))) {
    await supabase.auth.getClaims();
  }
  return response;
}

export const config = {
  // Skip API, auth callback, embeddable widgets, Next internals, metadata files and static assets.
  matcher: ["/((?!api/|auth/|embed/|og/|admin|_next/|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|llms.txt|icon.svg|opengraph-image|.*\\.(?:png|jpg|jpeg|svg|webp|mjs|js|wasm|txt|xml|json|ico|ttf|woff2)$).*)"],
};
