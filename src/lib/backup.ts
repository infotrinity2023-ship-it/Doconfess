import { sql } from "./db";

export const BACKUP_TABLES = [
  "devices",
  "confessions",
  "reactions",
  "comments",
  "reports",
  "rate_events",
  "moderation_log",
  "poll_votes",
  "kalesh_cases",
  "kalesh_votes",
  "kalesh_predictions",
  "kalesh_comments",
  "juror_profiles",
  "game_plays",
  "kalesh_daily_verdicts",
] as const;

export type BackupTable = (typeof BACKUP_TABLES)[number];

export type DoconfessBackup = {
  format: "doconfess-backup";
  version: 1;
  exportedAt: string;
  tables: Partial<Record<BackupTable, Array<Record<string, unknown>>>>;
};

const TABLE_COLUMNS: Record<BackupTable, string[]> = {
  devices: ["id", "alias", "created_at"],
  confessions: [
    "id",
    "device_id",
    "body",
    "category",
    "country_code",
    "created_at",
    "hidden",
    "deleted",
    "pinned",
    "is_seed",
    "needs_support",
    "report_count",
    "reaction_count",
    "comment_count",
    "title",
    "intent",
    "sticker_id",
    "pending_review",
    "post_type",
    "gossip_topic",
    "poll_options",
    "poll_question",
    "poll_ends_at",
  ],
  reactions: ["confession_id", "device_id", "emoji", "created_at"],
  comments: [
    "id",
    "confession_id",
    "device_id",
    "parent_id",
    "body",
    "created_at",
    "hidden",
    "deleted",
    "report_count",
    "sticker_id",
    "pending_review",
  ],
  reports: ["id", "target_type", "target_id", "device_id", "reason", "created_at"],
  rate_events: ["id", "kind", "device_id", "ip_hash", "created_at"],
  moderation_log: ["id", "target_type", "target_id", "action", "reason", "detail", "created_at"],
  poll_votes: ["confession_id", "device_id", "option_index", "created_at"],
  kalesh_cases: [
    "id",
    "title",
    "category",
    "party_a",
    "party_b",
    "evidence",
    "status",
    "device_id",
    "source_confession_id",
    "invite_token",
    "is_seed",
    "hidden",
    "created_at",
    "published_at",
  ],
  kalesh_votes: ["case_id", "device_id", "choice", "created_at"],
  kalesh_predictions: ["case_id", "device_id", "choice", "awarded", "created_at"],
  kalesh_comments: ["id", "case_id", "device_id", "body", "hidden", "created_at"],
  juror_profiles: ["device_id", "xp", "streak", "last_active", "updated_at"],
  game_plays: ["id", "device_id", "game_id", "seconds", "mistakes", "hints", "grid", "created_at"],
  kalesh_daily_verdicts: [
    "verdict_date",
    "case_id",
    "verdict",
    "votes_a",
    "votes_b",
    "votes_both",
    "votes_neither",
    "recorded_at",
  ],
};

function normalizeValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "boolean") return value;
  return value ?? null;
}

export async function exportBackup(): Promise<DoconfessBackup> {
  const tables: DoconfessBackup["tables"] = {};
  for (const table of BACKUP_TABLES) {
    try {
      const rows = await sql<Record<string, unknown>>(`select * from ${table}`);
      tables[table] = rows.map((row) => {
        const next: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(row)) next[key] = normalizeValue(value);
        return next;
      });
    } catch {
      tables[table] = [];
    }
  }
  return {
    format: "doconfess-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    tables,
  };
}

function isBackup(value: unknown): value is DoconfessBackup {
  if (!value || typeof value !== "object") return false;
  const row = value as DoconfessBackup;
  return row.format === "doconfess-backup" && row.version === 1 && !!row.tables && typeof row.tables === "object";
}

export async function importBackup(payload: unknown, replace: boolean): Promise<{ imported: Record<string, number> }> {
  if (!isBackup(payload)) {
    throw Object.assign(new Error("Backup file is not a DoConfess export"), { status: 400 });
  }
  if (replace) {
    for (const table of [...BACKUP_TABLES].reverse()) {
      try {
        await sql(`delete from ${table}`);
      } catch {
        /* table may not exist on an older database */
      }
    }
  }
  const imported: Record<string, number> = {};
  for (const table of BACKUP_TABLES) {
    const rows = payload.tables[table] ?? [];
    const columns = TABLE_COLUMNS[table];
    let count = 0;
    for (const row of rows) {
      const values = columns.map((column) => {
        const value = row[column];
        if (typeof value === "boolean") return value;
        return value ?? null;
      });
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
      await sql(
        `insert into ${table} (${columns.join(", ")}) values (${placeholders})
         on conflict do nothing`,
        values,
      );
      count += 1;
    }
    imported[table] = count;
  }
  return { imported };
}

export async function pullBackup(sourceUrl: string, password: string): Promise<DoconfessBackup> {
  const base = sourceUrl.replace(/\/$/, "");
  const login = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base },
    body: JSON.stringify({ password }),
  });
  if (!login.ok) {
    throw Object.assign(new Error("Could not sign in to the source site"), { status: 401 });
  }
  const cookie = login.headers.get("set-cookie") ?? "";
  const exported = await fetch(`${base}/api/admin/export`, {
    headers: { cookie },
  });
  if (!exported.ok) {
    throw Object.assign(new Error("Source site did not return a backup"), { status: 502 });
  }
  const payload = (await exported.json()) as unknown;
  if (!isBackup(payload)) {
    throw Object.assign(new Error("Source site returned an unexpected backup"), { status: 502 });
  }
  return payload;
}
