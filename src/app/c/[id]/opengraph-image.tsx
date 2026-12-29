import { ImageResponse } from "next/og";
import { getConfession } from "@/lib/queries";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getConfession(id, null).catch(() => null);
  const text = card?.body ?? "An anonymous confession";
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
          background: "linear-gradient(135deg, #1a1030, #0b0914 55%, #3b1230)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 28, color: "#e9d5ff" }}>Confess Globe</div>
        <div style={{ fontSize: 44, lineHeight: 1.3 }}>{text.slice(0, 180)}</div>
        <div style={{ fontSize: 24, color: "#f9a8d4" }}>{card?.alias ?? "Anonymous"}</div>
      </div>
    ),
    size,
  );
}
