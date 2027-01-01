import { createHmac } from "node:crypto";
import { readSecret } from "./cloudflare-env";
import { listPendingCases } from "./kalesh";
import { sql, sqlOne } from "./db";
import { readCookie, safeEqual } from "./http";

export function adminPassword(): string {
  return readSecret("ADMIN_PASSWORD");
}

export function adminEnabled(): boolean {
  return adminPassword() !== "";
}

export function adminToken(): string {
  return createHmac("sha256", adminPassword()).update("confess-globe-admin").digest("hex");
}

export function isAdminRequest(request: Request): boolean {
  if (!adminEnabled()) return false;
  const cookie = readCookie(request, "cg_admin");
  if (!cookie) return false;
  return safeEqual(cookie, adminToken());
}

export function requireAdmin(request: Request): void {
  if (!adminEnabled()) {
    throw Object.assign(new Error("Admin is disabled until ADMIN_PASSWORD is set"), { status: 503 });
  }
  if (!isAdminRequest(request)) {
    throw Object.assign(new Error("Admin sign-in required"), { status: 401 });
  }
}

export async function listModerationQueue() {
  const confessions = await sql(
    `select c.id, c.title, c.body, c.category, c.country_code, c.created_at, c.hidden, c.pending_review, c.pinned,
            c.report_count, c.deleted, d.alias
     from confessions c join devices d on d.id = c.device_id
     where c.deleted = false and (c.hidden = true or c.report_count > 0 or c.pending_review = true)
     order by c.hidden desc, c.report_count desc, c.created_at desc
     limit 100`,
  );
  const comments = await sql(
    `select cm.id, cm.body, cm.confession_id, cm.created_at, cm.hidden, cm.pending_review, cm.report_count, d.alias
     from comments cm join devices d on d.id = cm.device_id
     where cm.deleted = false and (cm.hidden = true or cm.report_count > 0 or cm.pending_review = true)
     order by cm.hidden desc, cm.report_count desc, cm.created_at desc
     limit 100`,
  );
  const reports = await sql(
    `select target_type, target_id, reason, created_at
     from reports order by created_at desc limit 100`,
  );
  const logs = await sql(
    `select id, target_type, target_id, action, reason, detail, created_at
     from moderation_log order by created_at desc limit 100`,
  );
  const cases = await listPendingCases();
  return { confessions, comments, reports, logs, cases };
}

export async function adminAct(
  action: "restore" | "delete" | "pin" | "unpin",
  targetType: "confession" | "comment",
  targetId: string,
) {
  if (targetType === "confession") {
    const row = await sqlOne(`select id from confessions where id = $1`, [targetId]);
    if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
    if (action === "restore") {
      await sql(`update confessions set hidden = false, pending_review = false where id = $1`, [targetId]);
    } else if (action === "delete") {
      await sql(`update confessions set deleted = true, hidden = true, pending_review = false, pinned = false where id = $1`, [targetId]);
    } else if (action === "pin") {
      await sql(`update confessions set pinned = true, hidden = false, pending_review = false where id = $1`, [targetId]);
    } else if (action === "unpin") {
      await sql(`update confessions set pinned = false where id = $1`, [targetId]);
    }
    return;
  }
  if (action === "pin" || action === "unpin") {
    throw Object.assign(new Error("Only confessions can be pinned"), { status: 400 });
  }
  const row = await sqlOne<{ confession_id: string }>(`select confession_id from comments where id = $1`, [targetId]);
  if (!row) throw Object.assign(new Error("Not found"), { status: 404 });
  if (action === "restore") {
    await sql(`update comments set hidden = false, pending_review = false where id = $1`, [targetId]);
  } else {
    await sql(`update comments set deleted = true, hidden = true, pending_review = false where id = $1`, [targetId]);
  }
  await sql(
    `update confessions set comment_count = (
       select count(*) from comments where confession_id = $1 and deleted = false and hidden = false
     ) where id = $1`,
    [row.confession_id],
  );
}
