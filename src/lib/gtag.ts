/**
 * Google Ads conversions. Every function does nothing when its send_to value isn't configured or the tag isn't on the page.
 * No file names, text or anything the visitor typed is ever sent.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// The tag id is public. Unset uses the built-in one; set empty to turn the tag off.
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-18563852724";

// Unset uses the built-in label of the "Page view" conversion; set empty to turn it off.
const PAGEVIEW_SEND_TO = process.env.NEXT_PUBLIC_GADS_PAGEVIEW_SEND_TO ?? "AW-18563852724/LzmzCNH9j8gdELTT95NF";
const SIGNUP_SEND_TO = process.env.NEXT_PUBLIC_GADS_SIGNUP_SEND_TO;
const FILE_PROCESSED_SEND_TO = process.env.NEXT_PUBLIC_GADS_FILE_PROCESSED_SEND_TO;

/** Set by /auth/callback when an emailed link has just created an account; read once by the next page. */
export const SIGNUP_COOKIE = "gads_signup";

export function trackConversion(sendTo: string | undefined, params?: Record<string, unknown>) {
  if (!sendTo || typeof window === "undefined") return;
  window.gtag?.("event", "conversion", { send_to: sendTo, ...params });
}

let pageViewSent = false;

/** Once per visit: not on client-side navigation, nor on a reload or the full page load after signing in. */
export function trackPageView() {
  if (!PAGEVIEW_SEND_TO || pageViewSent || typeof window === "undefined" || !window.gtag) return;
  pageViewSent = true;
  try {
    if (sessionStorage.getItem("gads_pageview_sent")) return;
    sessionStorage.setItem("gads_pageview_sent", "1");
  } catch {
    /* no storage: the in-memory flag still covers this page load */
  }
  trackConversion(PAGEVIEW_SEND_TO);
}

type SignedInUser = { created_at?: string; email_confirmed_at?: string; last_sign_in_at?: string };

/**
 * True when this sign-in is the one that created the account: the email was confirmed (the first successful code or
 * link) moments before this sign-in. Both times come from Supabase, so the visitor's clock doesn't matter.
 */
export function isNewUser(user: SignedInUser): boolean {
  const confirmed = Date.parse(user.email_confirmed_at ?? user.created_at ?? "");
  const signedIn = Date.parse(user.last_sign_in_at ?? "");
  return Math.abs(signedIn - confirmed) < 2 * 60_000; // false if either date is missing (NaN)
}

/**
 * The registration conversion, at most once per account in this browser. Resolves when the hit has left (or after a
 * second), so the caller can safely navigate away.
 */
export function trackSignup(userId: string): Promise<void> {
  if (!SIGNUP_SEND_TO || typeof window === "undefined" || !window.gtag) return Promise.resolve();
  const key = `gads_signup_sent_${userId}`;
  try {
    if (localStorage.getItem(key)) return Promise.resolve();
    localStorage.setItem(key, "1");
  } catch {
    /* no storage: send it anyway */
  }
  return new Promise((resolve) => {
    trackConversion(SIGNUP_SEND_TO, { event_callback: () => resolve(), event_timeout: 1000 });
    setTimeout(resolve, 1000);
  });
}

/** Sends the registration left behind by /auth/callback, if any. */
export function trackPendingSignup() {
  const id = document.cookie.match(new RegExp(`(?:^|; )${SIGNUP_COOKIE}=([^;]+)`))?.[1];
  if (!id) return;
  document.cookie = `${SIGNUP_COOKIE}=; Max-Age=0; Path=/`;
  void trackSignup(decodeURIComponent(id));
}

/** Call once for each result the visitor gets. Never call it for a failure. */
export function trackFileProcessed(tool: string) {
  trackConversion(FILE_PROCESSED_SEND_TO, { tool });
}
