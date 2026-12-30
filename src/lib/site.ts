export const SITE_URL = "https://doconfess.com";

export const SITE_TITLE = "DoConfess - Anonymous Confessions, Gossip and Vent";

export const SITE_DESCRIPTION =
  "Feel free to express yourself. DoConfess is an anonymous place for confessions, gossip, venting, life stories, and polls.";

export const SITE_KEYWORDS = [
  "DoConfess",
  "anonymous confessions",
  "gossip",
  "vent",
  "Hinglish confessions",
  "anonymous stories",
  "polls",
];

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function postShareUrl(id: string): string {
  return absoluteUrl(`/c/${id}`);
}

export function postTitle(title: string | null | undefined, body: string): string {
  const named = title?.trim();
  if (named) return named;
  const words = body.trim().split(/\s+/).filter(Boolean).slice(0, 8).join(" ");
  return words || "Anonymous post";
}

export function postExcerpt(body: string, max = 155): string {
  const text = body.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}
