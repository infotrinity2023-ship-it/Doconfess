import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { localModerate, reviewText } from "./moderation";

let started = false;

async function log(targetType: string, targetId: string, action: string, reason: string, detail?: string) {
  await sql(
    `insert into moderation_log (id, target_type, target_id, action, reason, detail)
     values ($1, $2, $3, $4, $5, $6)`,
    [randomUUID(), targetType, targetId, action, reason, detail ?? null],
  );
}

async function heldForModerationError(targetType: string, targetId: string): Promise<boolean> {
  const rows = await sql<{ reason: string }>(
    `select reason from moderation_log
     where target_type = $1 and target_id = $2
     order by created_at desc
     limit 1`,
    [targetType, targetId],
  );
  return rows[0]?.reason === "ai_error";
}

export async function releaseHeldModerationErrors(): Promise<{ confessions: number; comments: number }> {
  let confessions = 0;
  let comments = 0;
  const heldPosts = await sql<{ id: string; title: string | null; body: string; report_count: number }>(
    `select id, title, body, report_count from confessions
     where deleted = false and hidden = true and pending_review = true`,
  );
  for (const row of heldPosts) {
    if (row.report_count > 0 || !(await heldForModerationError("confession", row.id))) continue;
    const text = `${row.title ?? ""} ${row.body}`;
    const local = localModerate(text);
    if (local) {
      await sql(`update confessions set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("confession", row.id, "sweep_hide", local.reason, local.message);
      continue;
    }
    const verdict = await reviewText(text);
    if (verdict.action === "block") {
      await sql(`update confessions set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("confession", row.id, "sweep_hide", verdict.hit.reason, verdict.hit.message);
      continue;
    }
    await sql(`update confessions set hidden = false, pending_review = false where id = $1`, [row.id]);
    await log("confession", row.id, "release", "ai_error", "Released after moderation error hold");
    confessions += 1;
  }

  const heldComments = await sql<{ id: string; confession_id: string; body: string; report_count: number }>(
    `select id, confession_id, body, report_count from comments
     where deleted = false and hidden = true and pending_review = true`,
  );
  for (const row of heldComments) {
    if (!row.body.trim() || row.report_count > 0 || !(await heldForModerationError("comment", row.id))) continue;
    const local = localModerate(row.body);
    if (local) {
      await sql(`update comments set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("comment", row.id, "sweep_hide", local.reason, local.message);
      continue;
    }
    const verdict = await reviewText(row.body);
    if (verdict.action === "block") {
      await sql(`update comments set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("comment", row.id, "sweep_hide", verdict.hit.reason, verdict.hit.message);
      continue;
    }
    await sql(`update comments set hidden = false, pending_review = false where id = $1`, [row.id]);
    await sql(
      `update confessions set comment_count = (
         select count(*) from comments where confession_id = $1 and deleted = false and hidden = false
       ) where id = $1`,
      [row.confession_id],
    );
    await log("comment", row.id, "release", "ai_error", "Released after moderation error hold");
    comments += 1;
  }

  if (confessions > 0 || comments > 0) {
    await log("board", "release", "release_done", "ai_error", `Released ${confessions} posts and ${comments} comments`);
  }
  console.log(`Released ${confessions} posts and ${comments} comments held for moderation errors`);
  return { confessions, comments };
}

export async function sweepExistingContent(): Promise<void> {
  await releaseHeldModerationErrors();
  const confessions = await sql<{ id: string; title: string | null; body: string }>(
    `select id, title, body from confessions where deleted = false and hidden = false`,
  );
  for (const row of confessions) {
    const text = `${row.title ?? ""} ${row.body}`;
    const local = localModerate(text);
    if (local) {
      await sql(`update confessions set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("confession", row.id, "sweep_hide", local.reason, local.message);
      continue;
    }
    const verdict = await reviewText(text);
    if (verdict.action === "block") {
      await sql(`update confessions set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("confession", row.id, "sweep_hide", verdict.hit.reason, verdict.hit.message);
    } else if (verdict.action === "pending") {
      await sql(`update confessions set hidden = true, pending_review = true where id = $1`, [row.id]);
      await log("confession", row.id, "pending", "ai_error", "AI check failed; held for review");
    }
  }

  const comments = await sql<{ id: string; body: string }>(
    `select id, body from comments where deleted = false and hidden = false`,
  );
  for (const row of comments) {
    if (!row.body.trim()) continue;
    const local = localModerate(row.body);
    if (local) {
      await sql(`update comments set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("comment", row.id, "sweep_hide", local.reason, local.message);
      continue;
    }
    const verdict = await reviewText(row.body);
    if (verdict.action === "block") {
      await sql(`update comments set hidden = true, pending_review = false where id = $1`, [row.id]);
      await log("comment", row.id, "sweep_hide", verdict.hit.reason, verdict.hit.message);
    } else if (verdict.action === "pending") {
      await sql(`update comments set hidden = true, pending_review = true where id = $1`, [row.id]);
      await log("comment", row.id, "pending", "ai_error", "AI check failed; held for review");
    }
  }
}

async function sweepRecentlyFinished(): Promise<boolean> {
  const row = await sql<{ created_at: string | Date }>(
    `select created_at from moderation_log
     where action = 'sweep_done' and created_at > now() - interval '6 hours'
     order by created_at desc
     limit 1`,
  );
  return row.length > 0;
}

export function startModerationSweep() {
  if (started || process.env.CG_TEST === "1") return;
  if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") return;
  started = true;
  void (async () => {
    if (await sweepRecentlyFinished()) return;
    await sweepExistingContent();
    await log("board", "sweep", "sweep_done", "sweep", "Background re-check finished");
  })().catch((error) => {
    console.error("moderation sweep failed", error);
    started = false;
  });
}
