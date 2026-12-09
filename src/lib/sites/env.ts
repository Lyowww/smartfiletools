/** The domain published sites live under, e.g. "smartfiletools.app" → my-shop.smartfiletools.app. */
export const SITES_ROOT = (process.env.NEXT_PUBLIC_SITES_DOMAIN ?? "").trim().toLowerCase().replace(/^\*?\./, "");

/** Extra hostnames that belong to the app itself (for example a Vercel production alias). */
export const MAIN_HOSTS = (process.env.SITES_MAIN_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);
