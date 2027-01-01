import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { resetTestDb, sql, sqlOne } from "../src/lib/db";
import { boardPulse, createComment, createConfession, getConfession, listFeed, reportTarget, setReaction, votePoll } from "../src/lib/queries";
import { releaseHeldModerationErrors } from "../src/lib/moderation-sweep";
import { isStickerId, parseStickerId } from "../src/lib/stickers";
import { isIntent } from "../src/lib/intents";
import {
  assertAdminLoginAllowed,
  assertRateLimit,
  clearAdminLoginFailures,
  RateLimitError,
  recordAdminLoginFailure,
  recordRateEvent,
} from "../src/lib/rate-limit";

process.env.CG_TEST = "1";

async function device() {
  return randomUUID();
}

describe("board rules", () => {
  beforeEach(async () => {
    await resetTestDb();
  });

  it("keeps one reaction per device per post", async () => {
    const author = await device();
    const fan = await device();
    const post = await createConfession({ deviceId: author, body: "A quiet confession about missing home." });
    await setReaction(post.id, fan, "❤️");
    await setReaction(post.id, fan, "😂");
    const rows = await sql<{ n: number }>(
      `select count(*)::int as n from reactions where confession_id = $1 and device_id = $2`,
      [post.id, fan],
    );
    expect(Number(rows[0]?.n)).toBe(1);
    const emoji = await sqlOne<{ emoji: string }>(
      `select emoji from reactions where confession_id = $1 and device_id = $2`,
      [post.id, fan],
    );
    expect(emoji?.emoji).toBe("😂");
  });

  it("auto-hides content after three reports", async () => {
    const author = await device();
    const post = await createConfession({ deviceId: author, body: "Please review this later if needed." });
    await reportTarget({ targetType: "confession", targetId: post.id, deviceId: await device(), reason: "spam" });
    await reportTarget({ targetType: "confession", targetId: post.id, deviceId: await device(), reason: "hate" });
    const mid = await sqlOne<{ hidden: boolean }>(`select hidden from confessions where id = $1`, [post.id]);
    expect(mid?.hidden).toBe(false);
    const last = await reportTarget({
      targetType: "confession",
      targetId: post.id,
      deviceId: await device(),
      reason: "harassment",
    });
    expect(last.hidden).toBe(true);
    const hidden = await sqlOne<{ hidden: boolean; report_count: number }>(
      `select hidden, report_count from confessions where id = $1`,
      [post.id],
    );
    expect(hidden?.hidden).toBe(true);
    expect(Number(hidden?.report_count)).toBe(3);
  });

  it("rate limits posts per device", async () => {
    const id = await device();
    const ip = "testhash";
    for (let i = 0; i < 5; i++) {
      await assertRateLimit("post", id, ip);
      await recordRateEvent("post", id, ip);
    }
    await expect(assertRateLimit("post", id, ip)).rejects.toBeInstanceOf(RateLimitError);
  });

  it("locks admin sign-in after repeated failures", async () => {
    const ip = "admin-lock-hash";
    for (let i = 0; i < 5; i++) {
      await assertAdminLoginAllowed(ip);
      await recordAdminLoginFailure(ip);
    }
    await expect(assertAdminLoginAllowed(ip)).rejects.toBeInstanceOf(RateLimitError);
    await clearAdminLoginFailures(ip);
    await expect(assertAdminLoginAllowed(ip)).resolves.toBeUndefined();
  });

  it("validates intent and stores a filtered title", async () => {
    const author = await device();
    await expect(
      createConfession({ deviceId: author, body: "A valid confession body.", intent: "shout" }),
    ).rejects.toThrow(/what you would like/i);
    const post = await createConfession({
      deviceId: author,
      body: "I needed someone to hear this without fixing it.",
      title: "Just sit with me",
      intent: "just_listen",
    });
    expect(post.intent).toBe("just_listen");
    expect(post.title).toBe("Just sit with me");
    expect(isIntent(post.intent)).toBe(true);
    await expect(
      createConfession({
        deviceId: await device(),
        body: "Another valid confession body.",
        title: "Reach me at 9876543210",
        intent: "need_advice",
      }),
    ).rejects.toThrow(/personal info/i);
    const feed = await listFeed({ tab: "latest", intent: "just_listen", deviceId: author });
    expect(feed.items.some((item) => item.id === post.id)).toBe(true);
    const other = await listFeed({ tab: "latest", intent: "need_advice", deviceId: author });
    expect(other.items.some((item) => item.id === post.id)).toBe(false);
  });

  it("reports live board pulse counts from visible confessions", async () => {
    const author = await device();
    await createConfession({
      deviceId: author,
      body: "A quiet note from one country.",
      countryCode: "IN",
    });
    await createConfession({
      deviceId: await device(),
      body: "Another quiet note from a second country.",
      countryCode: "US",
    });
    const pulse = await boardPulse(author);
    expect(pulse.confessions).toBeGreaterThanOrEqual(2);
    expect(pulse.countries).toBeGreaterThanOrEqual(2);
    expect(pulse.spotlight.length).toBeGreaterThan(0);
    expect(pulse.spotlight.length).toBeLessThanOrEqual(5);
  });

  it("accepts known sticker ids and rejects unknown ones", async () => {
    expect(isStickerId("dil-se")).toBe(true);
    expect(isStickerId("not-a-sticker")).toBe(false);
    expect(parseStickerId(null)).toBeNull();
    expect(() => parseStickerId("copyrighted-hero")).toThrow(/unknown sticker/i);
    const author = await device();
    const post = await createConfession({
      deviceId: author,
      body: "A confession with a small sticker.",
      stickerId: "sending-love",
    });
    expect(post.stickerId).toBe("sending-love");
    await expect(
      createConfession({ deviceId: author, body: "Another valid confession body.", stickerId: "nope" }),
    ).rejects.toThrow(/unknown sticker/i);
    const stickerOnly = await createComment({
      confessionId: post.id,
      deviceId: await device(),
      body: "",
      stickerId: "sab-theek-hoga",
    });
    expect(stickerOnly.stickerId).toBe("sab-theek-hoga");
    expect(stickerOnly.body).toBe("");
    await expect(
      createComment({ confessionId: post.id, deviceId: await device(), body: "", stickerId: "bad" }),
    ).rejects.toThrow(/unknown sticker/i);
  });

  it("rejects moderated confessions and comments before they are saved", async () => {
    const author = await device();
    await expect(createConfession({ deviceId: author, body: "I will kill you if you talk." })).rejects.toThrow(/threat/i);
    await expect(createConfession({ deviceId: author, body: "jaan se maar dunga" })).rejects.toThrow(/Dhamki|threat/i);
    await expect(createConfession({ deviceId: author, body: "Thank God I made it home." })).resolves.toMatchObject({
      body: "Thank God I made it home.",
    });
    const post = await createConfession({ deviceId: author, body: "A quiet confession about missing home." });
    await expect(
      createComment({ confessionId: post.id, deviceId: await device(), body: "Bhagwan ka majak uda raha hoon" }),
    ).rejects.toThrow(/religion/i);
    const feed = await listFeed({ tab: "latest", deviceId: author });
    expect(feed.items.some((item) => item.body.includes("kill you"))).toBe(false);
  });

  it("accepts a 10,000-word confession and rejects 10,001 words", async () => {
    const author = await device();
    const story = Array.from({ length: 10000 }, () => "word").join(" ");
    const post = await createConfession({ deviceId: author, body: story });
    expect(post.body.split(/\s+/).length).toBe(10000);
    await expect(
      createConfession({ deviceId: await device(), body: `${story} extra` }),
    ).rejects.toThrow(/10,000 words/);
  });

  it("stores post types, spill reactions, and one poll vote per device", async () => {
    const author = await device();
    const post = await createConfession({
      deviceId: author,
      body: "Meri colleague ne boss ko blame kiya, office mein sab chup rahe.",
      postType: "gossip",
      gossipTopic: "workplace",
      poll: true,
    });
    expect(post.postType).toBe("gossip");
    expect(post.gossipTopic).toBe("workplace");
    expect(post.poll?.options).toHaveLength(4);
    const fan = await device();
    const voted = await votePoll(post.id, fan, 0);
    expect(voted.poll?.myVote).toBe(0);
    expect(voted.poll?.counts[0]).toBe(1);
    await expect(votePoll(post.id, fan, 1)).rejects.toThrow(/already voted/i);
    const spilled = await setReaction(post.id, fan, "☕");
    expect(spilled.myReaction).toBe("☕");
    const feed = await listFeed({ tab: "latest", type: "gossip", deviceId: author });
    expect(feed.items.some((item) => item.id === post.id)).toBe(true);
  });

  it("validates poll option counts, filters options, and closes polls", async () => {
    const author = await device();
    await expect(
      createConfession({
        deviceId: author,
        body: "A short confess with a poll.",
        poll: true,
        pollOptions: ["Only one"],
      }),
    ).rejects.toThrow(/2 and 6/i);
    await expect(
      createConfession({
        deviceId: author,
        body: "A short confess with too many options.",
        poll: true,
        pollOptions: ["1", "2", "3", "4", "5", "6", "7"],
      }),
    ).rejects.toThrow(/2 and 6/i);
    await expect(
      createConfession({
        deviceId: author,
        body: "A short confess with a phone option.",
        poll: true,
        pollQuestion: "Which one?",
        pollOptions: ["Call 9876543210", "Skip"],
      }),
    ).rejects.toThrow(/personal info|asli naam/i);
    const post = await createConfession({
      deviceId: author,
      body: "Chai ya coffee?",
      postType: "polls",
      pollQuestion: "Chai ya coffee?",
      pollOptions: ["Chai ☕", "Coffee"],
      pollDuration: "24h",
    });
    expect(post.postType).toBe("polls");
    expect(post.poll?.options).toEqual(["Chai ☕", "Coffee"]);
    expect(post.poll?.closed).toBe(false);
    const fan = await device();
    const voted = await votePoll(post.id, fan, 0);
    expect(voted.poll?.myVote).toBe(0);
    await expect(votePoll(post.id, fan, 1)).rejects.toThrow(/already voted/i);
    await sql(`update confessions set poll_ends_at = now() - interval '1 minute' where id = $1`, [post.id]);
    await expect(votePoll(post.id, await device(), 1)).rejects.toThrow(/poll closed/i);
    const closed = await listFeed({ tab: "latest", type: "polls", deviceId: author });
    expect(closed.items.find((item) => item.id === post.id)?.poll?.closed).toBe(true);
  });

  it("rejects real names on gossip posts and allows role words", async () => {
    await expect(
      createConfession({
        deviceId: await device(),
        body: "Rohan Sharma ne office mein scene kiya.",
        postType: "gossip",
        gossipTopic: "workplace",
      }),
    ).rejects.toThrow(/asli naam/i);
    await expect(
      createConfession({
        deviceId: await device(),
        body: "Call me on 9876543210 about the office drama.",
        postType: "vent",
      }),
    ).rejects.toThrow(/asli naam/i);
    const safe = await createConfession({
      deviceId: await device(),
      body: "Mera boss aur meri colleague dono chup rahe.",
      postType: "gossip",
      gossipTopic: "workplace",
    });
    expect(safe.postType).toBe("gossip");
  });

  it("lets the original poster comment with the same device", async () => {
    const author = await device();
    const post = await createConfession({ deviceId: author, body: "I hope someone understands this." });
    const comment = await createComment({ confessionId: post.id, deviceId: author, body: "Adding a little more." });
    expect(comment.isOp).toBe(true);
  });

  it("releases posts held only for a moderation error and leaves policy or report holds hidden", async () => {
    const author = await device();
    const held = await createConfession({ deviceId: author, body: "I still miss the last train conversations." });
    const reported = await createConfession({ deviceId: await device(), body: "A second quiet note about missing home." });
    const blocked = await createConfession({ deviceId: await device(), body: "Thank God I got home safe tonight." });

    await sql(`update confessions set hidden = true, pending_review = true where id = $1`, [held.id]);
    await sql(
      `insert into moderation_log (id, target_type, target_id, action, reason, detail)
       values ($1, 'confession', $2, 'pending', 'ai_error', 'AI check failed; held for review')`,
      [randomUUID(), held.id],
    );

    await sql(`update confessions set hidden = true, pending_review = true, report_count = 1 where id = $1`, [reported.id]);
    await sql(
      `insert into moderation_log (id, target_type, target_id, action, reason, detail)
       values ($1, 'confession', $2, 'pending', 'ai_error', 'AI check failed; held for review')`,
      [randomUUID(), reported.id],
    );

    await sql(`update confessions set hidden = true, pending_review = true, body = $2 where id = $1`, [
      blocked.id,
      "I will kill you if you tell anyone.",
    ]);
    await sql(
      `insert into moderation_log (id, target_type, target_id, action, reason, detail)
       values ($1, 'confession', $2, 'pending', 'ai_error', 'AI check failed; held for review')`,
      [randomUUID(), blocked.id],
    );

    const released = await releaseHeldModerationErrors();
    expect(released.confessions).toBe(1);
    expect(await getConfession(held.id, null)).not.toBeNull();
    expect(await getConfession(reported.id, null)).toBeNull();
    expect(await getConfession(blocked.id, null)).toBeNull();
    const blockedRow = await sqlOne<{ hidden: boolean; pending_review: boolean }>(
      `select hidden, pending_review from confessions where id = $1`,
      [blocked.id],
    );
    expect(blockedRow?.hidden).toBe(true);
    expect(blockedRow?.pending_review).toBe(false);
  });
});
