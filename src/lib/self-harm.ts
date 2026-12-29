const KEYWORDS = [
  "suicide",
  "suicidal",
  "kill myself",
  "killing myself",
  "end my life",
  "end it all",
  "want to die",
  "wanna die",
  "self harm",
  "self-harm",
  "selfharm",
  "cut myself",
  "cutting myself",
  "no reason to live",
  "better off dead",
  "आत्महत्या",
  "खुदकुशी",
  "khudkushi",
  "khudkhushi",
  "aatmahatya",
  "jeena nahi",
  "mar jana chahta",
  "mar jana chahti",
  "suicide kar",
];

export function mentionsSelfHarm(text: string): boolean {
  const lower = text.toLowerCase();
  return KEYWORDS.some((word) => lower.includes(word));
}
