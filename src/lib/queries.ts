import { randomUUID } from "node:crypto";
import { isUuid } from "./alias";
import {
  isCategory,
  isReaction,
  isReportReason,
  REPORT_HIDE_THRESHOLD,
  type Reaction,
} from "./categories";
import { isCountryCode } from "./countries";
import { sql, sqlOne } from "./db";
import { ensureDevice } from "./device";
import { filterContent, filterTitle } from "./filter";
import { DEFAULT_INTENT, isIntent, type Intent } from "./intents";
import { reviewText } from "./moderation";
import { mentionsSelfHarm } from "./self-harm";
import { gossipIdentityIssue } from "./gossip-safety";
import {
  allowsPoll,
  DEFAULT_POLL_OPTIONS,
  DEFAULT_POST_TYPE,
  isGossipTopic,
  isPollDuration,
  isPostType,
  MAX_POLL_OPTION_CHARS,
  MAX_POLL_OPTIONS,
  MAX_POLL_QUESTION_CHARS,
  MIN_POLL_OPTIONS,
  needsStrictIdentity,
  type GossipTopic,
  type PollDuration,
  type PostType,
} from "./post-types";
import { graphemeLength, normalizeText } from "./unicode";
import { isStickerId, parseStickerId } from "./stickers";
import type { CommentItem, ConfessionCard, FeedTab, TopRange } from "./types";

type ConfessionRow = {
  id: string;
  device_id: string;
  title: string | null;
  body: string;
  intent: string | null;
  category: string | null;
  country_code: string | null;
  sticker_id: string | null;
  post_type: string | null;
  gossip_topic: string | null;
  poll_options: string | null;
  poll_question: string | null;
  poll_ends_at: string | Date | null;
  created_at: string | Date;
  pinned: boolean;
  needs_support: boolean;
  reaction_count: number;
  comment_count: number;
  hidden: boolean;
  pending_review?: boolean;
  alias: string;
};

function iso(value: string | Date): string {
  return new Date(value).toISOString();
}

function placeholders(count: number, start = 1): string {
  return Array.from({ length: count }, (_, i) => `$${start + i}`).join(", ");
}

async function reactionMap(ids: string[]): Promise<Map<string, Record<string, number>>> {
  const map = new Map<string, Record<string, number>>();
  if (ids.length === 0) return map;
  const rows = await sql<{ confession_id: string; emoji: string; n: number }>(
    `select confession_id, emoji, count(*)::int as n
     from reactions where confession_id in (${placeholders(ids.length)})
     group by confession_id, emoji`,
    ids,
  );
  for (const row of rows) {
    const current = map.get(row.confession_id) ?? {};
    current[row.emoji] = Number(row.n);
    map.set(row.confession_id, current);
  }
  return map;
}

async function myReactions(ids: string[], deviceId: string | null): Promise<Map<string, Reaction>> {
  const map = new Map<string, Reaction>();
  if (!deviceId || ids.length === 0) return map;
  const rows = await sql<{ confession_id: string; emoji: string }>(
    `select confession_id, emoji from reactions
     where device_id = $1 and confession_id in (${placeholders(ids.length, 2)})`,
    [deviceId, ...ids],
  );
  for (const row of rows) {
    if (isReaction(row.emoji)) map.set(row.confession_id, row.emoji);
  }
  return map;
}

function parsePollOptions(raw: string | null): string[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    const options = parsed.filter((item) => typeof item === "string" && item.trim()).map((item) => String(item));
    return options.length >= 2 ? options.slice(0, MAX_POLL_OPTIONS) : null;
  } catch {
    return null;
  }
}

function toCard(
  row: ConfessionRow,
  reactions: Record<string, number>,
  myReaction: Reaction | null,
  deviceId: string | null,
  poll: ConfessionCard["poll"],
): ConfessionCard {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    intent: isIntent(row.intent) ? row.intent : DEFAULT_INTENT,
    category: isCategory(row.category) ? row.category : null,
    countryCode: row.country_code,
    stickerId: isStickerId(row.sticker_id) ? row.sticker_id : null,
    postType: isPostType(row.post_type) ? row.post_type : DEFAULT_POST_TYPE,
    gossipTopic: isGossipTopic(row.gossip_topic) ? row.gossip_topic : null,
    poll,
    alias: row.alias,
    createdAt: iso(row.created_at),
    pinned: row.pinned,
    needsSupport: row.needs_support,
    reactionCount: Number(row.reaction_count),
    commentCount: Number(row.comment_count),
    reactions,
    myReaction,
    isMine: !!deviceId && row.device_id === deviceId,
    hidden: row.hidden,
    pendingReview: !!row.pending_review,
  };
}

async function pollMap(rows: ConfessionRow[], deviceId: string | null): Promise<Map<string, ConfessionCard["poll"]>> {
  const map = new Map<string, ConfessionCard["poll"]>();
  const withPoll = rows.filter((row) => parsePollOptions(row.poll_options));
  if (withPoll.length === 0) return map;
  const ids = withPoll.map((row) => row.id);
  const counts = await sql<{ confession_id: string; option_index: number; n: number }>(
    `select confession_id, option_index, count(*)::int as n
     from poll_votes where confession_id in (${placeholders(ids.length)})
     group by confession_id, option_index`,
    ids,
  );
  const mine = deviceId
    ? await sql<{ confession_id: string; option_index: number }>(
        `select confession_id, option_index from poll_votes
         where device_id = $1 and confession_id in (${placeholders(ids.length, 2)})`,
        [deviceId, ...ids],
      )
    : [];
  const mineMap = new Map(mine.map((row) => [row.confession_id, Number(row.option_index)]));
  for (const row of withPoll) {
    const options = parsePollOptions(row.poll_options) ?? [];
    const tallies = options.map((_, index) => {
      const found = counts.find((item) => item.confession_id === row.id && Number(item.option_index) === index);
      return Number(found?.n ?? 0);
    });
    const endsAt = row.poll_ends_at ? iso(row.poll_ends_at) : null;
    map.set(row.id, {
      question: row.poll_question,
      options,
      counts: tallies,
      total: tallies.reduce((sum, n) => sum + n, 0),
      myVote: mineMap.has(row.id) ? (mineMap.get(row.id) ?? null) : null,
      endsAt,
      closed: !!endsAt && new Date(endsAt).getTime() <= Date.now(),
    });
  }
  return map;
}

async function hydrate(rows: ConfessionRow[], deviceId: string | null): Promise<ConfessionCard[]> {
  const ids = rows.map((r) => r.id);
  const [counts, mine, polls] = await Promise.all([reactionMap(ids), myReactions(ids, deviceId), pollMap(rows, deviceId)]);
  return rows.map((row) =>
    toCard(row, counts.get(row.id) ?? {}, mine.get(row.id) ?? null, deviceId, polls.get(row.id) ?? null),
  );
}

function assertGossipSafe(text: string | null | undefined) {
  if (!text) return;
  const issue = gossipIdentityIssue(text);
  if (issue) throw Object.assign(new Error(issue), { status: 400, code: "personal" });
}

function filterPollText(raw: string, max: number, strict: boolean): string {
  const text = normalizeText(raw);
  if (!text) throw Object.assign(new Error("Write the poll question and options."), { status: 400 });
  if (graphemeLength(text) > max) {
    throw Object.assign(new Error(`Keep poll text under ${max} characters.`), { status: 400 });
  }
  const filtered = filterContent(text, "comment");
  if (!filtered.ok) {
    const message =
      strict && filtered.code === "personal"
        ? "Gossip mein asli naam ya pehchaan mat daalo, jaise 'meri colleague' ya 'mera boss' likho."
        : filtered.message;
    throw Object.assign(new Error(message), { status: 400, code: filtered.code });
  }
  assertGossipSafe(filtered.text);
  return filtered.text;
}

function pollEndsAt(duration: PollDuration): string | null {
  if (duration === "none") return null;
  const hours = duration === "24h" ? 24 : duration === "3d" ? 72 : 168;
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function normalizePollOptions(raw: unknown, enabled: boolean, type: PostType): string[] | null {
  if (!enabled) return null;
  if (!allowsPoll(type)) {
    throw Object.assign(new Error("Choose a post type."), { status: 400 });
  }
  const fallback = type === "gossip" || type === "vent" ? [...DEFAULT_POLL_OPTIONS] : [];
  const source = Array.isArray(raw) && raw.some((item) => typeof item === "string" && item.trim()) ? raw : fallback;
  const options = source.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean);
  if (options.length < MIN_POLL_OPTIONS || options.length > MAX_POLL_OPTIONS) {
    throw Object.assign(new Error("Add between 2 and 6 poll options."), { status: 400 });
  }
  return options.map((option) => filterPollText(option, MAX_POLL_OPTION_CHARS, needsStrictIdentity(type)));
}

export async function createConfession(input: {
  deviceId: string;
  body: string;
  title?: string | null;
  intent?: string | null;
  category?: string | null;
  countryCode?: string | null;
  stickerId?: string | null;
  postType?: string | null;
  gossipTopic?: string | null;
  poll?: boolean;
  pollOptions?: unknown;
  pollQuestion?: string | null;
  pollDuration?: string | null;
}): Promise<ConfessionCard> {
  const postType: PostType = input.postType == null || input.postType === "" ? DEFAULT_POST_TYPE : (input.postType as PostType);
  if (!isPostType(postType)) {
    throw Object.assign(new Error("Choose a post type."), { status: 400 });
  }
  const gossipTopic: GossipTopic | null =
    postType === "gossip" && input.gossipTopic ? (input.gossipTopic as GossipTopic) : null;
  if (postType === "gossip" && input.gossipTopic && !isGossipTopic(input.gossipTopic)) {
    throw Object.assign(new Error("Choose a gossip topic."), { status: 400 });
  }
  const pollOn = postType === "polls" || !!input.poll;
  const questionRaw = typeof input.pollQuestion === "string" ? input.pollQuestion : "";
  const bodySource = postType === "polls" && !input.body.trim() && questionRaw.trim() ? questionRaw : input.body;
  const filtered = filterContent(bodySource, "confession");
  if (!filtered.ok) {
    const message =
      needsStrictIdentity(postType) && filtered.code === "personal"
        ? "Gossip mein asli naam ya pehchaan mat daalo, jaise 'meri colleague' ya 'mera boss' likho."
        : filtered.message;
    throw Object.assign(new Error(message), { status: 400, code: filtered.code });
  }
  const titled = filterTitle(input.title);
  if (!titled.ok) {
    const message =
      needsStrictIdentity(postType) && titled.code === "personal"
        ? "Gossip mein asli naam ya pehchaan mat daalo, jaise 'meri colleague' ya 'mera boss' likho."
        : titled.message;
    throw Object.assign(new Error(message), { status: 400, code: titled.code });
  }
  if (needsStrictIdentity(postType)) {
    assertGossipSafe(filtered.text);
    assertGossipSafe(titled.text);
  }
  const pollOptions = normalizePollOptions(input.pollOptions, pollOn, postType);
  let pollQuestion: string | null = null;
  if (pollOptions) {
    const questionSource = questionRaw.trim() || (postType === "polls" ? filtered.text : "");
    if (postType === "polls" && !questionSource) {
      throw Object.assign(new Error("Add a poll question."), { status: 400 });
    }
    pollQuestion = questionSource ? filterPollText(questionSource, MAX_POLL_QUESTION_CHARS, needsStrictIdentity(postType)) : null;
  }
  const duration: PollDuration = input.pollDuration && isPollDuration(input.pollDuration) ? input.pollDuration : "none";
  if (input.pollDuration && !isPollDuration(input.pollDuration)) {
    throw Object.assign(new Error("Choose a poll duration."), { status: 400 });
  }
  const endsAt = pollOptions ? pollEndsAt(duration) : null;
  const intent: Intent = input.intent == null || input.intent === "" ? DEFAULT_INTENT : (input.intent as Intent);
  if (!isIntent(intent)) {
    throw Object.assign(new Error("Choose what you would like from others."), { status: 400 });
  }
  const category = input.category && isCategory(input.category) ? input.category : null;
  let country: string | null = null;
  if (input.countryCode && input.countryCode !== "HIDDEN") {
    if (!isCountryCode(input.countryCode)) {
      throw Object.assign(new Error("Unknown country"), { status: 400 });
    }
    country = input.countryCode;
  }
  const stickerId = parseStickerId(input.stickerId);
  const verdict = await reviewText(`${titled.text ?? ""} ${filtered.text} ${pollQuestion ?? ""} ${(pollOptions ?? []).join(" ")}`);
  if (verdict.action === "block") {
    throw Object.assign(new Error(verdict.hit.message), { status: 400, code: verdict.hit.reason });
  }
  const pending = verdict.action === "pending";
  const device = await ensureDevice(input.deviceId);
  const id = randomUUID();
  await sql(
    `insert into confessions (id, device_id, title, body, intent, category, country_code, needs_support, sticker_id, hidden, pending_review, post_type, gossip_topic, poll_options, poll_question, poll_ends_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [
      id,
      device.id,
      titled.text,
      filtered.text,
      intent,
      category,
      country,
      mentionsSelfHarm(`${titled.text ?? ""} ${filtered.text} ${pollQuestion ?? ""}`),
      stickerId,
      pending,
      pending,
      postType,
      gossipTopic,
      pollOptions ? JSON.stringify(pollOptions) : null,
      pollQuestion,
      endsAt,
    ],
  );
  if (pending) {
    await sql(
      `insert into moderation_log (id, target_type, target_id, action, reason, detail)
       values ($1, 'confession', $2, 'pending', 'ai_error', 'AI check failed; held for review')`,
      [randomUUID(), id],
    );
  }
  const card = await getConfession(id, device.id);
  if (!card) throw new Error("Failed to create confession");
  return card;
}

export async function getPostVisibility(id: string): Promise<"public" | "hidden" | "missing"> {
  if (!isUuid(id)) return "missing";
  const row = await sqlOne<{ hidden: boolean; deleted: boolean }>(
    `select hidden, deleted from confessions where id = $1`,
    [id],
  );
  if (!row || row.deleted) return "missing";
  return row.hidden ? "hidden" : "public";
}

export async function getConfession(id: string, deviceId: string | null): Promise<ConfessionCard | null> {
  if (!isUuid(id)) return null;
  const row = await sqlOne<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.id = $1 and c.deleted = false`,
    [id],
  );
  if (!row) return null;
  if (row.hidden && row.device_id !== deviceId) return null;
  const [card] = await hydrate([row], deviceId);
  return card ?? null;
}

export async function listFeed(opts: {
  tab: FeedTab;
  range?: TopRange;
  category?: string | null;
  country?: string | null;
  intent?: string | null;
  type?: string | null;
  topic?: string | null;
  cursor?: string | null;
  limit?: number;
  deviceId: string | null;
}): Promise<{ items: ConfessionCard[]; nextCursor: string | null }> {
  const limit = Math.min(Math.max(opts.limit ?? 12, 1), 30);
  const params: unknown[] = [];
  const where = ["c.deleted = false", "c.hidden = false"];
  if (opts.category && isCategory(opts.category)) {
    params.push(opts.category);
    where.push(`c.category = $${params.length}`);
  }
  if (opts.country && isCountryCode(opts.country)) {
    params.push(opts.country);
    where.push(`c.country_code = $${params.length}`);
  }
  if (opts.intent && isIntent(opts.intent)) {
    params.push(opts.intent);
    where.push(`c.intent = $${params.length}`);
  }
  if (opts.type && isPostType(opts.type)) {
    params.push(opts.type);
    where.push(`c.post_type = $${params.length}`);
  }
  if (opts.topic && isGossipTopic(opts.topic)) {
    params.push(opts.topic);
    where.push(`c.gossip_topic = $${params.length}`);
  }

  let order = "c.pinned desc, c.created_at desc, c.id desc";
  if (opts.tab === "trending") {
    order = `c.pinned desc,
      ((c.reaction_count * 2.0 + c.comment_count * 3.0 + 1.0
        + case when c.created_at > now() - interval '24 hours' then 18.0 else 0.0 end)
        / power(extract(epoch from (now() - c.created_at)) / 3600.0 + 2.0, 1.35)) desc,
      c.created_at desc`;
  } else if (opts.tab === "top") {
    if (opts.range === "today") where.push(`c.created_at > now() - interval '1 day'`);
    if (opts.range === "week") where.push(`c.created_at > now() - interval '7 days'`);
    order = "c.pinned desc, (c.reaction_count + c.comment_count) desc, c.created_at desc";
  }

  let offset = 0;
  if (opts.cursor) {
    const n = Number(opts.cursor);
    if (Number.isFinite(n) && n >= 0) offset = Math.floor(n);
  }
  params.push(limit + 1, offset);
  const rows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where ${where.join(" and ")}
     order by ${order}
     limit $${params.length - 1} offset $${params.length}`,
    params,
  );
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  return {
    items: await hydrate(page, opts.deviceId),
    nextCursor: hasMore ? String(offset + limit) : null,
  };
}

export async function deleteConfession(id: string, deviceId: string): Promise<void> {
  if (!isUuid(id)) throw Object.assign(new Error("Not found"), { status: 404 });
  const row = await sqlOne<{ device_id: string }>(
    `select device_id from confessions where id = $1 and deleted = false`,
    [id],
  );
  if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  if (row.device_id !== deviceId) throw Object.assign(new Error("You can only delete your own confession"), { status: 403 });
  await sql(`update confessions set deleted = true where id = $1`, [id]);
}

export async function setReaction(confessionId: string, deviceId: string, emoji: string | null): Promise<ConfessionCard> {
  if (!isUuid(confessionId)) throw Object.assign(new Error("Not found"), { status: 404 });
  await ensureDevice(deviceId);
  const confession = await sqlOne<{ id: string; hidden: boolean; deleted: boolean }>(
    `select id, hidden, deleted from confessions where id = $1`,
    [confessionId],
  );
  if (!confession || confession.deleted || confession.hidden) {
    throw Object.assign(new Error("Not found"), { status: 404 });
  }
  if (emoji === null) {
    await sql(`delete from reactions where confession_id = $1 and device_id = $2`, [confessionId, deviceId]);
  } else {
    if (!isReaction(emoji)) throw Object.assign(new Error("Unknown reaction"), { status: 400 });
    await sql(
      `insert into reactions (confession_id, device_id, emoji)
       values ($1, $2, $3)
       on conflict (confession_id, device_id) do update set emoji = excluded.emoji, created_at = now()`,
      [confessionId, deviceId, emoji],
    );
  }
  await sql(
    `update confessions set reaction_count = (select count(*) from reactions where confession_id = $1) where id = $1`,
    [confessionId],
  );
  const card = await getConfession(confessionId, deviceId);
  if (!card) throw Object.assign(new Error("Not found"), { status: 404 });
  return card;
}

export async function listComments(confessionId: string, deviceId: string | null): Promise<CommentItem[]> {
  if (!isUuid(confessionId)) throw Object.assign(new Error("Not found"), { status: 404 });
  const confession = await sqlOne<{ device_id: string; hidden: boolean; deleted: boolean }>(
    `select device_id, hidden, deleted from confessions where id = $1`,
    [confessionId],
  );
  if (!confession || confession.deleted) throw Object.assign(new Error("Not found"), { status: 404 });
  if (confession.hidden && confession.device_id !== deviceId) {
    throw Object.assign(new Error("Not found"), { status: 404 });
  }
  const rows = await sql<{
    id: string;
    confession_id: string;
    parent_id: string | null;
    body: string;
    sticker_id: string | null;
    created_at: string | Date;
    device_id: string;
    alias: string;
    hidden: boolean;
    pending_review?: boolean;
  }>(
    `select cm.*, d.alias
     from comments cm join devices d on d.id = cm.device_id
     where cm.confession_id = $1 and cm.deleted = false
       and (cm.hidden = false or cm.device_id = $2)
     order by cm.created_at asc`,
    [confessionId, deviceId ?? ""],
  );
  return rows.map((row) => ({
    id: row.id,
    confessionId: row.confession_id,
    parentId: row.parent_id,
    body: row.body,
    stickerId: isStickerId(row.sticker_id) ? row.sticker_id : null,
    alias: row.alias,
    createdAt: iso(row.created_at),
    isOp: row.device_id === confession.device_id,
    isMine: !!deviceId && row.device_id === deviceId,
    hidden: row.hidden,
    pendingReview: !!row.pending_review,
  }));
}

export async function createComment(input: {
  confessionId: string;
  deviceId: string;
  body: string;
  parentId?: string | null;
  stickerId?: string | null;
}): Promise<CommentItem> {
  const stickerId = parseStickerId(input.stickerId);
  if (!isUuid(input.confessionId)) throw Object.assign(new Error("Not found"), { status: 404 });
  await ensureDevice(input.deviceId);
  const confession = await sqlOne<{ id: string; device_id: string; hidden: boolean; deleted: boolean; post_type: string | null }>(
    `select id, device_id, hidden, deleted, post_type from confessions where id = $1`,
    [input.confessionId],
  );
  if (!confession || confession.deleted || confession.hidden) {
    throw Object.assign(new Error("Not found"), { status: 404 });
  }
  const strict = needsStrictIdentity(isPostType(confession.post_type) ? confession.post_type : DEFAULT_POST_TYPE);
  const filtered = filterContent(input.body, "comment", { allowEmpty: !!stickerId });
  if (!filtered.ok) {
    const message =
      strict && filtered.code === "personal"
        ? "Gossip mein asli naam ya pehchaan mat daalo, jaise 'meri colleague' ya 'mera boss' likho."
        : filtered.message;
    throw Object.assign(new Error(message), { status: 400, code: filtered.code });
  }
  if (strict) assertGossipSafe(filtered.text);
  let pending = false;
  if (filtered.text) {
    const verdict = await reviewText(filtered.text);
    if (verdict.action === "block") {
      throw Object.assign(new Error(verdict.hit.message), { status: 400, code: verdict.hit.reason });
    }
    pending = verdict.action === "pending";
  }
  if (input.parentId) {
    const parent = await sqlOne<{ id: string; confession_id: string }>(
      `select id, confession_id from comments where id = $1 and deleted = false`,
      [input.parentId],
    );
    if (!parent || parent.confession_id !== input.confessionId) {
      throw Object.assign(new Error("Reply target not found"), { status: 400 });
    }
  }
  const id = randomUUID();
  await sql(
    `insert into comments (id, confession_id, device_id, parent_id, body, sticker_id, hidden, pending_review)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, input.confessionId, input.deviceId, input.parentId ?? null, filtered.text, stickerId, pending, pending],
  );
  if (pending) {
    await sql(
      `insert into moderation_log (id, target_type, target_id, action, reason, detail)
       values ($1, 'comment', $2, 'pending', 'ai_error', 'AI check failed; held for review')`,
      [randomUUID(), id],
    );
  }
  await sql(
    `update confessions set comment_count = (
       select count(*) from comments where confession_id = $1 and deleted = false and hidden = false
     ) where id = $1`,
    [input.confessionId],
  );
  const items = await listComments(input.confessionId, input.deviceId);
  const created = items.find((c) => c.id === id);
  if (!created) throw new Error("Failed to create comment");
  return created;
}

export async function deleteComment(id: string, deviceId: string): Promise<void> {
  if (!isUuid(id)) throw Object.assign(new Error("Not found"), { status: 404 });
  const row = await sqlOne<{ device_id: string; confession_id: string }>(
    `select device_id, confession_id from comments where id = $1 and deleted = false`,
    [id],
  );
  if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  if (row.device_id !== deviceId) throw Object.assign(new Error("You can only delete your own comment"), { status: 403 });
  await sql(`update comments set deleted = true where id = $1`, [id]);
  await sql(
    `update confessions set comment_count = (
       select count(*) from comments where confession_id = $1 and deleted = false and hidden = false
     ) where id = $1`,
    [row.confession_id],
  );
}

export async function reportTarget(input: {
  targetType: "confession" | "comment";
  targetId: string;
  deviceId: string;
  reason: string;
}): Promise<{ hidden: boolean; reportCount: number }> {
  if (!isReportReason(input.reason)) {
    throw Object.assign(new Error("Unknown report reason"), { status: 400 });
  }
  if (!isUuid(input.targetId)) throw Object.assign(new Error("Not found"), { status: 404 });
  await ensureDevice(input.deviceId);
  if (input.targetType === "confession") {
    const row = await sqlOne<{ id: string }>(
      `select id from confessions where id = $1 and deleted = false`,
      [input.targetId],
    );
    if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  } else {
    const row = await sqlOne<{ id: string }>(
      `select id from comments where id = $1 and deleted = false`,
      [input.targetId],
    );
    if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  }

  await sql(
    `insert into reports (id, target_type, target_id, device_id, reason)
     values ($1, $2, $3, $4, $5)
     on conflict (target_type, target_id, device_id) do nothing`,
    [randomUUID(), input.targetType, input.targetId, input.deviceId, input.reason],
  );

  const countRow = await sqlOne<{ n: number }>(
    `select count(*)::int as n from reports where target_type = $1 and target_id = $2`,
    [input.targetType, input.targetId],
  );
  const reportCount = Number(countRow?.n ?? 0);
  const hidden = reportCount >= REPORT_HIDE_THRESHOLD;
  if (input.targetType === "confession") {
    await sql(`update confessions set report_count = $2, hidden = hidden or $3 where id = $1`, [
      input.targetId,
      reportCount,
      hidden,
    ]);
  } else {
    await sql(`update comments set report_count = $2, hidden = hidden or $3 where id = $1`, [
      input.targetId,
      reportCount,
      hidden,
    ]);
    if (hidden) {
      const comment = await sqlOne<{ confession_id: string }>(`select confession_id from comments where id = $1`, [
        input.targetId,
      ]);
      if (comment) {
        await sql(
          `update confessions set comment_count = (
             select count(*) from comments where confession_id = $1 and deleted = false and hidden = false
           ) where id = $1`,
          [comment.confession_id],
        );
      }
    }
  }
  return { hidden, reportCount };
}

export async function listMine(deviceId: string): Promise<{
  confessions: ConfessionCard[];
  comments: Array<CommentItem & { confessionBody: string }>;
}> {
  const rows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.device_id = $1 and c.deleted = false
     order by c.created_at desc`,
    [deviceId],
  );
  const comments = await sql<{
    id: string;
    confession_id: string;
    parent_id: string | null;
    body: string;
    sticker_id: string | null;
    created_at: string | Date;
    alias: string;
    hidden: boolean;
    pending_review?: boolean;
    confession_body: string;
    confession_device: string;
  }>(
    `select cm.id, cm.confession_id, cm.parent_id, cm.body, cm.sticker_id, cm.created_at, d.alias, cm.hidden, cm.pending_review,
            c.body as confession_body, c.device_id as confession_device
     from comments cm
     join devices d on d.id = cm.device_id
     join confessions c on c.id = cm.confession_id
     where cm.device_id = $1 and cm.deleted = false and c.deleted = false
     order by cm.created_at desc`,
    [deviceId],
  );
  return {
    confessions: await hydrate(rows, deviceId),
    comments: comments.map((row) => ({
      id: row.id,
      confessionId: row.confession_id,
      parentId: row.parent_id,
      body: row.body,
      stickerId: isStickerId(row.sticker_id) ? row.sticker_id : null,
      alias: row.alias,
      createdAt: iso(row.created_at),
      isOp: row.confession_device === deviceId,
      isMine: true,
      hidden: row.hidden,
      pendingReview: !!row.pending_review,
      confessionBody: row.confession_body,
    })),
  };
}

export async function votePoll(confessionId: string, deviceId: string, optionIndex: number): Promise<ConfessionCard> {
  if (!isUuid(confessionId)) throw Object.assign(new Error("Not found"), { status: 404 });
  await ensureDevice(deviceId);
  const row = await sqlOne<{ poll_options: string | null; poll_ends_at: string | Date | null; hidden: boolean; deleted: boolean }>(
    `select poll_options, poll_ends_at, hidden, deleted from confessions where id = $1`,
    [confessionId],
  );
  const options = parsePollOptions(row?.poll_options ?? null);
  if (!row || row.deleted || row.hidden || !options) throw Object.assign(new Error("Not found"), { status: 404 });
  if (row.poll_ends_at && new Date(row.poll_ends_at).getTime() <= Date.now()) {
    throw Object.assign(new Error("Poll closed"), { status: 409 });
  }
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= options.length) {
    throw Object.assign(new Error("Choose a poll option."), { status: 400 });
  }
  const existing = await sqlOne<{ option_index: number }>(
    `select option_index from poll_votes where confession_id = $1 and device_id = $2`,
    [confessionId, deviceId],
  );
  if (existing) throw Object.assign(new Error("You already voted on this poll."), { status: 409 });
  try {
    await sql(`insert into poll_votes (confession_id, device_id, option_index) values ($1, $2, $3)`, [
      confessionId,
      deviceId,
      optionIndex,
    ]);
  } catch {
    throw Object.assign(new Error("You already voted on this poll."), { status: 409 });
  }
  const card = await getConfession(confessionId, deviceId);
  if (!card) throw Object.assign(new Error("Not found"), { status: 404 });
  return card;
}

export async function boardPulse(deviceId: string | null): Promise<{
  confessions: number;
  countries: number;
  spotlight: ConfessionCard[];
  teaOfDay: ConfessionCard | null;
  hotDrama: ConfessionCard[];
  topPolls: ConfessionCard[];
}> {
  const stats = await sqlOne<{ confessions: number; countries: number }>(
    `select count(*)::int as confessions,
            count(distinct country_code)::int as countries
     from confessions
     where deleted = false and hidden = false`,
  );
  const rows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.deleted = false and c.hidden = false
     order by (c.reaction_count + c.comment_count) desc, c.created_at desc
     limit 5`,
  );
  const teaRows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.deleted = false and c.hidden = false and c.post_type = 'gossip'
       and c.created_at > now() - interval '1 day'
     order by (c.reaction_count + c.comment_count) desc, c.created_at desc
     limit 1`,
  );
  const dramaRows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.deleted = false and c.hidden = false and c.post_type in ('gossip', 'vent')
     order by (c.reaction_count + c.comment_count) desc, c.created_at desc
     limit 8`,
  );
  const tea = teaRows[0] ? (await hydrate(teaRows, deviceId))[0] ?? null : null;
  const pollRows = await sql<ConfessionRow>(
    `select c.*, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.deleted = false and c.hidden = false and c.poll_options is not null
     order by (select count(*) from poll_votes v where v.confession_id = c.id) desc, c.created_at desc
     limit 8`,
  );
  return {
    confessions: Number(stats?.confessions ?? 0),
    countries: Number(stats?.countries ?? 0),
    spotlight: await hydrate(rows, deviceId),
    teaOfDay: tea,
    hotDrama: await hydrate(dramaRows, deviceId),
    topPolls: await hydrate(pollRows, deviceId),
  };
}

export async function typeCounts(): Promise<Array<{ post_type: string; n: number }>> {
  return sql<{ post_type: string; n: number }>(
    `select coalesce(post_type, 'confess') as post_type, count(*)::int as n
     from confessions
     where deleted = false and hidden = false
     group by 1
     order by n desc`,
  );
}

export async function categoryCounts(): Promise<Array<{ category: string; n: number }>> {
  return sql<{ category: string; n: number }>(
    `select coalesce(category, 'Other') as category, count(*)::int as n
     from confessions
     where deleted = false and hidden = false
     group by 1
     order by n desc`,
  );
}

export async function countryCounts(): Promise<Array<{ country_code: string; n: number }>> {
  return sql<{ country_code: string; n: number }>(
    `select country_code, count(*)::int as n
     from confessions
     where deleted = false and hidden = false and country_code is not null
     group by 1
     order by n desc`,
  );
}
