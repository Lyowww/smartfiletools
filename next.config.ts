import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const office = process.env.ONLYOFFICE_URL ?? "";
const tessdata = process.env.NEXT_PUBLIC_TESSDATA_URL ? new URL(process.env.NEXT_PUBLIC_TESSDATA_URL).origin : "";

// Google Analytics (when configured) and the Google Ads tag. Neither loads before the visitor agrees.
const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID);
const ads = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID !== "";
const gaScript = ga || ads ? "https://www.googletagmanager.com" : "";
const adsHosts = ads ? "https://www.googleadservices.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://www.google.com https://google.com https://www.google.am https://pagead2.googlesyndication.com" : "";
const gaSend = `${ga ? "https://*.google-analytics.com https://*.analytics.google.com" : ""} ${gaScript} ${adsHosts}`;
const adsScript = ads ? "https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com" : "";

// Tesseract.js loads its worker, WASM core and language data from jsDelivr by default.
const cdn = "https://cdn.jsdelivr.net";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${cdn} ${office} ${gaScript} ${adsScript}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${gaSend}`,
  "font-src 'self' data:",
  `connect-src 'self' blob: data: ${gaSend} ${cdn} ${tessdata} ${supabase} ${supabase.replace("https://", "wss://")}`,
  "worker-src 'self' blob:",
  `frame-src ${[office, ads ? "https://www.googletagmanager.com" : ""].filter(Boolean).join(" ") || "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
]
  .map((d) => d.replace(/\s+/g, " ").trim())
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
      // The embeddable widgets, and only they, may be framed by other sites. A later rule wins.
      { source: "/embed/:path*", headers: [{ key: "Content-Security-Policy", value: csp.replace("frame-ancestors 'none'", "frame-ancestors *") }] },
    ];
  },
};

export default nextConfig;
