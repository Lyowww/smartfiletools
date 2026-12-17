import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const office = process.env.ONLYOFFICE_URL ?? "";
const tessdata = process.env.NEXT_PUBLIC_TESSDATA_URL ? new URL(process.env.NEXT_PUBLIC_TESSDATA_URL).origin : "";

// Google Analytics (when configured, only after the visitor agrees) and the Google Ads tag (no cookies before that).
const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID);
const ads = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID !== "";
const google = (sources: string[]) => (ga || ads ? sources : []);

const googleScript = google(["https://*.googletagmanager.com", "https://www.googleadservices.com", "https://googleads.g.doubleclick.net", "https://www.google.com"]);

// Hosts the Google tag sends its hits to, as images or as requests.
const googleHits = google([
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
  "https://*.g.doubleclick.net",
  "https://ad.doubleclick.net",
  "https://www.google.com",
  "https://google.com",
  "https://www.google.am",
  "https://www.googleadservices.com",
  "https://pagead2.googlesyndication.com",
]);

const googleFrames = google(["https://td.doubleclick.net", "https://www.googletagmanager.com"]);

// Tesseract.js loads its worker, WASM core and language data from jsDelivr by default.
const cdn = "https://cdn.jsdelivr.net";

const scripts = ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'", cdn, office, ...googleScript, isDev ? "'unsafe-eval'" : ""];
const frames = [office, ...googleFrames].filter(Boolean);

// One entry per directive. Empty strings (unset settings) are dropped.
const policy: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": scripts,
  "script-src-elem": scripts,
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "blob:", "data:", ...googleHits],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'", "blob:", "data:", ...googleHits, cdn, tessdata, supabase, supabase.replace("https://", "wss://")],
  "worker-src": ["'self'", "blob:"],
  "frame-src": frames.length ? frames : ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

const csp = Object.entries(policy)
  .map(([directive, sources]) => [directive, ...new Set(sources.filter(Boolean))].join(" "))
  .join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The public API reads PDF text with pdf.js, which has to load its own files at run time.
  serverExternalPackages: ["pdfjs-dist"],
  async redirects() {
    return [
      // The public API documentation lives at /developers.
      { source: "/:locale(en|hy|ru)/api-docs", destination: "/:locale/developers", permanent: true },
      { source: "/api-docs", destination: "/en/developers", permanent: true },
      // The "Armenian CV builder" page is English only; in Armenian and Russian it is the CV builder itself.
      { source: "/:locale(hy|ru)/armenian-cv-builder", destination: "/:locale/cv-builder", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Published websites (sites-serve) bring their own sandbox policy, so the app's CSP is not stacked on top.
        source: "/:path((?!sites-serve).*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      // The test copy (dev.smartfiletools.app) must never be indexed: its pages duplicate the real site.
      { source: "/:path*", has: [{ type: "host", value: "(?:dev|staging)\\..+" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Files that are not pages (fonts, manifest, favicon) should not compete in search results.
      { source: "/_next/static/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/manifest.webmanifest", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/favicon.ico", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // The embeddable widgets, and only they, may be framed by other sites. A later rule wins.
      { source: "/embed/:path*", headers: [{ key: "Content-Security-Policy", value: csp.replace("frame-ancestors 'none'", "frame-ancestors *") }] },
    ];
  },
};

export default nextConfig;
