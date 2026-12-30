import type { ConfessionCard } from "./types";
import { countryOf } from "./countries";
import { postShareUrl } from "./site";

export async function downloadShareCard(card: ConfessionCard) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#07060f";
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = "rgba(124,58,237,0.28)";
  ctx.beginPath();
  ctx.arc(180, 220, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(219,39,119,0.22)";
  ctx.beginPath();
  ctx.arc(920, 420, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(37,99,235,0.2)";
  ctx.beginPath();
  ctx.arc(240, 1600, 280, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(20,184,166,0.12)";
  ctx.beginPath();
  ctx.arc(900, 1500, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f6f1ff";
  ctx.font = "600 42px sans-serif";
  ctx.fillText("DoConfess", 90, 160);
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
  const excerpt = card.body.length > 280 ? `${card.body.slice(0, 277).trimEnd()}…` : card.body;
  wrapText(ctx, `“${excerpt}”`, 90, bodyTop, 900, 74);

  ctx.fillStyle = "#b7aecb";
  ctx.font = "30px sans-serif";
  ctx.fillText(card.alias, 90, 1720);
  ctx.fillText("Feel free to express yourself", 90, 1770);
  ctx.fillText(postShareUrl(card.id), 90, 1820);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `doconfess-${card.id.slice(0, 8)}.png`;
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
