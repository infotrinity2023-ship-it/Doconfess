import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          background: "linear-gradient(135deg, #07060f, #1a1030 45%, #3b1238)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 28, color: "#e9d5ff" }}>Anonymous · Worldwide</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 16 }}>Confess Globe</div>
        <div style={{ fontSize: 32, color: "#f9a8d4", marginTop: 18 }}>Say it once. Stay unnamed.</div>
      </div>
    ),
    size,
  );
}
