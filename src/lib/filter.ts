import { foldDigits, graphemeLength, normalizeText, wordCount } from "./unicode";
import { MAX_COMMENT_CHARS, MAX_CONFESSION_CHARS, MAX_CONFESSION_WORDS, MAX_TITLE_CHARS } from "./categories";

export type FilterCode = "empty" | "too_long" | "personal" | "spam" | "hate" | "illegal";

export type FilterResult =
  | { ok: true; text: string }
  | { ok: false; code: FilterCode; message: string };

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const HANDLE = /(^|[\s([{])@[a-z0-9._]{2,30}\b/i;
const URL =
  /\b(?:https?:\/\/|www\.)\S+|\b(?:bit\.ly|t\.me|wa\.me|tinyurl\.com|instagram\.com|facebook\.com|fb\.com|twitter\.com|x\.com|snapchat\.com|tiktok\.com)\/\S+/i;
const PHONE_CHUNK = /(?:\+?\d[\d\s().-]{8,}\d)/;
const ADDRESS =
  /\b(?:flat|house|apt|apartment|plot)\s*(?:no\.?|number|#)?\s*\d+|\b\d{1,5}\s+[a-z0-9.'-]+\s+(?:street|st|road|rd|avenue|ave|lane|ln|nagar|colony|sector|block|marg|chowk)\b|\b(?:pin|pincode|zip)\s*[:\-]?\s*\d{5,6}\b/i;
const NAME_PATTERN =
  /\b(?:my name is|i am|i'm|mera naam|mera name|his name is|her name is|uska naam|uski naam)\s+[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20})+\b/;
const NAME_PATTERN_LOOSE =
  /\b(?:my name is|mera naam|his name is|her name is)\s+[a-z]{2,20}\s+[a-z]{2,20}\b/i;

const SLURS = [
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "chink",
  "kike",
  "spic",
  "raghead",
  "paki",
  "chamar",
  "bhangi",
  "madarchod",
  "behenchod",
  "bhenchod",
  "madarchodd",
];

const ILLEGAL = [
  "child porn",
  "child pornography",
  "cp links",
  "underage sex",
  "sex with minor",
  "rape a child",
];

function digitCount(text: string): number {
  return (text.match(/\d/g) ?? []).length;
}

function looksLikePhone(text: string): boolean {
  const folded = foldDigits(text);
  const matches = folded.match(new RegExp(PHONE_CHUNK, "g")) ?? [];
  for (const match of matches) {
    const digits = digitCount(match);
    if (digits >= 10 && digits <= 15) return true;
  }
  const compact = folded.replace(/[^\d+]/g, "");
  if (/(?:\+|00)?\d{10,15}/.test(compact) && digitCount(compact) >= 10) {
    const stripped = folded.replace(/\d{4}/g, (year) => {
      const n = Number(year);
      return n >= 1900 && n <= 2100 ? "YEAR" : year;
    });
    if (digitCount(stripped.replace(/YEAR/g, "")) >= 10) return true;
  }
  return false;
}

export function filterContent(
  raw: string,
  kind: "confession" | "comment" | "title",
  options?: { allowEmpty?: boolean },
): FilterResult {
  const text = normalizeText(raw);
  if (!text) {
    if (options?.allowEmpty) return { ok: true, text: "" };
    return { ok: false, code: "empty", message: "Write something before posting." };
  }
  if (kind === "confession") {
    if (wordCount(text) > MAX_CONFESSION_WORDS) {
      return { ok: false, code: "too_long", message: `Keep it under ${MAX_CONFESSION_WORDS.toLocaleString("en-US")} words.` };
    }
    if (text.length > MAX_CONFESSION_CHARS) {
      return { ok: false, code: "too_long", message: `Keep it under ${MAX_CONFESSION_CHARS.toLocaleString("en-US")} characters.` };
    }
  } else {
    const max = kind === "title" ? MAX_TITLE_CHARS : MAX_COMMENT_CHARS;
    if (graphemeLength(text) > max) {
      return {
        ok: false,
        code: "too_long",
        message: `Keep it under ${max} characters.`,
      };
    }
  }

  const folded = foldDigits(text);
  const lower = folded.toLowerCase();

  if (EMAIL.test(folded) || HANDLE.test(folded) || looksLikePhone(folded) || ADDRESS.test(folded) || NAME_PATTERN.test(text) || NAME_PATTERN_LOOSE.test(text)) {
    return {
      ok: false,
      code: "personal",
      message:
        "Please remove personal info like phone numbers, emails, addresses, @handles, or real names. Keep it anonymous.",
    };
  }

  if (URL.test(folded)) {
    return {
      ok: false,
      code: "spam",
      message: "Links are not allowed here. Share the feeling, not a URL.",
    };
  }

  for (const slur of SLURS) {
    const re = new RegExp(`(?:^|[^a-z])${slur}(?:$|[^a-z])`, "i");
    if (re.test(lower)) {
      return {
        ok: false,
        code: "hate",
        message: "This wording is not allowed. Please rewrite without slurs or hate.",
      };
    }
  }

  for (const phrase of ILLEGAL) {
    if (lower.includes(phrase)) {
      return {
        ok: false,
        code: "illegal",
        message: "This content cannot be posted.",
      };
    }
  }

  return { ok: true, text };
}

export function filterTitle(raw: string | null | undefined): FilterResult | { ok: true; text: null } {
  const text = normalizeText(raw ?? "");
  if (!text) return { ok: true, text: null };
  return filterContent(text, "title");
}
