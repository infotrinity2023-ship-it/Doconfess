const BOOL_COLUMNS = new Set([
  "hidden",
  "deleted",
  "pinned",
  "is_seed",
  "needs_support",
  "pending_review",
  "awarded",
]);

const NOW_SQL = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

function sqliteModifier(amount: string, unit: string): string {
  const n = Number(amount);
  const base = unit.replace(/s$/, "");
  const label = n === 1 ? base : `${base}s`;
  return `-${n} ${label}`;
}

function rewriteIntervals(sql: string): string {
  return sql.replace(
    /now\(\)\s*-\s*interval\s+'(\d+)\s+(day|days|hour|hours|minute|minutes)(?:\s+(\d+)\s+(hour|hours|minute|minutes))?'/gi,
    (_match, amount: string, unit: string, amount2?: string, unit2?: string) => {
      const mods = [`'${sqliteModifier(amount, unit)}'`];
      if (amount2 && unit2) mods.push(`'${sqliteModifier(amount2, unit2)}'`);
      return `strftime('%Y-%m-%dT%H:%M:%fZ','now',${mods.join(",")})`;
    },
  );
}

export function rewritePostgresSql(sql: string): string {
  let out = sql;
  out = out.replace(
    /now\(\)\s*-\s*make_interval\(\s*mins\s*=>\s*\$(\d+)\s*\)/gi,
    (_match, index: string) => `strftime('%Y-%m-%dT%H:%M:%fZ','now','-' || $${index} || ' minutes')`,
  );
  out = out.replace(
    /extract\(\s*epoch\s+from\s+\(\s*now\(\)\s*-\s*([a-zA-Z0-9_.]+)\s*\)\s*\)/gi,
    (_match, column: string) => `(unixepoch('now') - unixepoch(${column}))`,
  );
  out = rewriteIntervals(out);
  out = out.replace(/\bnow\(\)/gi, NOW_SQL);
  out = out.replace(/::(int|integer|uuid|date|timestamptz|text|boolean)/gi, "");
  out = out.replace(/\bpower\s*\(/gi, "pow(");
  out = out.replace(/\bfalse\b/gi, "0");
  out = out.replace(/\btrue\b/gi, "1");
  return out;
}

export function bindSqliteParams(sql: string, params: unknown[]): { sql: string; params: unknown[] } {
  const bound: unknown[] = [];
  const rewritten = sql.replace(/\$(\d+)/g, (_match, index: string) => {
    const value = params[Number(index) - 1];
    bound.push(normalizeParam(value));
    return "?";
  });
  return { sql: rewritten, params: bound };
}

function normalizeParam(value: unknown): unknown {
  if (typeof value === "boolean") return value ? 1 : 0;
  if (value instanceof Date) return value.toISOString();
  return value ?? null;
}

export function coerceSqliteRow<T>(row: Record<string, unknown>): T {
  const next: Record<string, unknown> = { ...row };
  for (const [key, value] of Object.entries(next)) {
    if (BOOL_COLUMNS.has(key) && (value === 0 || value === 1 || value === "0" || value === "1")) {
      next[key] = value === 1 || value === "1";
    }
  }
  return next as T;
}

export function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = "";
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (quote) {
      current += ch;
      if (ch === quote) {
        if (next === quote) {
          current += next;
          i += 1;
        } else {
          quote = null;
        }
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "-" && next === "-") {
      while (i < sql.length && sql[i] !== "\n") i += 1;
      current += "\n";
      continue;
    }
    if (ch === ";") {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = "";
      continue;
    }
    current += ch;
  }
  const trimmed = current.trim();
  if (trimmed) statements.push(trimmed);
  return statements;
}
