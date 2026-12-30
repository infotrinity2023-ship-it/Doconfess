import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { resetTestDb, sql, sqlOne } from "../src/lib/db";
import { castPrediction, castVote, courtHome, getCase, listCases, submitCase } from "../src/lib/kalesh";
import { dailyIndex, rankForXp, verdictClosed } from "../src/lib/kalesh-time";
import { createConfession, listFeed } from "../src/lib/queries";
import { enterSafeCode, freshRoom, ROOM_CODE, tapRoom } from "../src/lib/room-404";
import { objectionWorks } from "../src/lib/games";

process.env.CG_TEST = "1";

describe("feed fixes", () => {
  beforeEach(async () => {
    await resetTestDb();
  });

  it("defaults the feed route to latest", () => {
    const source = readFileSync(new URL("../src/app/api/feed/route.ts", import.meta.url), "utf8");
    expect(source).toContain('url.searchParams.get("tab") ?? "latest"');
    const home = readFileSync(new URL("../src/components/home-feed.tsx", import.meta.url), "utf8");
    expect(home).toContain('useState<FeedTab>("latest")');
  });

  it("boosts posts from the last day in trending", async () => {
    const author = randomUUID();
    const older = await createConfession({ deviceId: author, body: "Older confession for trending order." });
    const newer = await createConfession({ deviceId: author, body: "Brand new confession for trending boost." });
    await sql(`update confessions set hidden = true where is_seed = true`);
    await sql(`update confessions set created_at = now() - interval '3 days', reaction_count = 4 where id = $1`, [older.id]);
    await sql(`update confessions set reaction_count = 0 where id = $1`, [newer.id]);
    const feed = await listFeed({ tab: "trending", deviceId: author });
    const ids = feed.items.map((item) => item.id);
    expect(ids.indexOf(newer.id)).toBeLessThan(ids.indexOf(older.id));
  });

  it("shows only real reactions on seed posts", async () => {
    const rows = await sql<{ id: string; reaction_count: number; real: number }>(
      `select c.id, c.reaction_count,
              (select count(*)::int from reactions r where r.confession_id = c.id) as real
       from confessions c where c.is_seed = true`,
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(Number(row.reaction_count)).toBe(Number(row.real));
  });
});

describe("kalesh court", () => {
  beforeEach(async () => {
    await resetTestDb();
  });

  it("seeds more than 100 fictional cases and picks a daily case", async () => {
    const count = await sqlOne<{ n: number }>(`select count(*)::int as n from kalesh_cases where is_seed = true`);
    expect(Number(count?.n ?? 0)).toBeGreaterThanOrEqual(100);
    const sample = await sqlOne<{ party_a: string }>(`select party_a from kalesh_cases where is_seed = true limit 1`);
    expect(sample?.party_a.toLowerCase()).toContain("fictional");
    const home = await courtHome(null);
    expect(home.daily?.id).toBeTruthy();
    expect(home.jurorsVoting).toBe(0);
    expect((await listCases(null)).length).toBeGreaterThan(10);
  });

  it("reveals only real vote counts after a vote", async () => {
    const cases = await listCases(null);
    const id = cases[0]?.id ?? "";
    const voter = randomUUID();
    const before = await getCase(id, voter);
    expect(before?.counts).toBeNull();
    await castPrediction(id, voter, "b");
    const after = await castVote(id, voter, "b");
    expect(after.counts?.b).toBe(1);
    expect(after.totalVotes).toBe(1);
  });

  it("keeps a submitted case pending and blocks a phone number", async () => {
    const deviceId = randomUUID();
    await expect(
      submitCase({
        deviceId,
        title: "Phone wala case",
        category: "Office",
        partyA: "Call me on 9876543210 and hear my side of this fictional office story.",
      }),
    ).rejects.toThrow();
    const created = await submitCase({
      deviceId,
      title: "Shared lunch kalesh",
      category: "Office",
      partyA: "Party A says the fictional lunch order was changed without asking the table.",
      partyB: "Party B says one person had an allergy and the change was needed.",
    });
    const row = await sqlOne<{ status: string; hidden: boolean }>(`select status, hidden from kalesh_cases where id = $1`, [created.id]);
    expect(row?.status).toBe("pending");
    expect(row?.hidden).toBe(true);
    expect(await getCase(created.id, null)).toBeNull();
  });

  it("ranks jurors from xp thresholds", () => {
    expect(rankForXp(0)).toBe("Junior Juror");
    expect(rankForXp(500)).toBe("Senior Juror");
    expect(rankForXp(1500)).toBe("Junior Advocate");
    expect(rankForXp(50000)).toBe("Chief Justice of Kalesh");
    expect(dailyIndex(10)).toBeGreaterThanOrEqual(0);
    expect(typeof verdictClosed()).toBe("boolean");
  });
});

describe("room 404", () => {
  it("opens the door only after the 7392 chain", () => {
    let state = freshRoom(1);
    state = tapRoom(state, "clock");
    state = tapRoom(state, "rug");
    state = tapRoom(state, "key");
    state = tapRoom(state, "drawer", "small-key");
    state = tapRoom(state, "drawer");
    state = tapRoom(state, "lamp", "battery");
    state = tapRoom(state, "photo");
    state = tapRoom(state, "book");
    expect(state.flags.clock).toBe(true);
    expect(state.flags.photo).toBe(true);
    expect(state.message).toContain("FOURTH = 2");
    state = enterSafeCode(state, "0000");
    expect(state.flags.safeOpen).toBeFalsy();
    state = enterSafeCode(state, ROOM_CODE);
    expect(state.inventory).toContain("brass-key");
    state = tapRoom(state, "door", "brass-key");
    expect(state.done).toBe(true);
  });

  it("accepts a matching detective objection", () => {
    expect(objectionWorks("kabir-1", "log")).toBe(true);
    expect(objectionWorks("kabir-1", "cafe")).toBe(false);
  });
});
