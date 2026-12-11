import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SmartFileTools",
    short_name: "SmartFileTools",
    description: "SmartFileTools — free online PDF tools, converter, Armenian OCR and AI CV builder. No sign-up, no watermark.",
    start_url: "/",
    display: "standalone",
    background_color: "#030304",
    theme_color: "#0b0b0e",
    icons: [
      { src: "/icon.svg?v=2", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
