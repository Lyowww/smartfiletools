/**
 * Outbound and "same as" links. Fill these in through environment variables (see .env.example);
 * anything left empty is simply left out of the pages and the structured data.
 */
const env = (v: string | undefined) => (v ?? "").trim();

/** Chrome Web Store page of the extension. The variable overrides it, for example for a test listing. */
export const CHROME_STORE_URL =
  env(process.env.NEXT_PUBLIC_CHROME_STORE_URL) || "https://chromewebstore.google.com/detail/smartfiletools-ocr-pdf-ai/godpfllbmjdjakimajhfbdlamipdjibp";

// TODO: set NEXT_PUBLIC_SAMEAS_GITHUB, NEXT_PUBLIC_SAMEAS_LINKEDIN and NEXT_PUBLIC_SAMEAS_PRODUCTHUNT in Vercel.
/** Profiles that belong to SmartFileTools, used as Organization "sameAs" in structured data. */
export const SAME_AS: string[] = [
  process.env.NEXT_PUBLIC_SAMEAS_LINKEDIN,
  process.env.NEXT_PUBLIC_SAMEAS_GITHUB,
  process.env.NEXT_PUBLIC_SAMEAS_PRODUCTHUNT,
  CHROME_STORE_URL,
]
  .map(env)
  .filter(Boolean);

/** Public contact address shown on the About page. Override with NEXT_PUBLIC_CONTACT_EMAIL. OTP codes are sent from noreply@ (see MAIL_FROM). */
export const CONTACT_EMAIL = env(process.env.NEXT_PUBLIC_CONTACT_EMAIL) || "info@smartfiletools.app";
