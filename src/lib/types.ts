import type { Category, Reaction } from "./categories";
import type { Intent } from "./intents";
import type { GossipTopic, PostType } from "./post-types";

export type ConfessionCard = {
  id: string;
  title: string | null;
  body: string;
  intent: Intent;
  category: Category | null;
  countryCode: string | null;
  stickerId: string | null;
  postType: PostType;
  gossipTopic: GossipTopic | null;
  poll: {
    question: string | null;
    options: string[];
    counts: number[];
    total: number;
    myVote: number | null;
    endsAt: string | null;
    closed: boolean;
  } | null;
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
  pendingReview?: boolean;
};

export type CommentItem = {
  id: string;
  confessionId: string;
  parentId: string | null;
  body: string;
  stickerId: string | null;
  alias: string;
  createdAt: string;
  isOp: boolean;
  isMine: boolean;
  hidden?: boolean;
  pendingReview?: boolean;
};

export type FeedTab = "trending" | "latest" | "top";
export type TopRange = "today" | "week" | "all";
