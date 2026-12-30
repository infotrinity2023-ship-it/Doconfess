import type { Category } from "./categories";
import { hashString } from "./alias";

export const CATEGORY_LOOK: Record<
  Category,
  { emoji: string; from: string; to: string; glow: string; chip: string }
> = {
  Love: { emoji: "❤️", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Crush: { emoji: "💗", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Family: { emoji: "🫶", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  "College/School": { emoji: "🎓", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Work: { emoji: "💼", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Secrets: { emoji: "🤫", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Funny: { emoji: "😄", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Regret: { emoji: "🌧️", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  "Mental health": { emoji: "🌿", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
  Other: { emoji: "✨", from: "#8f1d1d", to: "#b45309", glow: "rgba(143,29,29,0.18)", chip: "border-black/30 text-[#1c140c]" },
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
