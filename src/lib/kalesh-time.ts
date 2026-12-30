export const KALESH_CHOICES = ["a", "b", "both", "neither"] as const;
export type KaleshChoice = (typeof KALESH_CHOICES)[number];

export const KALESH_CATEGORIES = [
  "Relationship",
  "Friendship",
  "Office",
  "Family",
  "Roommate",
  "College",
  "Petty Kalesh",
  "Moral Dilemma",
] as const;
export type KaleshCategory = (typeof KALESH_CATEGORIES)[number];

export const VERDICT_LABEL: Record<KaleshChoice, string> = {
  a: "PARTY A DOSHI! 🔨",
  b: "PARTY B DOSHI! 🔨",
  both: "DONO DOSHI! 🔨",
  neither: "KISI KI GALTI NAHI",
};

export function isKaleshChoice(value: string | null | undefined): value is KaleshChoice {
  return !!value && (KALESH_CHOICES as readonly string[]).includes(value);
}

export function isKaleshCategory(value: string | null | undefined): value is KaleshCategory {
  return !!value && (KALESH_CATEGORIES as readonly string[]).includes(value);
}

export function istStamp(now = new Date()): { date: string; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")),
    minute: Number(get("minute")),
  };
}

export function verdictClosed(now = new Date()): boolean {
  return istStamp(now).hour >= 21;
}

export function msUntilVerdict(now = new Date()): number {
  const stamp = istStamp(now);
  if (stamp.hour >= 21) return 0;
  const minutesLeft = (21 - stamp.hour) * 60 - stamp.minute;
  return Math.max(0, minutesLeft) * 60_000;
}

export function dailyIndex(count: number, now = new Date()): number {
  if (count <= 0) return 0;
  const date = istStamp(now).date;
  let hash = 0;
  for (const char of date) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return hash % count;
}

export function rankForXp(xp: number): string {
  if (xp >= 50000) return "Chief Justice of Kalesh";
  if (xp >= 15000) return "Judge";
  if (xp >= 5000) return "Senior Advocate";
  if (xp >= 1500) return "Junior Advocate";
  if (xp >= 500) return "Senior Juror";
  return "Junior Juror";
}
