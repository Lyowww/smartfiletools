export const SITE = {
  name: "SmartFileTools",
  tagline: "Free online file tools: convert, edit and read popular document formats in your browser.",
  description: "SmartFileTools — free online PDF tools, converter, Armenian OCR and AI CV builder. No sign-up, no watermark.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en",
} as const;

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
