import { bindCloudflareEnv, cloudflareBindings, onCloudflareWorkers, type CloudflareBindings } from "./cloudflare-env";
import { d1Sql } from "./d1";

const cache = globalThis as unknown as {
  dbPool?: { query: (text: string, params: unknown[]) => Promise<{ rows: unknown[] }> };
  dbLocal?: Promise<{ query: <T>(text: string, params?: unknown[]) => Promise<{ rows: T[] }>; exec: (sql: string) => Promise<unknown>; close: () => Promise<void>; transaction: <T>(fn: (tx: { exec: (sql: string) => Promise<unknown>; query: (sql: string, params?: unknown[]) => Promise<unknown> }) => Promise<T>) => Promise<T> }>;
};

async function workerDb() {
  const existing = cloudflareBindings()?.DB;
  if (existing) return existing;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const env = (await getCloudflareContext({ async: true })).env as CloudflareBindings;
    bindCloudflareEnv(env);
    return env.DB ?? null;
  } catch {
    return null;
  }
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const d1 = await workerDb();
  if (d1) return d1Sql<T>(d1, text, params);
  if (onCloudflareWorkers()) {
    throw new Error("D1 binding DB is missing");
  }

  const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  if (databaseUrl !== "") {
    if (!cache.dbPool) {
      const pg = await import("pg");
      cache.dbPool = new pg.default.Pool({ connectionString: databaseUrl, max: 5 });
    }
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

export async function sqlOne<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await sql<T>(text, params);
  return rows[0] ?? null;
}

async function startLocal() {
  const { readdir, readFile } = await import("node:fs/promises");
  const { PGlite } = await import("@electric-sql/pglite");
  const memory = process.env.CG_TEST === "1" || process.env.NODE_ENV === "production";
  const db = new PGlite(memory ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

export async function resetTestDb(): Promise<void> {
  if (cache.dbLocal) {
    const db = await cache.dbLocal.catch(() => null);
    await db?.close().catch(() => undefined);
    cache.dbLocal = undefined;
  }
}
