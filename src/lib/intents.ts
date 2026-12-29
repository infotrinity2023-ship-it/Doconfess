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
    className: "bg-amber-400/15 text-amber-100 border-amber-300/25",
    labelKey: "needAdvice",
  },
  just_listen: {
    icon: "🤍",
    className: "bg-violet-400/15 text-violet-100 border-violet-300/25",
    labelKey: "justListen",
  },
  similar_experiences: {
    icon: "🫶",
    className: "bg-teal-400/15 text-teal-100 border-teal-300/25",
    labelKey: "similarExperiences",
  },
  different_perspectives: {
    icon: "🪞",
    className: "bg-pink-400/15 text-pink-100 border-pink-300/25",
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
