export const STICKER_IDS = [
  "hug",
  "heart-eyes",
  "crying",
  "laughing",
  "chai",
  "broken-heart",
  "sparkle",
  "fire",
  "same",
  "sending-love",
  "you-got-this",
  "oops",
  "blushing",
  "secret",
  "mind-blown",
  "facepalm",
  "proud",
  "virtual-hug",
  "bas-kar-pagle",
  "dil-se",
  "arre-yaar",
  "sab-theek-hoga",
  "thinking",
  "sleepy",
  "party",
  "nervous",
  "grateful",
  "lonely",
  "wink",
  "shocked",
  "cozy",
  "peace",
] as const;

export type StickerId = (typeof STICKER_IDS)[number];

export const STICKER_LABELS: Record<StickerId, string> = {
  hug: "Hug",
  "heart-eyes": "Heart eyes",
  crying: "Crying",
  laughing: "Laughing",
  chai: "Chai cup",
  "broken-heart": "Broken heart",
  sparkle: "Sparkle",
  fire: "Fire",
  same: "Same!",
  "sending-love": "Sending love",
  "you-got-this": "You got this",
  oops: "Oops",
  blushing: "Blushing",
  secret: "Secret",
  "mind-blown": "Mind blown",
  facepalm: "Facepalm",
  proud: "Proud of you",
  "virtual-hug": "Virtual hug",
  "bas-kar-pagle": "Bas kar pagle",
  "dil-se": "Dil se",
  "arre-yaar": "Arre yaar",
  "sab-theek-hoga": "Sab theek hoga",
  thinking: "Thinking",
  sleepy: "Sleepy",
  party: "Party",
  nervous: "Nervous",
  grateful: "Grateful",
  lonely: "Lonely",
  wink: "Wink",
  shocked: "Shocked",
  cozy: "Cozy",
  peace: "Peace",
};

export function isStickerId(value: string | null | undefined): value is StickerId {
  return !!value && (STICKER_IDS as readonly string[]).includes(value);
}

export function parseStickerId(value: unknown): StickerId | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !isStickerId(value)) {
    throw Object.assign(new Error("Unknown sticker"), { status: 400 });
  }
  return value;
}
