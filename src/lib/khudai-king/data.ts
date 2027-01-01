export const ROUND_SECONDS = 180;
export const MAP_HALF = 42;
export const BEST_KEY = "khudai-king-best";
export const GARAGE_KEY = "khudai-king-garage";
export const MUTE_KEY = "khudai-king-mute";

export type TreasureKind = "coins" | "sandook" | "chappal" | "tv" | "patra";
export type PowerKind = "turbo" | "magnet" | "bhains";
export type BreakKind = "wall" | "tank" | "matka" | "car";

export const TREASURES: Record<TreasureKind, { label: string; points: number; popup: string }> = {
  coins: { label: "Sone ke sikke", points: 15, popup: "Sikke chamak gaye!" },
  sandook: { label: "Dadi ka purana sandook", points: 40, popup: "Dadi ka purana sandook mil gaya!" },
  chappal: { label: "Jaadui chappal", points: 55, popup: "Jaadui chappal! Pair khud nachenge?" },
  tv: { label: "Tuta TV", points: 30, popup: "Tuta TV! Ab serial kaun dekhega?" },
  patra: { label: "Prem patra", points: 25, popup: "Prem patra mila... padhna mana hai!" },
};

export const POWER_LABEL: Record<PowerKind, string> = {
  turbo: "Turbo",
  magnet: "Magnet Bucket",
  bhains: "Bhains Rukawat",
};

export const DIG_COLORS = [
  { id: "peela", label: "Peela", hex: "#f0b429" },
  { id: "laal", label: "Laal", hex: "#e23b2f" },
  { id: "hara", label: "Hara", hex: "#2f9e44" },
  { id: "neela", label: "Neela", hex: "#2f6fed" },
  { id: "jamuni", label: "Jamuni", hex: "#7b4dff" },
] as const;

export const BOT_CREW = [
  { id: "bablu", name: "Bablu Bucket", color: "#e23b2f" },
  { id: "guddu", name: "Guddu Gear", color: "#2f9e44" },
  { id: "munna", name: "Munna Mitti", color: "#7b4dff" },
] as const;

export const TAUNTS = [
  "Arre meri khudai kyun bigaadi?!",
  "Jaa pehle licence le ke aa!",
  "Bucket chhota hai ya hausla?",
  "Yeh khet aaj mera hai!",
  "Keechad mein milte hain!",
  "Score dekh, phir muh khol!",
  "Dheere chal, dharti darr gayi!",
  "Pehle khudai seekh, phir baat kar!",
] as const;

export const SPOT_LAYOUT: { x: number; z: number; kind: TreasureKind }[] = [
  { x: -16, z: -12, kind: "coins" },
  { x: -6, z: -20, kind: "sandook" },
  { x: 8, z: -18, kind: "coins" },
  { x: 18, z: -10, kind: "chappal" },
  { x: -22, z: 2, kind: "tv" },
  { x: -8, z: 6, kind: "coins" },
  { x: 6, z: 4, kind: "patra" },
  { x: 16, z: 8, kind: "coins" },
  { x: -14, z: 18, kind: "sandook" },
  { x: 2, z: 16, kind: "coins" },
  { x: 14, z: 20, kind: "tv" },
  { x: 26, z: -2, kind: "chappal" },
];

export const BREAK_LAYOUT: { kind: BreakKind; x: number; z: number; hp: number; radius: number }[] = [
  { kind: "wall", x: 24, z: 24, hp: 3, radius: 2.2 },
  { kind: "wall", x: 28.5, z: 24, hp: 3, radius: 2.2 },
  { kind: "wall", x: 33, z: 24, hp: 3, radius: 2.2 },
  { kind: "tank", x: 30, z: 30, hp: 4, radius: 2.4 },
  { kind: "car", x: 22, z: 30, hp: 3, radius: 2.1 },
  { kind: "car", x: 34, z: 29, hp: 3, radius: 2.1 },
  { kind: "matka", x: 26, z: 28, hp: 1, radius: 1.1 },
  { kind: "matka", x: 32, z: 27, hp: 1, radius: 1.1 },
  { kind: "matka", x: -24, z: 14, hp: 1, radius: 1.1 },
  { kind: "matka", x: -20, z: 18, hp: 1, radius: 1.1 },
];

export const PUDDLES = [
  { x: 10, z: 12, r: 3.4 },
  { x: -12, z: -4, r: 3.1 },
  { x: 20, z: 16, r: 2.8 },
];

export const POWER_LAYOUT: { kind: PowerKind; x: number; z: number }[] = [
  { kind: "turbo", x: -4, z: -6 },
  { kind: "magnet", x: 12, z: -2 },
  { kind: "bhains", x: -18, z: 10 },
];

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function cleanDriverName(value: string): string {
  const trimmed = value.replace(/\s+/g, " ").trim().slice(0, 16);
  return trimmed || "Raja";
}
