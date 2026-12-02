import { ImageResponse } from "next/og";
import { site } from "@/data/site";

/** Branded share card for WhatsApp, Facebook, LinkedIn etc. Used by every page. */
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(120% 120% at 80% 0%, #22355C 0%, #14213D 55%, #0B1426 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          borderBottom: "16px solid #E89424",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: 90, left: 120, width: 18, height: 18, borderRadius: 18, background: "#E89424" }} />
        <div style={{ position: "absolute", bottom: 110, right: 140, width: 14, height: 14, borderRadius: 14, background: "#E89424" }} />
        <div style={{ fontSize: 30, letterSpacing: 14, color: "#E89424", textTransform: "uppercase" }}>
          House of Brands
        </div>
        <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: 24, marginTop: 16, textTransform: "uppercase" }}>My Yuvan</div>
        <div style={{ width: 160, height: 2, background: "#E89424", marginTop: 28, marginBottom: 28 }} />
        <div style={{ fontSize: 44, letterSpacing: 2 }}>{site.tagline}</div>
        <div style={{ fontSize: 26, marginTop: 22, color: "rgba(255,255,255,0.75)", fontFamily: "sans-serif" }}>
          The trusted Maheshwari community network · Indore &amp; Mumbai
        </div>
      </div>
    ),
    size,
  );
}
