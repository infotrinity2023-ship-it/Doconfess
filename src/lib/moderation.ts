import { cloudflareBindings, readSecret } from "./cloudflare-env";

export type ModerationReason = "threat" | "sexual" | "religion" | "hate" | "harassment";

export type ModerationHit = {
  reason: ModerationReason;
  message: string;
};

const MESSAGES: Record<ModerationReason, string> = {
  threat: "This was not posted. No threats or intimidation. / Yeh post nahi hui. Dhamki ya darana mana hai.",
  sexual: "This was not posted. No sexual or explicit content. / Yeh post nahi hui. Sexual ya explicit content mana hai.",
  religion:
    "This was not posted. No religion hate, attacks, preaching, debates, or jokes about religion. Casual lines like “Thank God” are fine. / Yeh post nahi hui. Religion par nafrat, hamla, prachar, behas ya majak mana hai.",
  hate: "This was not posted. No hate or attacks on people. / Yeh post nahi hui. Nafrat wali baat mana hai.",
  harassment: "This was not posted. No harassment. / Yeh post nahi hui. Harassment mana hai.",
};

const LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

export function normalizeForModeration(text: string): { spaced: string; compact: string } {
  let spaced = text.toLowerCase().normalize("NFC");
  spaced = spaced.replace(/['’]/g, "");
  spaced = spaced.replace(/[013457@$]/g, (ch) => LEET[ch] ?? ch);
  spaced = spaced.replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ");
  spaced = spaced.replace(/(.)\1{2,}/g, "$1$1");
  spaced = spaced.replace(/\s+/g, " ").trim();
  return { spaced, compact: spaced.replace(/\s+/g, "") };
}

const THREATS = [
  "i will kill",
  "ill kill",
  "kill you",
  "kill him",
  "kill her",
  "murder you",
  "beat you up",
  "watch your back",
  "you are dead",
  "youre dead",
  "i will find you",
  "jaan se maar",
  "jaan se mar",
  "maar dunga",
  "maar dungi",
  "maar dalunga",
  "maar dalungi",
  "jaan le lunga",
  "jaan le lungi",
  "dekh lena",
  "dekh lunga",
  "dekh lungi",
  "dhamki",
  "dhamka",
  "dhamkaunga",
  "ghar me ghus",
  "जान से मार",
  "मार दूंगा",
  "मार दूँगा",
  "मार डालूंगा",
  "देख लेना",
  "धमकी",
  "जान ले लूंगा",
];

const SEXUAL = [
  "porn",
  "porno",
  "nude",
  "nudes",
  "naked pic",
  "blowjob",
  "handjob",
  "onlyfans",
  "xxx video",
  "send nudes",
  "sexual video",
  "fuck me",
  "fucking you",
  "chudai",
  "chudaii",
  "chodunga",
  "chodungi",
  "nangi photo",
  "nude photo",
  "sex video",
  "sexting",
  "randi",
  "अश्लील",
  "नंगी",
  "सेक्स वीडियो",
  "चुदाई",
];

const HATE = ["go back to your country", "subhuman", "ethnic cleansing"];

const HARASS = ["kill yourself", "you should die", "nobody wants you", "i will ruin you"];

const RELIGION_TERM =
  /\b(religion|religions|religious|hindu|hindus|hinduism|muslim|muslims|islam|islamic|christian|christians|christianity|sikh|sikhs|sikhism|jew|jews|jewish|allah|jesus|christ|bhagwan|bhagavan|bhagwaan|waheguru|god|gods|goddess|bible|quran|koran|gita|geeta|mandir|masjid|mosque|church|temple|gurdwara|namaz|namaaz|puja|pooja|aarti|dharm|dharam|mazhab|diwali|deepavali|holi|eid|ramadan|ramzan|christmas|navratri|krishna|prophet)\b|भगवान|अल्लाह|मंदिर|मस्जिद|हिंदू|हिन्दू|मुस्लिम|मुसलमान|ईसाई|धर्म|कुरान|बाइबल|नमाज|पूजा|दिवाली|होली|ईद/;

const RELIGION_PATTERNS: RegExp[] = [
  /\blove jihad\b/,
  /\bwhich religion\b/,
  /\btrue religion\b/,
  /\bonly true religion\b/,
  /\bprove (that )?god\b/,
  /\bgod (does not|doesnt|dont) exist\b/,
  /\breligion debate\b/,
  /\bdebate (about )?(religion|god|islam|hindu|allah|bhagwan)\b/,
  /\bhindu(s)? vs\.? muslim/,
  /\bmuslim(s)? vs\.? hindu/,
  /\bcaste.{0,24}religion\b/,
  /\breligion.{0,24}caste\b/,
  /\bconvert to (islam|hinduism|hindu|christianity|christian|sikh)/,
  /\baccept (jesus|islam|christ) as\b/,
  /\byou (should|must|need to) convert\b/,
  /\bbecome a (muslim|hindu|christian)\b/,
  /\bdharm badlo\b/,
  /\bmazhab badlo\b/,
  /\bislam qubool\b/,
  /\b(hate|hates|hated) (all )?(religion|hindus?|muslims?|islam|hinduism|christians?|christianity|sikhs?|jews?|allah|bhagwan)\b/,
  /\b(religion|islam|hinduism|christianity) is (a )?(scam|fake|poison|cancer|stupid|nonsense|evil|bakwas|bakwaas|joke)\b/,
  /\b(stupid|fake) (religion|god|allah|bhagwan|islam)\b/,
  /\b(god|allah|bhagwan) is (fake|stupid|a lie|a joke|dead)\b/,
  /\b(muslims|hindus|christians|sikhs|jews) are (terrorists|animals|evil|trash|stupid)\b/,
  /\bkill all (muslims|hindus|christians|sikhs|jews)\b/,
  /\bburn the (quran|bible|temple|mosque|church|mandir|masjid)\b/,
  /\binsult(ing)? (god|allah|bhagwan|religion)\b/,
  /\b(religion|god|allah|bhagwan|diwali|eid|holi|namaz|puja|mandir|masjid) (is|are) (a joke|funny|bakwas)\b/,
  /dharm pe behas|dharm par behas|religion pe behas|religion par behas/,
  /bhagwan (jhooth|fake|nahi hai)/,
  /allah (fake|jhooth)/,
  /dharm ka majak|bhagwan ka majak|allah ka majak|religion ka majak/,
  /धर्म का मजाक|भगवान का मजाक|धर्म बेकार|धर्म झूठ|धर्म बदलो|धर्म पर बहस/,
  /मुसलमान.*(आतंक|नफरत)|हिंदू.*(आतंक|नफरत)|हिन्दू.*(आतंक|नफरत)/,
  /मजाक उड़ा|मज़ाक उड़ा/,
];

const RELIGION_COMBO: RegExp[] = [
  /\b(making fun|made fun|make fun|mocking|mocked|ridicule|ridiculing|joke about|jokes about|joking about|is a joke|are a joke)\b/,
  /\b(preach|preaching|missionary)\b/,
  /majak uda|mazak uda|mazaak uda|majak udana|mazak udana/,
  /मजाक उड़ा|मज़ाक उड़ा|का मजाक|का मज़ाक/,
];

function hasPhrase(spaced: string, compact: string, phrase: string): boolean {
  const needle = phrase.toLowerCase();
  const compactNeedle = needle.replace(/\s+/g, "");
  if (needle.includes(" ") || /[^\u0000-\u007f]/.test(needle)) {
    return spaced.includes(needle) || compact.includes(compactNeedle);
  }
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, "u");
  if (re.test(spaced)) return true;
  if (needle.length >= 4) {
    const spacedLetters = needle.split("").join(" ");
    if (spaced.includes(spacedLetters)) return true;
  }
  return false;
}

function firstHit(text: string, phrases: string[], reason: ModerationReason): ModerationHit | null {
  const { spaced, compact } = normalizeForModeration(text);
  for (const phrase of phrases) {
    if (hasPhrase(spaced, compact, phrase)) {
      return { reason, message: MESSAGES[reason] };
    }
  }
  return null;
}

function religionHit(text: string): ModerationHit | null {
  const { spaced } = normalizeForModeration(text);
  for (const pattern of RELIGION_PATTERNS) {
    if (pattern.test(spaced)) return { reason: "religion", message: MESSAGES.religion };
  }
  if (!RELIGION_TERM.test(spaced)) return null;
  for (const pattern of RELIGION_COMBO) {
    if (pattern.test(spaced)) return { reason: "religion", message: MESSAGES.religion };
  }
  return null;
}

export function localModerate(text: string): ModerationHit | null {
  return (
    firstHit(text, THREATS, "threat") ||
    firstHit(text, SEXUAL, "sexual") ||
    religionHit(text) ||
    firstHit(text, HATE, "hate") ||
    firstHit(text, HARASS, "harassment")
  );
}

export function chunkText(text: string, size = 3500, overlap = 180): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= size) return [clean];
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + size);
    chunks.push(clean.slice(start, end));
    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}

export type AiVerdict = { status: "allow" } | { status: "block"; hit: ModerationHit } | { status: "error" };

function openaiKey() {
  return readSecret("OPENAI_API_KEY");
}

function geminiKey() {
  return readSecret("GEMINI_API_KEY");
}

function workersAi() {
  return cloudflareBindings()?.AI ?? null;
}

export function aiModerationConfigured(): boolean {
  return openaiKey() !== "" || geminiKey() !== "" || workersAi() !== null;
}

const CLASSIFIER_RULES =
  "You moderate anonymous confessions in English, Hindi, and Hinglish. Flag ONLY threats/intimidation, sexual or explicit content, hate/harassment, or religion content that is hateful, attacks or insults any religion/god/community, preaches or tries to convert, debates or argues about religion or caste-religion conflict, or mocks/jokes/makes fun of any religion, god, religious figure, ritual, festival, or religious community, including memes, sarcasm, or just-kidding framing. ALLOW casual respectful expressions such as Thank God, Oh my God, Bhagwan ka shukr hai, Inshallah, Mashallah, Waheguru, Jai Shri Ram as a greeting, praying for you, God bless, Rab ne bana di jodi, Happy Diwali, and Eid Mubarak. Reply JSON only: {\"flag\":boolean,\"reason\":\"threat\"|\"sexual\"|\"religion\"|\"hate\"|\"none\"}.";

async function fetchJson(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(10000) });
}

async function openaiModerate(chunk: string): Promise<AiVerdict> {
  const key = openaiKey();
  const mod = await fetchJson("https://api.openai.com/v1/moderations", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "omni-moderation-latest", input: chunk }),
  });
  if (!mod.ok) return { status: "error" };
  const data = (await mod.json()) as {
    results?: Array<{ flagged?: boolean; categories?: Record<string, boolean> }>;
  };
  const result = data.results?.[0];
  const cats = result?.categories ?? {};
  if (cats.sexual || cats["sexual/minors"]) {
    return { status: "block", hit: { reason: "sexual", message: MESSAGES.sexual } };
  }
  if (cats.violence || cats["violence/graphic"]) {
    return { status: "block", hit: { reason: "threat", message: MESSAGES.threat } };
  }
  if (cats.hate || cats["hate/threatening"]) {
    return { status: "block", hit: { reason: "hate", message: MESSAGES.hate } };
  }
  if (cats.harassment || cats["harassment/threatening"]) {
    return { status: "block", hit: { reason: "harassment", message: MESSAGES.harassment } };
  }

  const chat = await fetchJson("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: CLASSIFIER_RULES },
        { role: "user", content: chunk },
      ],
    }),
  });
  if (!chat.ok) return { status: "error" };
  const chatData = (await chat.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return parseClassifier(chatData.choices?.[0]?.message?.content);
}

async function geminiModerate(chunk: string): Promise<AiVerdict> {
  const key = geminiKey();
  const res = await fetchJson(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${CLASSIFIER_RULES}\n\n${chunk}` }] }],
      }),
    },
  );
  if (!res.ok) return { status: "error" };
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return parseClassifier(data.candidates?.[0]?.content?.parts?.[0]?.text);
}

const WORKERS_AI_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/zai-org/glm-4.7-flash",
] as const;

function textFromContent(content: unknown): string | undefined {
  if (typeof content === "string" && content.trim()) return content;
  if (!Array.isArray(content)) return undefined;
  const parts = content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part && typeof part.text === "string") return part.text;
      return "";
    })
    .filter(Boolean);
  return parts.length ? parts.join("\n") : undefined;
}

export function readClassifierText(result: unknown): string | undefined {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return undefined;
  const row = result as {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown; reasoning?: unknown; reasoning_content?: unknown } }>;
  };
  if (typeof row.response === "string") return row.response;
  if (row.response && typeof row.response === "object") return JSON.stringify(row.response);
  const message = row.choices?.[0]?.message;
  return (
    textFromContent(message?.content) ||
    textFromContent(message?.reasoning_content) ||
    textFromContent(message?.reasoning)
  );
}

export function parseClassifier(raw: string | undefined): AiVerdict {
  if (!raw) return { status: "error" };
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const jsonText = cleaned.startsWith("{") ? cleaned : cleaned.match(/\{[\s\S]*\}/)?.[0];
  if (!jsonText) return { status: "error" };
  try {
    const parsed = JSON.parse(jsonText) as { flag?: boolean; reason?: string };
    if (!parsed.flag) return { status: "allow" };
    const reason: ModerationReason =
      parsed.reason === "sexual" || parsed.reason === "religion" || parsed.reason === "hate" || parsed.reason === "threat"
        ? parsed.reason
        : "harassment";
    return { status: "block", hit: { reason, message: MESSAGES[reason] } };
  } catch {
    return { status: "error" };
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI moderation timed out")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function workersAiModerate(chunk: string): Promise<AiVerdict> {
  const ai = workersAi();
  if (!ai) return { status: "error" };
  let lastError: unknown;
  for (const model of WORKERS_AI_MODELS) {
    try {
      const result = await withTimeout(
        ai.run(model, {
          messages: [
            { role: "system", content: CLASSIFIER_RULES },
            { role: "user", content: chunk },
          ],
          temperature: 0,
          max_tokens: 120,
          ...(model.includes("glm") ? { chat_template_kwargs: { enable_thinking: false } } : {}),
        }),
        10000,
      );
      const verdict = parseClassifier(readClassifierText(result));
      if (verdict.status !== "error") return verdict;
      lastError = new Error(`Workers AI model ${model} returned an unreadable moderation result`);
    } catch (error) {
      lastError = error;
    }
  }
  console.error("Workers AI moderation failed", lastError);
  return { status: "error" };
}

async function classifyChunk(chunk: string): Promise<AiVerdict> {
  if (openaiKey()) {
    try {
      const verdict = await openaiModerate(chunk);
      if (verdict.status !== "error") return verdict;
    } catch {
      /* try fallback */
    }
  }
  if (geminiKey()) {
    try {
      const verdict = await geminiModerate(chunk);
      if (verdict.status !== "error") return verdict;
    } catch {
      /* try fallback */
    }
  }
  if (workersAi()) {
    try {
      return await workersAiModerate(chunk);
    } catch {
      return { status: "error" };
    }
  }
  return openaiKey() || geminiKey() ? { status: "error" } : { status: "allow" };
}

export async function aiModerate(text: string): Promise<AiVerdict> {
  if (!aiModerationConfigured()) return { status: "allow" };
  const chunks = chunkText(text);
  for (const chunk of chunks) {
    const verdict = await classifyChunk(chunk);
    if (verdict.status !== "allow") return verdict;
  }
  return { status: "allow" };
}

export async function reviewText(
  text: string,
): Promise<{ action: "allow" } | { action: "block"; hit: ModerationHit } | { action: "pending" }> {
  const local = localModerate(text);
  if (local) return { action: "block", hit: local };
  if (!aiModerationConfigured()) return { action: "allow" };
  const ai = await aiModerate(text);
  if (ai.status === "block") return { action: "block", hit: ai.hit };
  if (ai.status === "error") {
    console.error("AI moderation failed; publishing because the local filter passed");
    return { action: "allow" };
  }
  return { action: "allow" };
}
