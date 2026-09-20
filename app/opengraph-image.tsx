import { ImageResponse } from "next/og";

export const alt = "GospelArrow — Discover and Share Your Gift";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ background: "#171720", color: "#fff", display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", padding: "80px", width: "100%" }}>
      <div style={{ color: "#e8c44a", fontSize: 28, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" }}>GospelArrow</div>
      <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05, marginTop: 24, maxWidth: 900 }}>Discover and Share Your Gift</div>
      <div style={{ color: "#c5c3cc", fontSize: 30, marginTop: 28 }}>Talents · Testimonies · Community</div>
    </div>,
    size,
  );
}
