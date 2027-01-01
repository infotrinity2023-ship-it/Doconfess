import { randomUUID } from "node:crypto";
import { isUuid } from "./alias";
import { sql, sqlOne } from "./db";
import { ensureDevice } from "./device";
import { filterContent } from "./filter";
import { gossipIdentityIssue } from "./gossip-safety";
import {
  dailyIndex,
  isKaleshCategory,
  isKaleshChoice,
  rankForXp,
  verdictClosed,
  VERDICT_LABEL,
  type KaleshChoice,
} from "./kalesh-time";
import { isGameId } from "./games";
import { reviewText } from "./moderation";

export type Evidence = { speaker: "A" | "B"; text: string };

export type CaseCard = {
  id: string;
  title: string;
  category: string;
  partyA: string;
  partyB: string | null;
  evidence: Evidence[];
  status: string;
  daily: boolean;
  closed: boolean;
  myVote: KaleshChoice | null;
  myPrediction: KaleshChoice | null;
  counts: Record<KaleshChoice, number> | null;
  totalVotes: number;
  verdict: KaleshChoice | null;
  verdictLabel: string | null;
  inviteToken: string | null;
  createdAt: string;
};

type CaseRow = {
  id: string;
  title: string;
  category: string;
  party_a: string;
  party_b: string | null;
  evidence: string;
  status: string;
  device_id: string | null;
  invite_token: string | null;
  created_at: string | Date;
  published_at: string | Date | null;
};

function parseEvidence(raw: string): Evidence[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === "object")
      .map((item) => {
        const row = item as { speaker?: string; text?: string };
        return {
          speaker: row.speaker === "B" ? ("B" as const) : ("A" as const),
          text: String(row.text ?? "").slice(0, 280),
        };
      })
      .filter((item) => item.text);
  } catch {
    return [];
  }
}

function emptyCounts(): Record<KaleshChoice, number> {
  return { a: 0, b: 0, both: 0, neither: 0 };
}

async function publishedIds(): Promise<string[]> {
  const rows = await sql<{ id: string }>(
    `select id from kalesh_cases
     where status = 'published' and hidden = false
     order by published_at asc nulls last, id asc`,
  );
  return rows.map((row) => row.id);
}

export async function dailyCaseId(now = new Date()): Promise<string | null> {
  const ids = await publishedIds();
  if (ids.length === 0) return null;
  return ids[dailyIndex(ids.length, now)] ?? null;
}

async function voteCounts(caseId: string): Promise<Record<KaleshChoice, number>> {
  const rows = await sql<{ choice: string; n: number }>(
    `select choice, count(*)::int as n from kalesh_votes where case_id = $1 group by choice`,
    [caseId],
  );
  const counts = emptyCounts();
  for (const row of rows) {
    if (isKaleshChoice(row.choice)) counts[row.choice] = Number(row.n);
  }
  return counts;
}

function leading(counts: Record<KaleshChoice, number>): KaleshChoice | null {
  const total = counts.a + counts.b + counts.both + counts.neither;
  if (total === 0) return null;
  return (Object.entries(counts) as Array<[KaleshChoice, number]>).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

type DeviceChoices = {
  votes: Map<string, string>;
  predictions: Map<string, string>;
};

async function loadDeviceChoices(deviceId: string | null): Promise<DeviceChoices> {
  if (!deviceId) return { votes: new Map(), predictions: new Map() };
  const votes = await sql<{ case_id: string; choice: string }>(
    `select case_id, choice from kalesh_votes where device_id = $1`,
    [deviceId],
  );
  const predictions = await sql<{ case_id: string; choice: string }>(
    `select case_id, choice from kalesh_predictions where device_id = $1`,
    [deviceId],
  );
  return {
    votes: new Map(votes.map((row) => [row.case_id, row.choice])),
    predictions: new Map(predictions.map((row) => [row.case_id, row.choice])),
  };
}

async function toCard(
  row: CaseRow,
  deviceId: string | null,
  dailyId: string | null,
  reveal: boolean,
  choices?: DeviceChoices,
): Promise<CaseCard> {
  const daily = row.id === dailyId;
  const closed = daily && verdictClosed();
  const voteChoice = choices
    ? choices.votes.get(row.id)
    : deviceId
      ? (await sqlOne<{ choice: string }>(`select choice from kalesh_votes where case_id = $1 and device_id = $2`, [row.id, deviceId]))
          ?.choice
      : undefined;
  const predictionChoice = choices
    ? choices.predictions.get(row.id)
    : deviceId
      ? (
          await sqlOne<{ choice: string }>(`select choice from kalesh_predictions where case_id = $1 and device_id = $2`, [
            row.id,
            deviceId,
          ])
        )?.choice
      : undefined;
  const vote = voteChoice ? { choice: voteChoice } : null;
  const prediction = predictionChoice ? { choice: predictionChoice } : null;
  const show = reveal || !!vote || closed;
  const counts = show ? await voteCounts(row.id) : null;
  const totalVotes = counts ? counts.a + counts.b + counts.both + counts.neither : 0;
  const verdict = closed && counts ? leading(counts) : null;
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    partyA: row.party_a,
    partyB: row.party_b,
    evidence: parseEvidence(row.evidence),
    status: row.status,
    daily,
    closed,
    myVote: vote && isKaleshChoice(vote.choice) ? vote.choice : null,
    myPrediction: prediction && isKaleshChoice(prediction.choice) ? prediction.choice : null,
    counts,
    totalVotes,
    verdict,
    verdictLabel: verdict ? VERDICT_LABEL[verdict] : null,
    inviteToken: deviceId && row.device_id === deviceId ? row.invite_token : null,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listCases(deviceId: string | null): Promise<CaseCard[]> {
  const dailyId = await dailyCaseId();
  const rows = await sql<CaseRow>(
    `select * from kalesh_cases
     where status = 'published' and hidden = false
     order by published_at desc nulls last, created_at desc
     limit 160`,
  );
  const choices = await loadDeviceChoices(deviceId);
  const cards: CaseCard[] = [];
  for (const row of rows) cards.push(await toCard(row, deviceId, dailyId, false, choices));
  return cards;
}

export async function getCase(id: string, deviceId: string | null): Promise<CaseCard | null> {
  if (!isUuid(id)) return null;
  const row = await sqlOne<CaseRow>(`select * from kalesh_cases where id = $1 and hidden = false`, [id]);
  if (!row) return null;
  if (row.status !== "published" && row.device_id !== deviceId) return null;
  return toCard(row, deviceId, await dailyCaseId(), false);
}

export async function courtHome(deviceId: string | null) {
  const dailyId = await dailyCaseId();
  const daily = dailyId ? await getCase(dailyId, deviceId) : null;
  const more = (await listCases(deviceId)).filter((item) => item.id !== dailyId).slice(0, 4);
  const voting = await sqlOne<{ n: number }>(
    `select count(distinct device_id)::int as n from kalesh_votes where created_at > now() - interval '1 day'`,
  );
  const yesterday = await sqlOne<{ n: number }>(
    `select count(*)::int as n from kalesh_votes where created_at > now() - interval '2 days' and created_at <= now() - interval '1 day'`,
  );
  return {
    daily,
    more,
    jurorsVoting: Number(voting?.n ?? 0),
    yesterdayVotes: Number(yesterday?.n ?? 0),
    closed: verdictClosed(),
  };
}

async function touchJuror(deviceId: string, xp: number) {
  await ensureDevice(deviceId);
  const today = new Date().toISOString().slice(0, 10);
  const row = await sqlOne<{ xp: number; streak: number; last_active: string | Date | null }>(
    `select xp, streak, last_active from juror_profiles where device_id = $1`,
    [deviceId],
  );
  if (!row) {
    await sql(`insert into juror_profiles (device_id, xp, streak, last_active) values ($1, $2, 1, $3::date)`, [
      deviceId,
      xp,
      today,
    ]);
    return;
  }
  const last = row.last_active ? new Date(row.last_active).toISOString().slice(0, 10) : "";
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const streak = last === today ? row.streak : last === yesterday ? row.streak + 1 : 1;
  await sql(`update juror_profiles set xp = xp + $2, streak = $3, last_active = $4::date, updated_at = now() where device_id = $1`, [
    deviceId,
    xp,
    streak,
    today,
  ]);
}

export async function castVote(caseId: string, deviceId: string, choice: string): Promise<CaseCard> {
  if (!isKaleshChoice(choice)) throw Object.assign(new Error("Choose a verdict."), { status: 400 });
  const card = await getCase(caseId, deviceId);
  if (!card || card.status !== "published") throw Object.assign(new Error("Not found"), { status: 404 });
  if (card.closed) throw Object.assign(new Error("Aaj ka faisla ho chuka hai."), { status: 409 });
  if (card.myVote) throw Object.assign(new Error("You already voted."), { status: 409 });
  await ensureDevice(deviceId);
  await sql(`insert into kalesh_votes (case_id, device_id, choice) values ($1, $2, $3)`, [caseId, deviceId, choice]);
  await touchJuror(deviceId, 20);
  const counts = await voteCounts(caseId);
  const majority = leading(counts);
  const pred = await sqlOne<{ choice: string; awarded: boolean }>(
    `select choice, awarded from kalesh_predictions where case_id = $1 and device_id = $2`,
    [caseId, deviceId],
  );
  if (pred && !pred.awarded && majority && pred.choice === majority) {
    await sql(`update kalesh_predictions set awarded = true where case_id = $1 and device_id = $2`, [caseId, deviceId]);
    await touchJuror(deviceId, 15);
  }
  const next = await getCase(caseId, deviceId);
  if (!next) throw Object.assign(new Error("Not found"), { status: 404 });
  return next;
}

export async function castPrediction(caseId: string, deviceId: string, choice: string): Promise<CaseCard> {
  if (!isKaleshChoice(choice)) throw Object.assign(new Error("Choose a prediction."), { status: 400 });
  const card = await getCase(caseId, deviceId);
  if (!card || card.status !== "published") throw Object.assign(new Error("Not found"), { status: 404 });
  if (card.myVote) throw Object.assign(new Error("Vote ke baad prediction nahi badalti."), { status: 409 });
  await ensureDevice(deviceId);
  await sql(
    `insert into kalesh_predictions (case_id, device_id, choice) values ($1, $2, $3)
     on conflict (case_id, device_id) do update set choice = excluded.choice`,
    [caseId, deviceId, choice],
  );
  const next = await getCase(caseId, deviceId);
  if (!next) throw Object.assign(new Error("Not found"), { status: 404 });
  return next;
}

async function moderateCaseText(text: string) {
  const filtered = filterContent(text, "confession");
  if (!filtered.ok) throw Object.assign(new Error(filtered.message), { status: 400 });
  const identity = gossipIdentityIssue(filtered.text);
  if (identity) throw Object.assign(new Error(identity), { status: 400 });
  const verdict = await reviewText(filtered.text);
  if (verdict.action === "block") throw Object.assign(new Error(verdict.hit.message), { status: 400 });
  return filtered.text;
}

export async function submitCase(input: {
  deviceId: string;
  title: string;
  category: string;
  partyA: string;
  partyB?: string | null;
}): Promise<{ id: string; inviteToken: string; pending: true }> {
  if (!isKaleshCategory(input.category)) throw Object.assign(new Error("Choose a case category."), { status: 400 });
  const title = (await moderateCaseText(input.title)).slice(0, 80);
  if (title.length < 4) throw Object.assign(new Error("Case title needs a few more words."), { status: 400 });
  const partyA = await moderateCaseText(input.partyA);
  const partyB = input.partyB?.trim() ? await moderateCaseText(input.partyB) : null;
  if (partyA.length < 20) throw Object.assign(new Error("Party A side needs a little more detail."), { status: 400 });
  await ensureDevice(input.deviceId);
  const id = randomUUID();
  const inviteToken = randomUUID();
  await sql(
    `insert into kalesh_cases (id, title, category, party_a, party_b, evidence, status, device_id, invite_token, hidden)
     values ($1, $2, $3, $4, $5, '[]', 'pending', $6, $7, true)`,
    [id, title, input.category, partyA, partyB, input.deviceId, inviteToken],
  );
  return { id, inviteToken, pending: true };
}

export async function addPartyB(token: string, deviceId: string, partyB: string): Promise<{ ok: true }> {
  const row = await sqlOne<{ id: string; party_b: string | null }>(
    `select id, party_b from kalesh_cases where invite_token = $1`,
    [token],
  );
  if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  if (row.party_b) throw Object.assign(new Error("Party B side is already on file."), { status: 409 });
  const text = await moderateCaseText(partyB);
  await ensureDevice(deviceId);
  await sql(`update kalesh_cases set party_b = $2 where id = $1`, [row.id, text]);
  return { ok: true };
}

export async function proposeFromPost(confessionId: string, deviceId: string): Promise<{ id: string; pending: true }> {
  if (!isUuid(confessionId)) throw Object.assign(new Error("Not found"), { status: 404 });
  const post = await sqlOne<{ body: string; title: string | null; post_type: string | null; hidden: boolean; deleted: boolean }>(
    `select body, title, post_type, hidden, deleted from confessions where id = $1`,
    [confessionId],
  );
  if (!post || post.deleted || post.hidden) throw Object.assign(new Error("Not found"), { status: 404 });
  if (post.post_type !== "gossip") throw Object.assign(new Error("Only Gossip and Drama posts can go to court."), { status: 400 });
  const created = await submitCase({
    deviceId,
    title: post.title || "Gossip kalesh",
    category: "Moral Dilemma",
    partyA: post.body,
  });
  await sql(`update kalesh_cases set source_confession_id = $2 where id = $1`, [created.id, confessionId]);
  return { id: created.id, pending: true };
}

export async function addCaseComment(caseId: string, deviceId: string, body: string) {
  const card = await getCase(caseId, deviceId);
  if (!card || card.status !== "published") throw Object.assign(new Error("Not found"), { status: 404 });
  const text = await moderateCaseText(body);
  await ensureDevice(deviceId);
  const id = randomUUID();
  await sql(`insert into kalesh_comments (id, case_id, device_id, body) values ($1, $2, $3, $4)`, [
    id,
    caseId,
    deviceId,
    text.slice(0, 500),
  ]);
  return listCaseComments(caseId);
}

export async function listCaseComments(caseId: string) {
  return sql<{ id: string; body: string; alias: string; created_at: string }>(
    `select c.id, c.body, d.alias, c.created_at
     from kalesh_comments c join devices d on d.id = c.device_id
     where c.case_id = $1 and c.hidden = false
     order by c.created_at asc
     limit 100`,
    [caseId],
  );
}

export async function jurorProfile(deviceId: string | null) {
  if (!deviceId) return { xp: 0, streak: 0, rank: rankForXp(0), alias: null as string | null };
  const row = await sqlOne<{ xp: number; streak: number; alias: string }>(
    `select j.xp, j.streak, d.alias
     from juror_profiles j join devices d on d.id = j.device_id
     where j.device_id = $1`,
    [deviceId],
  );
  const alias = await sqlOne<{ alias: string }>(`select alias from devices where id = $1`, [deviceId]);
  return {
    xp: Number(row?.xp ?? 0),
    streak: Number(row?.streak ?? 0),
    rank: rankForXp(Number(row?.xp ?? 0)),
    alias: row?.alias ?? alias?.alias ?? null,
  };
}

export async function leaderboard() {
  const rows = await sql<{ alias: string; xp: number; streak: number }>(
    `select d.alias, j.xp, j.streak
     from juror_profiles j join devices d on d.id = j.device_id
     order by j.xp desc, j.streak desc
     limit 20`,
  );
  return rows.map((row) => ({ ...row, xp: Number(row.xp), streak: Number(row.streak), rank: rankForXp(Number(row.xp)) }));
}

export async function listPendingCases() {
  return sql<{ id: string; title: string; category: string; party_a: string; party_b: string | null; created_at: string }>(
    `select id, title, category, party_a, party_b, created_at
     from kalesh_cases
     where status = 'pending'
     order by created_at desc
     limit 50`,
  );
}

export async function adminCaseAct(action: "approve" | "reject", id: string) {
  if (!isUuid(id)) throw Object.assign(new Error("Not found"), { status: 404 });
  if (action === "approve") {
    await sql(
      `update kalesh_cases set status = 'published', hidden = false, published_at = now() where id = $1 and status = 'pending'`,
      [id],
    );
    return;
  }
  await sql(`update kalesh_cases set status = 'rejected', hidden = true where id = $1`, [id]);
}

export async function recordGamePlay(input: {
  deviceId: string;
  gameId: string;
  seconds: number;
  mistakes: number;
  hints: number;
  grid: string;
}) {
  if (!isGameId(input.gameId)) {
    throw Object.assign(new Error("Unknown case file."), { status: 400 });
  }
  await ensureDevice(input.deviceId);
  const prior = await sqlOne<{ id: string }>(
    `select id from game_plays where device_id = $1 and game_id = $2 and created_at > now() - interval '1 day' limit 1`,
    [input.deviceId, input.gameId],
  );
  const id = randomUUID();
  const hints = Math.max(0, Math.min(40, Math.floor(input.hints)));
  await sql(
    `insert into game_plays (id, device_id, game_id, seconds, mistakes, hints, grid) values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      input.deviceId,
      input.gameId,
      Math.max(0, Math.min(60 * 60, Math.floor(input.seconds))),
      Math.max(0, Math.min(40, Math.floor(input.mistakes))),
      hints,
      input.grid.slice(0, 80),
    ],
  );
  if (!prior) {
    const base = input.mistakes === 0 ? 40 : 25;
    await touchJuror(input.deviceId, Math.max(5, base - hints * 5));
  }
  return gameStats(input.gameId);
}

export async function gameStats(gameId: string) {
  const row = await sqlOne<{ plays: number; best: number | null }>(
    `select count(*)::int as plays, min(seconds)::int as best from game_plays where game_id = $1`,
    [gameId],
  );
  return { plays: Number(row?.plays ?? 0), bestSeconds: row?.best == null ? null : Number(row.best) };
}

export async function inviteCase(token: string) {
  if (!isUuid(token)) return null;
  return sqlOne<{ id: string; title: string; party_a: string; party_b: string | null; status: string }>(
    `select id, title, party_a, party_b, status from kalesh_cases where invite_token = $1`,
    [token],
  );
}
