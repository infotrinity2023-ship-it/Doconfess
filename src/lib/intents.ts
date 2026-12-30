export const INTENTS = [
  "need_advice",
  "just_listen",
  "similar_experiences",
  "different_perspectives",
] as const;

export type Intent = (typeof INTENTS)[number];

export const DEFAULT_INTENT: Intent = "just_listen";

export function isIntent(value: string | null | undefined): value is Intent {
  return !!value && (INTENTS as readonly string[]).includes(value);
}

export const INTENT_META: Record<
  Intent,
  { icon: string; className: string; labelKey: "needAdvice" | "justListen" | "similarExperiences" | "differentPerspectives" }
> = {
  need_advice: {
    icon: "💡",
    className: "border-black/30 text-[#1c140c]",
    labelKey: "needAdvice",
  },
  just_listen: {
    icon: "🤍",
    className: "border-black/30 text-[#1c140c]",
    labelKey: "justListen",
  },
  similar_experiences: {
    icon: "🫶",
    className: "border-black/30 text-[#1c140c]",
    labelKey: "similarExperiences",
  },
  different_perspectives: {
    icon: "🪞",
    className: "border-black/30 text-[#1c140c]",
    labelKey: "differentPerspectives",
  },
};

export function commentPlaceholderKey(
  intent: Intent,
): "commentAdvice" | "commentListen" | "commentSimilar" | "commentPerspectives" {
  if (intent === "need_advice") return "commentAdvice";
  if (intent === "similar_experiences") return "commentSimilar";
  if (intent === "different_perspectives") return "commentPerspectives";
  return "commentListen";
}
