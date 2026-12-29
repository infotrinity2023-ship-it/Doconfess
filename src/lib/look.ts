import type { Category } from "./categories";
import { hashString } from "./alias";

export const CATEGORY_LOOK: Record<
  Category,
  { emoji: string; from: string; to: string; glow: string; chip: string }
> = {
  Love: { emoji: "❤️", from: "#fb7185", to: "#f472b6", glow: "rgba(251,113,133,0.35)", chip: "bg-rose-400/15 text-rose-50 border-rose-300/30" },
  Crush: { emoji: "💗", from: "#fb7185", to: "#fdba74", glow: "rgba(251,146,120,0.35)", chip: "bg-orange-400/15 text-orange-50 border-orange-300/30" },
  Family: { emoji: "🫶", from: "#fbbf24", to: "#f59e0b", glow: "rgba(251,191,36,0.32)", chip: "bg-amber-400/15 text-amber-50 border-amber-300/30" },
  "College/School": { emoji: "🎓", from: "#38bdf8", to: "#818cf8", glow: "rgba(56,189,248,0.32)", chip: "bg-sky-400/15 text-sky-50 border-sky-300/30" },
  Work: { emoji: "💼", from: "#818cf8", to: "#64748b", glow: "rgba(129,140,248,0.32)", chip: "bg-indigo-400/15 text-indigo-50 border-indigo-300/30" },
  Secrets: { emoji: "🤫", from: "#a855f7", to: "#6d28d9", glow: "rgba(168,85,247,0.35)", chip: "bg-purple-400/15 text-purple-50 border-purple-300/30" },
  Funny: { emoji: "😄", from: "#facc15", to: "#fb923c", glow: "rgba(250,204,21,0.32)", chip: "bg-yellow-300/15 text-yellow-50 border-yellow-200/30" },
  Regret: { emoji: "🌧️", from: "#94a3b8", to: "#64748b", glow: "rgba(148,163,184,0.3)", chip: "bg-slate-400/15 text-slate-50 border-slate-300/30" },
  "Mental health": { emoji: "🌿", from: "#2dd4bf", to: "#22d3ee", glow: "rgba(45,212,191,0.32)", chip: "bg-teal-400/15 text-teal-50 border-teal-300/30" },
  Other: { emoji: "✨", from: "#c4b5fd", to: "#f9a8d4", glow: "rgba(196,181,253,0.28)", chip: "bg-white/10 text-white border-white/15" },
};

const ANIMAL_EMOJI: Record<string, string> = {
  Owl: "🦉",
  Fox: "🦊",
  Wolf: "🐺",
  Cat: "🐱",
  Deer: "🦌",
  Raven: "🐦‍⬛",
  Tiger: "🐯",
  Panda: "🐼",
  Hawk: "🦅",
  Lynx: "🐱",
  Otter: "🦦",
  Koala: "🐨",
  Falcon: "🦅",
  Panther: "🐆",
  Sparrow: "🐦",
  Dolphin: "🐬",
};

export function categoryLook(category: string | null | undefined) {
  if (category && category in CATEGORY_LOOK) return CATEGORY_LOOK[category as Category];
  return CATEGORY_LOOK.Other;
}

export function aliasLook(alias: string) {
  const animal = alias.match(/Anonymous (\w+)/)?.[1] ?? "Owl";
  const hash = hashString(alias);
  const hue = hash % 360;
  return {
    emoji: ANIMAL_EMOJI[animal] ?? "✨",
    background: `linear-gradient(135deg, hsl(${hue} 80% 62%), hsl(${(hue + 48) % 360} 78% 52%))`,
  };
}
