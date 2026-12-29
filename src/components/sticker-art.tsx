import { STICKER_LABELS, type StickerId } from "@/lib/stickers";

const FACE: Record<StickerId, { bg: string; eyes: string; mouth: string; extra?: string }> = {
  hug: { bg: "#fb7185", eyes: "happy", mouth: "smile", extra: "🤗" },
  "heart-eyes": { bg: "#f472b6", eyes: "heart", mouth: "smile" },
  crying: { bg: "#60a5fa", eyes: "sad", mouth: "frown", extra: "💧" },
  laughing: { bg: "#facc15", eyes: "laugh", mouth: "grin" },
  chai: { bg: "#f59e0b", eyes: "happy", mouth: "smile", extra: "☕" },
  "broken-heart": { bg: "#94a3b8", eyes: "sad", mouth: "frown", extra: "💔" },
  sparkle: { bg: "#c4b5fd", eyes: "star", mouth: "smile", extra: "✨" },
  fire: { bg: "#fb923c", eyes: "happy", mouth: "grin", extra: "🔥" },
  same: { bg: "#a78bfa", eyes: "happy", mouth: "smile" },
  "sending-love": { bg: "#fb7185", eyes: "heart", mouth: "kiss" },
  "you-got-this": { bg: "#34d399", eyes: "happy", mouth: "smile" },
  oops: { bg: "#fbbf24", eyes: "wide", mouth: "o" },
  blushing: { bg: "#fda4af", eyes: "happy", mouth: "smile" },
  secret: { bg: "#818cf8", eyes: "wink", mouth: "smile", extra: "🤫" },
  "mind-blown": { bg: "#f472b6", eyes: "wide", mouth: "o", extra: "💥" },
  facepalm: { bg: "#fdba74", eyes: "sad", mouth: "flat", extra: "🤦" },
  proud: { bg: "#38bdf8", eyes: "happy", mouth: "smile" },
  "virtual-hug": { bg: "#c084fc", eyes: "happy", mouth: "smile", extra: "🫶" },
  "bas-kar-pagle": { bg: "#f97316", eyes: "wink", mouth: "grin" },
  "dil-se": { bg: "#e11d48", eyes: "heart", mouth: "smile" },
  "arre-yaar": { bg: "#eab308", eyes: "wide", mouth: "o" },
  "sab-theek-hoga": { bg: "#2dd4bf", eyes: "happy", mouth: "smile" },
  thinking: { bg: "#93c5fd", eyes: "think", mouth: "flat" },
  sleepy: { bg: "#a5b4fc", eyes: "sleep", mouth: "flat", extra: "💤" },
  party: { bg: "#f472b6", eyes: "happy", mouth: "grin", extra: "🎉" },
  nervous: { bg: "#67e8f9", eyes: "wide", mouth: "flat" },
  grateful: { bg: "#86efac", eyes: "happy", mouth: "smile", extra: "🙏" },
  lonely: { bg: "#94a3b8", eyes: "sad", mouth: "frown" },
  wink: { bg: "#f9a8d4", eyes: "wink", mouth: "smile" },
  shocked: { bg: "#fde68a", eyes: "wide", mouth: "o" },
  cozy: { bg: "#fdba74", eyes: "happy", mouth: "smile", extra: "🧣" },
  peace: { bg: "#a5f3fc", eyes: "happy", mouth: "smile", extra: "✌️" },
};

function Eyes({ kind }: { kind: string }) {
  if (kind === "heart") {
    return (
      <>
        <text x="22" y="30" fontSize="10">❤️</text>
        <text x="40" y="30" fontSize="10">❤️</text>
      </>
    );
  }
  if (kind === "star") {
    return (
      <>
        <text x="22" y="30" fontSize="10">✨</text>
        <text x="40" y="30" fontSize="10">✨</text>
      </>
    );
  }
  if (kind === "laugh" || kind === "happy") {
    return (
      <>
        <path d="M22 28c2-3 6-3 8 0" fill="none" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 28c2-3 6-3 8 0" fill="none" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />
      </>
    );
  }
  if (kind === "sad") {
    return (
      <>
        <circle cx="26" cy="28" r="2.2" fill="#1f1230" />
        <circle cx="44" cy="28" r="2.2" fill="#1f1230" />
        <path d="M22 24c2 1 5 1 7 0" fill="none" stroke="#1f1230" strokeWidth="1.4" />
        <path d="M40 24c2 1 5 1 7 0" fill="none" stroke="#1f1230" strokeWidth="1.4" />
      </>
    );
  }
  if (kind === "wink") {
    return (
      <>
        <circle cx="26" cy="28" r="2.2" fill="#1f1230" />
        <path d="M40 28h8" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />
      </>
    );
  }
  if (kind === "sleep") {
    return (
      <>
        <path d="M22 28h8" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 28h8" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />
      </>
    );
  }
  if (kind === "think") {
    return (
      <>
        <circle cx="26" cy="28" r="2.2" fill="#1f1230" />
        <circle cx="44" cy="26" r="2.2" fill="#1f1230" />
      </>
    );
  }
  return (
    <>
      <circle cx="26" cy="28" r="2.6" fill="#1f1230" />
      <circle cx="44" cy="28" r="2.6" fill="#1f1230" />
    </>
  );
}

function Mouth({ kind }: { kind: string }) {
  if (kind === "grin") return <path d="M24 40c4 7 18 7 22 0" fill="#1f1230" />;
  if (kind === "frown") return <path d="M26 44c4-5 14-5 18 0" fill="none" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />;
  if (kind === "o") return <circle cx="35" cy="42" r="4" fill="#1f1230" />;
  if (kind === "flat") return <path d="M27 42h16" stroke="#1f1230" strokeWidth="2" strokeLinecap="round" />;
  if (kind === "kiss") return <path d="M31 41c2 3 6 3 8 0" fill="none" stroke="#1f1230" strokeWidth="2" />;
  return <path d="M25 40c4 6 16 6 20 0" fill="none" stroke="#1f1230" strokeWidth="2.2" strokeLinecap="round" />;
}

export function StickerArt({ id, size = 96 }: { id: StickerId; size?: number }) {
  const face = FACE[id];
  const label = STICKER_LABELS[id];
  const showLabel = label.length > 10 || /[A-Z]/.test(label) === false || label.includes(" ");
  return (
    <svg viewBox="0 0 70 78" width={size} height={size * 1.1} role="img" aria-label={label}>
      <circle cx="35" cy="34" r="28" fill={face.bg} />
      <Eyes kind={face.eyes} />
      <Mouth kind={face.mouth} />
      {face.extra && (
        <text x="50" y="18" fontSize="12">
          {face.extra}
        </text>
      )}
      {showLabel && (
        <text x="35" y="74" textAnchor="middle" fontSize="8" fill="#f8f1ff">
          {label}
        </text>
      )}
    </svg>
  );
}
