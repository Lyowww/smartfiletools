import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

const PRIVATE = [
  "/api/",
  "/auth/",
  "/admin",
  "/embed/",
  "/*/dashboard",
  "/*/login",
  "/*/office",
  "/*/workspace",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // AI search crawlers are welcome: the whole site is public, free information.
      {
        userAgent: [
          "Googlebot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "PerplexityBot",
          "Google-Extended",
          "Applebot-Extended",
          "Bingbot",
          "YandexBot",
        ],
        allow: "/",
        disallow: PRIVATE,
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
