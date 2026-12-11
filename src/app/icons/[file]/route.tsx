import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/** Home-screen icons for the installable app: the site logo as PNG at the sizes browsers ask for. */
const ICONS: Record<string, { size: number; maskable: boolean }> = {
  "180.png": { size: 180, maskable: true }, // iPhone: needs a solid square, it rounds the corners itself
  "192.png": { size: 192, maskable: false },
  "512.png": { size: 512, maskable: false },
  "maskable-512.png": { size: 512, maskable: true },
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(ICONS).map((file) => ({ file }));

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const icon = ICONS[file];
  if (!icon) return new Response("Not found", { status: 404 });
  const svg = await readFile(path.join(process.cwd(), "src/app/icon.svg"), "utf8");
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  // A maskable icon keeps its picture inside the middle 80%, because the phone crops it to a shape.
  const logo = icon.maskable ? Math.round(icon.size * (icon.size === 180 ? 0.9 : 0.62)) : icon.size;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: icon.maskable ? "#0b0b0e" : "transparent" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={logo} height={logo} alt="" />
      </div>
    ),
    { width: icon.size, height: icon.size, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
