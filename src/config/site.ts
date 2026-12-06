export const SITE = {
  name: "SmartFileTools",
  tagline: "Free file tools for everyone — convert, edit and read any document, in your browser.",
  description:
    "100% free online file converter and PDF tools: convert PDF, Word, Excel, PowerPoint, images, HTML and more. OCR with Armenian support, free CV builder with 12+ templates and AI help. No sign-up, no upload, no watermark.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en",
} as const;

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
