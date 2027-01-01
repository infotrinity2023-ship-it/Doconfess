import { D1_MIGRATIONS } from "./d1-migrations";
import { bindSqliteParams, coerceSqliteRow, rewritePostgresSql, splitSqlStatements } from "./sql-sqlite";

type D1Like = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      all: <T>() => Promise<{ results?: T[] }>;
      run: () => Promise<unknown>;
    };
    all: <T>() => Promise<{ results?: T[] }>;
    run: () => Promise<unknown>;
  };
};

const migrated = new WeakMap<object, Promise<void>>();

function isRead(sql: string): boolean {
  return /^\s*(select|with|pragma)\b/i.test(sql);
}

async function applyMigrations(db: D1Like): Promise<void> {
  await db
    .prepare("create table if not exists schema_migrations (name text primary key)")
    .run();
  const doneRows = await db.prepare("select name from schema_migrations").all<{ name: string }>();
  const done = new Set((doneRows.results ?? []).map((row) => row.name));
  for (const migration of D1_MIGRATIONS) {
    if (done.has(migration.name)) continue;
    for (const statement of splitSqlStatements(migration.sql)) {
      if (statement.length > 100_000) {
        throw new Error(`D1 migration statement in ${migration.name} exceeds 100 KB`);
      }
      try {
        await db.prepare(statement).run();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!/duplicate column name/i.test(message)) throw error;
      }
    }
    await db.prepare("insert into schema_migrations (name) values (?)").bind(migration.name).run();
  }
}

export async function ensureD1Schema(db: D1Like): Promise<void> {
  const key = db as object;
  let pending = migrated.get(key);
  if (!pending) {
    pending = applyMigrations(db).catch((error) => {
      migrated.delete(key);
      throw error;
    });
    migrated.set(key, pending);
  }
  await pending;
}

export async function d1Sql<T>(db: D1Like, text: string, params: unknown[] = []): Promise<T[]> {
  await ensureD1Schema(db);
  const rewritten = rewritePostgresSql(text);
  const bound = bindSqliteParams(rewritten, params);
  const statement = db.prepare(bound.sql);
  const prepared = bound.params.length > 0 ? statement.bind(...bound.params) : statement;
  if (!isRead(bound.sql)) {
    await prepared.run();
    return [];
  }
  const result = await prepared.all<Record<string, unknown>>();
  return (result.results ?? []).map((row) => coerceSqliteRow<T>(row));
}
