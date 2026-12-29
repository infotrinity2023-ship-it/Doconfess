export const POST_TYPES = ["confess", "gossip", "vent", "life", "midnight", "unsent"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const GOSSIP_TOPICS = ["workplace", "relationship", "family", "relatives", "friends", "college"] as const;
export type GossipTopic = (typeof GOSSIP_TOPICS)[number];

export const DEFAULT_POST_TYPE: PostType = "confess";

export const DEFAULT_POLL_OPTIONS = [
  "Poster sahi hai",
  "Doosra galat hai",
  "Dono galat",
  "Kuch keh nahi sakte",
] as const;

export function isPostType(value: string | null | undefined): value is PostType {
  return !!value && (POST_TYPES as readonly string[]).includes(value);
}

export function isGossipTopic(value: string | null | undefined): value is GossipTopic {
  return !!value && (GOSSIP_TOPICS as readonly string[]).includes(value);
}

export function needsStrictIdentity(type: PostType): boolean {
  return type === "gossip" || type === "unsent" || type === "vent";
}

export function allowsPoll(type: PostType): boolean {
  return type === "gossip" || type === "vent";
}

export function isMidnightHour(date = new Date()) {
  const hour = date.getHours();
  return hour >= 22 || hour < 4;
}

export const POST_TYPE_META: Record<
  PostType,
  { icon: string; accent: string; glow: string; labelKey: "typeConfess" | "typeGossip" | "typeVent" | "typeLife" | "typeMidnight" | "typeUnsent"; hintKey: "hintConfess" | "hintGossip" | "hintVent" | "hintLife" | "hintMidnight" | "hintUnsent" }
> = {
  confess: { icon: "💬", accent: "#c084fc", glow: "rgba(192,132,252,0.28)", labelKey: "typeConfess", hintKey: "hintConfess" },
  gossip: { icon: "☕", accent: "#f0abfc", glow: "rgba(240,171,252,0.28)", labelKey: "typeGossip", hintKey: "hintGossip" },
  vent: { icon: "😤", accent: "#fb7185", glow: "rgba(251,113,133,0.28)", labelKey: "typeVent", hintKey: "hintVent" },
  life: { icon: "✨", accent: "#fcd34d", glow: "rgba(252,211,77,0.24)", labelKey: "typeLife", hintKey: "hintLife" },
  midnight: { icon: "🌙", accent: "#93c5fd", glow: "rgba(147,197,253,0.28)", labelKey: "typeMidnight", hintKey: "hintMidnight" },
  unsent: { icon: "💌", accent: "#fda4af", glow: "rgba(253,164,175,0.26)", labelKey: "typeUnsent", hintKey: "hintUnsent" },
};

export const GOSSIP_TOPIC_META: Record<GossipTopic, { labelKey: "topicWorkplace" | "topicRelationship" | "topicFamily" | "topicRelatives" | "topicFriends" | "topicCollege" }> = {
  workplace: { labelKey: "topicWorkplace" },
  relationship: { labelKey: "topicRelationship" },
  family: { labelKey: "topicFamily" },
  relatives: { labelKey: "topicRelatives" },
  friends: { labelKey: "topicFriends" },
  college: { labelKey: "topicCollege" },
};
