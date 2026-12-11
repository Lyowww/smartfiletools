import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/i18n/config";
import { findSeoPage } from "@/lib/seo/pages";

/**
 * Share image for any indexable page: /og/hy/pdf/merge.png. Only addresses that are real pages produce an
 * image, so nobody can use this to draw arbitrary text.
 */
const SIZE = { width: 1200, height: 630 };

const TAGLINE: Record<Locale, string> = {
  en: "Free · No sign-up · Works in your browser",
  hy: "Անվճար · Առանց գրանցման · Աշխատում է բրաուզերում",
  ru: "Бесплатно · Без регистрации · Работает в браузере",
};

/** Tools that run on the device may say so; AI, API and info pages only say they are free. */
const ON_DEVICE = /^\/(pdf|convert|cv-builder|armenian-cv-builder|cv|image-to-text|armenian-ocr)(\/|$)/;
const FREE: Record<Locale, string> = { en: "Free to use", hy: "Անվճար", ru: "Бесплатно" };

async function font(origin: string, file: string) {
  const res = await fetch(new URL(`/fonts/${file}`, origin));
  return res.arrayBuffer();
}

const fits = (text: string) => (text.length > 60 ? 54 : text.length > 36 ? 68 : 84);

export async function GET(request: Request, { params }: { params: Promise<{ locale: string; slug: string[] }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const last = slug[slug.length - 1] ?? "";
  if (!last.endsWith(".png")) return new Response("Not found", { status: 404 });
  const parts = [...slug.slice(0, -1), last.slice(0, -4)];
  const route = parts.length === 1 && parts[0] === "index" ? "/" : `/${parts.join("/")}`;
  const page = findSeoPage(route);
  if (!page) return new Response("Not found", { status: 404 });

  const { heading } = page.text(locale);
  const origin = new URL(request.url).origin;
  const [bold, armenian] = await Promise.all([font(origin, "NotoSansDoc-Bold.ttf"), font(origin, "NotoSansArmenian-Bold.ttf")]);

  const svg = await readFile(path.join(process.cwd(), "src/app/icon.svg"), "utf8");
  const logo = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#f2f2f4", fontFamily: "Doc, Armenian", background: "linear-gradient(145deg,#1c1c24 0%,#08080a 55%,#030304 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 40, fontWeight: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={72} height={72} alt="" />
          smartfiletools
        </div>
        <div style={{ display: "flex", fontSize: fits(heading), fontWeight: 700, lineHeight: 1.1 }}>{heading}</div>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", padding: "12px 28px", borderRadius: 999, background: "#f2f2f4", color: "#0a0a0c", fontSize: 30, fontWeight: 700 }}>{route === "/" || ON_DEVICE.test(route) ? TAGLINE[locale] : FREE[locale]}</div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: "Doc", data: bold, weight: 700, style: "normal" },
        { name: "Armenian", data: armenian, weight: 700, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
