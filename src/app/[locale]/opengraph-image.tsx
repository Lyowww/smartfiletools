import { ImageResponse } from "next/og";

export const alt = "SmartFileTools — free file converter, PDF tools, OCR and CV builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, color: "white", background: "linear-gradient(135deg,#312e81 0%,#6d28d9 55%,#db2777 100%)" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, opacity: 0.9 }}>SmartFileTools</div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1.05, marginTop: 24 }}>Turn any file into any other.</div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 36, opacity: 0.92 }}>PDF · Word · Excel · Images · OCR · CV templates</div>
        <div style={{ display: "flex", marginTop: 40 }}>
          <div style={{ display: "flex", padding: "12px 28px", borderRadius: 999, background: "white", color: "#4c1d95", fontSize: 32, fontWeight: 800 }}>100% FREE · EN · HY · RU</div>
        </div>
      </div>
    ),
    size,
  );
}
