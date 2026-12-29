export const CATEGORIES = [
  "Love",
  "Crush",
  "Family",
  "College/School",
  "Work",
  "Secrets",
  "Funny",
  "Regret",
  "Mental health",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: string | null | undefined): value is Category {
  return !!value && (CATEGORIES as readonly string[]).includes(value);
}

export const REACTIONS = ["❤️", "☕", "😂", "😮", "😢", "🤗", "🔥"] as const;
export type Reaction = (typeof REACTIONS)[number];

export function isReaction(value: string | null | undefined): value is Reaction {
  return !!value && (REACTIONS as readonly string[]).includes(value);
}

export const REPORT_REASONS = [
  "harassment",
  "personal_info",
  "hate",
  "minors",
  "self_harm",
  "spam",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export function isReportReason(value: string | null | undefined): value is ReportReason {
  return !!value && (REPORT_REASONS as readonly string[]).includes(value);
}

export const REPORT_HIDE_THRESHOLD = 3;
export const MAX_CONFESSION_WORDS = 10000;
export const MAX_CONFESSION_CHARS = 70000;
export const MAX_COMMENT_CHARS = 500;
export const MAX_TITLE_CHARS = 80;
