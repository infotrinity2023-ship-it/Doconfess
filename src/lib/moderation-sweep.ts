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

export async function sweepExistingContent(): Promise<void> {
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

export function startModerationSweep() {
  if (started || process.env.CG_TEST === "1") return;
  started = true;
  void sweepExistingContent().catch((error) => {
    console.error("moderation sweep failed", error);
    started = false;
  });
}
