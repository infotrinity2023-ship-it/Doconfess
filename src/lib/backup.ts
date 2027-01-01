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

const CONFLICT_COLUMNS: Record<BackupTable, string[]> = {
  devices: ["id"],
  confessions: ["id"],
  reactions: ["confession_id", "device_id"],
  comments: ["id"],
  reports: ["id"],
  rate_events: ["id"],
  moderation_log: ["id"],
  poll_votes: ["confession_id", "device_id"],
  kalesh_cases: ["id"],
  kalesh_votes: ["case_id", "device_id"],
  kalesh_predictions: ["case_id", "device_id"],
  kalesh_comments: ["id"],
  juror_profiles: ["device_id"],
  game_plays: ["id"],
  kalesh_daily_verdicts: ["verdict_date"],
};

const COLUMN_DEFAULTS: Record<string, unknown> = {
  intent: "just_listen",
  post_type: "confess",
  hidden: false,
  deleted: false,
  pinned: false,
  is_seed: false,
  needs_support: false,
  pending_review: false,
  awarded: false,
  report_count: 0,
  reaction_count: 0,
  comment_count: 0,
  evidence: "[]",
  status: "pending",
  xp: 0,
  streak: 0,
  seconds: 0,
  mistakes: 0,
  hints: 0,
  grid: "",
  votes_a: 0,
  votes_b: 0,
  votes_both: 0,
  votes_neither: 0,
};

const ALLOWED_SOURCE_HOSTS = new Set([
  "confess-globe.apps.grok.bot",
  "doconfess.com",
  "www.doconfess.com",
]);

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

function rowValue(row: Record<string, unknown>, column: string): unknown {
  const value = row[column];
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "boolean") return value;
  if (value && typeof value === "object") return JSON.stringify(value);
  if (value == null && column in COLUMN_DEFAULTS) return COLUMN_DEFAULTS[column];
  return value ?? null;
}

async function upsertRow(table: BackupTable, row: Record<string, unknown>, columns: string[]) {
  const values = columns.map((column) => rowValue(row, column));
  const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
  const conflict = CONFLICT_COLUMNS[table];
  const updates = columns
    .filter((column) => !conflict.includes(column))
    .map((column) => `${column} = excluded.${column}`)
    .join(", ");
  await sql(
    `insert into ${table} (${columns.join(", ")}) values (${placeholders})
     on conflict (${conflict.join(", ")}) do update set ${updates}`,
    values,
  );
}

export async function importBackup(payload: unknown): Promise<{ imported: Record<string, number> }> {
  if (!isBackup(payload)) {
    throw Object.assign(new Error("Backup file is not a DoConfess export"), { status: 400 });
  }
  const imported: Record<string, number> = {};
  for (const table of BACKUP_TABLES) {
    const rows = payload.tables[table] ?? [];
    const columns = TABLE_COLUMNS[table];
    let count = 0;
    for (const row of rows) {
      if (table === "comments") {
        await upsertRow(table, { ...row, parent_id: null }, columns);
      } else {
        await upsertRow(table, row, columns);
      }
      count += 1;
    }
    imported[table] = count;
  }
  for (const row of payload.tables.comments ?? []) {
    if (!row.id || !row.parent_id) continue;
    await sql(`update comments set parent_id = $2 where id = $1`, [row.id, row.parent_id]);
  }
  return { imported };
}

function sourceBase(sourceUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(sourceUrl);
  } catch {
    throw Object.assign(new Error("Source site URL is not valid"), { status: 400 });
  }
  if (parsed.protocol !== "https:" || !ALLOWED_SOURCE_HOSTS.has(parsed.hostname)) {
    throw Object.assign(new Error("Source site must be the live DoConfess app"), { status: 400 });
  }
  return parsed.origin;
}

function adminCookie(response: Response): string {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = headers.getSetCookie?.() ?? [];
  const raw = cookies.length > 0 ? cookies : [response.headers.get("set-cookie") ?? ""];
  for (const item of raw) {
    const match = item.match(/(?:^|,\s*)cg_admin=([^;,\s]+)/);
    if (match?.[1]) return `cg_admin=${match[1]}`;
  }
  return "";
}

export async function pullBackup(sourceUrl: string, password: string): Promise<DoconfessBackup> {
  const base = sourceBase(sourceUrl);
  const login = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: base,
    },
    body: JSON.stringify({ password }),
  });
  if (!login.ok) {
    throw Object.assign(new Error("Could not sign in to the source site"), { status: 401 });
  }
  const cookie = adminCookie(login);
  if (!cookie) {
    throw Object.assign(new Error("Source site did not return an admin session"), { status: 502 });
  }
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
