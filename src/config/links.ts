/**
 * Outbound and "same as" links. Fill these in through environment variables (see .env.example);
 * anything left empty is simply left out of the pages and the structured data.
 */
const env = (v: string | undefined) => (v ?? "").trim();

/** Chrome Web Store page of the extension. Empty until the extension is published. */
export const CHROME_STORE_URL = env(process.env.NEXT_PUBLIC_CHROME_STORE_URL);

/** Profiles that belong to SmartFileTools, used as Organization "sameAs" in structured data. */
export const SAME_AS: string[] = [
  process.env.NEXT_PUBLIC_SAMEAS_LINKEDIN,
  process.env.NEXT_PUBLIC_SAMEAS_GITHUB,
  process.env.NEXT_PUBLIC_SAMEAS_PRODUCTHUNT,
  CHROME_STORE_URL,
]
  .map(env)
  .filter(Boolean);

/** Public contact address shown on the About page. Empty = not shown (TODO: set NEXT_PUBLIC_CONTACT_EMAIL). */
export const CONTACT_EMAIL = env(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
