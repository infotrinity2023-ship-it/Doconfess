import type { Category, Reaction } from "./categories";
import type { Intent } from "./intents";

export type ConfessionCard = {
  id: string;
  title: string | null;
  body: string;
  intent: Intent;
  category: Category | null;
  countryCode: string | null;
  alias: string;
  createdAt: string;
  pinned: boolean;
  needsSupport: boolean;
  reactionCount: number;
  commentCount: number;
  reactions: Record<string, number>;
  myReaction: Reaction | null;
  isMine: boolean;
  hidden?: boolean;
};

export type CommentItem = {
  id: string;
  confessionId: string;
  parentId: string | null;
  body: string;
  alias: string;
  createdAt: string;
  isOp: boolean;
  isMine: boolean;
  hidden?: boolean;
};

export type FeedTab = "trending" | "latest" | "top";
export type TopRange = "today" | "week" | "all";
