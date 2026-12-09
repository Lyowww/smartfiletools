/** Pure helpers for published websites: names, domains and which request belongs to which site. */

export const MAX_SITE_BYTES = 3 * 1024 * 1024;
export const SITE_LIMIT = { free: 3, pro: 25 } as const;

/** Addresses that would collide with our own pages or look like official ones. */
export const RESERVED_SLUGS = new Set([
  "www", "app", "api", "admin", "mail", "email", "smtp", "ftp", "dashboard", "login", "auth", "cdn", "static", "assets",
  "docs", "status", "blog", "support", "help", "sites", "site", "ns1", "ns2", "vercel", "smartfiletools", "smartfile",
  "files", "convert", "pdf", "ocr", "translate", "billing", "account", "root", "localhost", "test", "staging", "dev",
]);

const SLUG = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** "My Café 2025!" → "my-caf-2025". Never returns something invalid: falls back to "my-site". */
export function slugify(input: string): string {
  const base = input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\.[a-z0-9]{1,5}$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return base.length >= 3 ? base : "my-site";
}

export type SlugProblem = "short" | "long" | "chars" | "reserved";

export function slugProblem(slug: string): SlugProblem | null {
  if (slug.length < 3) return "short";
  if (slug.length > 40) return "long";
  if (!SLUG.test(slug)) return "chars";
  if (RESERVED_SLUGS.has(slug)) return "reserved";
  return null;
}

/** Normalises what a person types or pastes ("https://www.Example.com/") into a bare lowercase host. */
export function cleanDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;

/** Why a custom domain can't be used, or null when it can. `root` is our own sites domain. */
export function domainProblem(domain: string, root: string): "invalid" | "ours" | "ip" | null {
  if (domain.length > 253 || domain.length < 4) return "invalid";
  if (/^\d+(\.\d+){3}$/.test(domain)) return "ip";
  if (domain === "localhost" || domain.endsWith(".localhost") || domain.endsWith(".vercel.app")) return "ours";
  if (root && (domain === root || domain.endsWith(`.${root}`))) return "ours";
  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((l) => LABEL.test(l))) return "invalid";
  if (!/^[a-z]{2,}$/.test(labels.at(-1) ?? "") && !/^xn--[a-z0-9-]+$/.test(labels.at(-1) ?? "")) return "invalid";
  return null;
}

/** An apex domain (example.com) uses A records; anything deeper (www.example.com) uses a CNAME. */
export function isApex(domain: string): boolean {
  const labels = domain.split(".");
  if (labels.length <= 2) return true;
  // Common two-part public suffixes: example.co.uk is still an apex.
  return labels.length === 3 && /^(co|com|org|net|gov|ac)$/.test(labels[1] ?? "") && (labels[2]?.length ?? 0) === 2;
}

export type HostKind = { type: "main" } | { type: "subdomain"; slug: string } | { type: "custom"; host: string };

/**
 * Decides what a request's Host header is for.
 * - the app itself (the root domain, www, localhost, Vercel preview URLs, anything in `extraMain`)
 * - a published site on a subdomain (slug.root, or slug.localhost while developing)
 * - anything else with a dot is treated as a visitor's custom domain
 */
export function classifyHost(rawHost: string | null | undefined, root: string, extraMain: string[] = []): HostKind {
  const host = (rawHost ?? "").toLowerCase().replace(/:\d+$/, "");
  if (!host) return { type: "main" };
  const main = new Set([root, root && `www.${root}`, "localhost", "127.0.0.1", "[::1]", ...extraMain.map((h) => h.toLowerCase())].filter(Boolean));
  if (main.has(host) || host.endsWith(".vercel.app")) return { type: "main" };
  if (host.endsWith(".localhost")) {
    const slug = host.slice(0, -".localhost".length);
    return slug && !slug.includes(".") ? { type: "subdomain", slug } : { type: "main" };
  }
  if (root && host.endsWith(`.${root}`)) {
    const slug = host.slice(0, -(root.length + 1));
    return slug && !slug.includes(".") ? { type: "subdomain", slug } : { type: "main" };
  }
  return host.includes(".") ? { type: "custom", host } : { type: "main" };
}

/** The public address of a published site. */
export function siteUrl(slug: string, root: string, origin: string): string {
  if (root) return `https://${slug}.${root}`;
  const u = new URL(origin);
  return `${u.protocol}//${slug}.localhost${u.port ? `:${u.port}` : ""}`;
}

/** The DNS values a visitor sets at their registrar. These are Vercel's published, fixed values. */
export const DNS_TARGETS = { a: "76.76.21.21", cname: "cname.vercel-dns.com", ns: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"] } as const;
