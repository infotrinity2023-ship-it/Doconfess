import type { ConfessionCard } from "./types";
import { countryOf } from "./countries";

export async function downloadShareCard(card: ConfessionCard) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
  gradient.addColorStop(0, "#1a1030");
  gradient.addColorStop(0.5, "#0b0914");
  gradient.addColorStop(1, "#2a1030");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = "rgba(192,132,252,0.18)";
  ctx.beginPath();
  ctx.arc(180, 220, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(244,114,182,0.16)";
  ctx.beginPath();
  ctx.arc(920, 1600, 260, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f6f1ff";
  ctx.font = "600 42px sans-serif";
  ctx.fillText("Confess Globe", 90, 160);
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "28px sans-serif";
  const country = countryOf(card.countryCode);
  ctx.fillText(`${card.category ?? "Confession"}  ${country ? country.flag + " " + country.name : ""}`, 90, 220);

  let bodyTop = 420;
  if (card.title) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 48px sans-serif";
    wrapText(ctx, card.title, 90, 340, 900, 58);
    bodyTop = 460;
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "500 54px sans-serif";
  wrapText(ctx, `“${card.body}”`, 90, bodyTop, 900, 74);

  ctx.fillStyle = "#b7aecb";
  ctx.font = "30px sans-serif";
  ctx.fillText(card.alias, 90, 1720);
  ctx.fillText("confess anonymously", 90, 1770);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `confess-globe-${card.id.slice(0, 8)}.png`;
  a.click();
  URL.revokeObjectURL(url);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
      if (yy > 1600) break;
    } else {
      line = test;
    }
  }
  if (line && yy <= 1600) ctx.fillText(line, x, yy);
}
