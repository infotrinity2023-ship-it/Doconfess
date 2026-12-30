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
          background: "#f3e6c4",
          color: "#1c140c",
        }}
      >
        <div style={{ fontSize: 28 }}>Confess Times · doconfess.com</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 16 }}>DoConfess</div>
        <div style={{ fontSize: 32, color: "#8f1d1d", marginTop: 18 }}>Feel free to express yourself</div>
      </div>
    ),
    size,
  );
}
