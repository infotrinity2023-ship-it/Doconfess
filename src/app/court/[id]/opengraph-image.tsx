import { ImageResponse } from "next/og";
import { getCase } from "@/lib/kalesh";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getCase(id, null).catch(() => null);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#f3e6c4",
          color: "#1c140c",
        }}
      >
        <div style={{ fontSize: 28 }}>Confess Times · Kalesh Court</div>
        <div style={{ fontSize: 56, fontWeight: 700 }}>{card?.title ?? "Kalesh"}</div>
        <div style={{ fontSize: 28, color: "#8f1d1d" }}>doconfess.com</div>
      </div>
    ),
    size,
  );
}
