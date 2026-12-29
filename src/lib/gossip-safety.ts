const MESSAGE =
  "Gossip mein asli naam ya pehchaan mat daalo, jaise 'meri colleague' ya 'mera boss' likho.";

const STOP = new Set(
  [
    "thank",
    "god",
    "dear",
    "the",
    "this",
    "that",
    "with",
    "from",
    "office",
    "college",
    "family",
    "best",
    "friend",
    "boss",
    "colleague",
    "manager",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
    "january",
    "february",
    "march",
    "april",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
    "new",
    "year",
    "delhi",
    "mumbai",
    "india",
    "united",
    "states",
    "happy",
    "good",
    "night",
    "morning",
    "tea",
    "day",
    "poster",
    "sahi",
    "galat",
    "dono",
    "kuch",
    "keh",
    "nahi",
    "sakte",
    "today",
    "yesterday",
    "meeting",
    "standup",
    "campus",
    "school",
    "university",
  ].map((word) => word.toLowerCase()),
);

const COMPANIES = [
  "infosys",
  "tcs",
  "wipro",
  "hcl",
  "accenture",
  "cognizant",
  "google",
  "amazon",
  "microsoft",
  "flipkart",
  "reliance",
  "hdfc",
  "icici",
  "byju",
  "zomato",
  "swiggy",
];

const SCHOOLS = [
  "iit",
  "nit",
  "iiit",
  "bits",
  "delhi university",
  "mumbai university",
  "anna university",
  "jadavpur",
  "lovely professional",
  "amity",
  "srm",
  "vit",
  "christ university",
];

const PERSON_CUES =
  /\b(boss|colleague|coworker|manager|friend|ex|saas|chachi|bhabhi|sir|madam|senior|classmate|teacher|student|professor|principal|he|she|his|her|uska|uski|mera|meri|naam|named|called)\b/i;

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const HANDLE = /(^|[\s([{])@[a-z0-9._]{2,30}\b/i;
const PHONE = /(?:\+?\d[\d\s().-]{8,}\d)/;
const ADDRESS =
  /\b(?:flat|house|apt|apartment|plot)\s*(?:no\.?|number|#)?\s*\d+|\b\d{1,5}\s+[a-z0-9.'-]+\s+(?:street|st|road|rd|avenue|ave|lane|ln|nagar|colony|sector|block|marg|chowk)\b|\b(?:pin|pincode|zip)\s*[:\-]?\s*\d{5,6}\b/i;

function looksLikeFullName(text: string): boolean {
  const matches = text.match(/\b[A-Z][a-z]{1,20}\s+[A-Z][a-z]{1,20}\b/g) ?? [];
  return matches.some((match) => {
    const [first, second] = match.toLowerCase().split(/\s+/);
    return !!first && !!second && !STOP.has(first) && !STOP.has(second);
  });
}

function namedPerson(text: string): boolean {
  return (
    /\b(?:mr|mrs|ms|miss|shri|smt|dr)\.?\s+[A-Z][a-z]{1,20}\b/.test(text) ||
    /\b(?:named|called|naam)\s+[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20})?\b/.test(text) ||
    /\b(?:boss|colleague|coworker|manager|friend|ex|best friend)\s+[A-Z][a-z]{2,20}\b/.test(text)
  );
}

function orgTokens(text: string): number[] {
  const lower = text.toLowerCase();
  const hits: number[] = [];
  for (const name of [...COMPANIES, ...SCHOOLS]) {
    let from = 0;
    while (from < lower.length) {
      const at = lower.indexOf(name, from);
      if (at < 0) break;
      const before = at === 0 || !/[a-z0-9]/.test(lower[at - 1] ?? "");
      const after = at + name.length >= lower.length || !/[a-z0-9]/.test(lower[at + name.length] ?? "");
      if (before && after) hits.push(at);
      from = at + name.length;
    }
  }
  return hits;
}

function nearbyPerson(text: string, index: number): boolean {
  const start = Math.max(0, index - 48);
  const window = text.slice(start, Math.min(text.length, index + 48));
  if (PERSON_CUES.test(window) || looksLikeFullName(window) || namedPerson(window)) return true;
  const words = window.match(/\b[A-Z][a-z]{2,20}\b/g) ?? [];
  return words.some((word) => !STOP.has(word.toLowerCase()));
}

function companyOrSchoolWithPerson(text: string): boolean {
  if (/\b(?:works? at|working at|job at|padhta hai|padhti hai)\s+[A-Z][\w&.-]{1,40}/.test(text)) return true;
  if (/\b(?:pvt\.?\s*ltd|private limited)\b/i.test(text) && (PERSON_CUES.test(text) || looksLikeFullName(text))) {
    return true;
  }
  return orgTokens(text).some((index) => nearbyPerson(text, index));
}

function contactDetail(text: string): boolean {
  if (EMAIL.test(text) || HANDLE.test(text) || ADDRESS.test(text)) return true;
  const phones = text.match(new RegExp(PHONE, "g")) ?? [];
  return phones.some((match) => (match.match(/\d/g) ?? []).length >= 10);
}

export function gossipIdentityIssue(text: string): string | null {
  if (!text.trim()) return null;
  if (looksLikeFullName(text) || namedPerson(text) || companyOrSchoolWithPerson(text) || contactDetail(text)) {
    return MESSAGE;
  }
  return null;
}

export const GOSSIP_IDENTITY_MESSAGE = MESSAGE;
