import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "migrations");
const outDir = path.join(root, "migrations", "d1");

function sqliteModifier(amount, unit) {
  const n = Number(amount);
  const base = unit.replace(/s$/, "");
  const label = n === 1 ? base : `${base}s`;
  return `-${n} ${label}`;
}

function rewriteOutsideStrings(sql, rewrite) {
  let out = "";
  let quote = null;
  let chunk = "";
  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (quote) {
      out += ch;
      if (ch === quote) {
        if (next === quote) {
          out += next;
          i += 1;
        } else {
          quote = null;
        }
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      out += rewrite(chunk);
      chunk = "";
      quote = ch;
      out += ch;
      continue;
    }
    chunk += ch;
  }
  out += rewrite(chunk);
  return out;
}

function rewriteSqlChunk(chunk) {
  let out = chunk;
  out = out.replace(/\bnow\(\)/gi, "strftime('%Y-%m-%dT%H:%M:%fZ','now')");
  out = out.replace(/::(int|integer|uuid|date|timestamptz|text|boolean)/gi, "");
  out = out.replace(/\btimestamptz\b/gi, "text");
  out = out.replace(/\buuid\b/gi, "text");
  out = out.replace(/\bboolean\b/gi, "integer");
  out = out.replace(/\bbigserial primary key\b/gi, "integer primary key autoincrement");
  out = out.replace(/\bfalse\b/gi, "0");
  out = out.replace(/\btrue\b/gi, "1");
  out = out.replace(/\bon conflict do nothing\b/gi, "on conflict do nothing");
  return out;
}

function rewriteIntervals(sql) {
  return sql.replace(
    /now\(\)\s*([+-])\s*interval\s+'(\d+)\s+(day|days|hour|hours|minute|minutes)(?:\s+(\d+)\s+(hour|hours|minute|minutes))?'/gi,
    (_match, sign, amount, unit, amount2, unit2) => {
      const first = sqliteModifier(amount, unit);
      const mods = [`'${sign === "+" ? first.replace("-", "+") : first}'`];
      if (amount2 && unit2) {
        const second = sqliteModifier(amount2, unit2);
        mods.push(`'${sign === "+" ? second.replace("-", "+") : second}'`);
      }
      return `strftime('%Y-%m-%dT%H:%M:%fZ','now',${mods.join(",")})`;
    },
  );
}

function convert(sql) {
  let out = rewriteIntervals(sql);
  out = rewriteOutsideStrings(out, rewriteSqlChunk);
  out = out.replace(
    /default strftime\('%Y-%m-%dT%H:%M:%fZ','now'\)/gi,
    "default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
  );
  out = out.replace(
    /update confessions c set\s+reaction_count = \(select count\(\*\) from reactions r where r\.confession_id = c\.id\),\s+comment_count = \(select count\(\*\) from comments m where m\.confession_id = c\.id and m\.deleted = 0 and m\.hidden = 0\)\s+where c\.is_seed = 1;/gi,
    `update confessions set
  reaction_count = (select count(*) from reactions r where r.confession_id = confessions.id),
  comment_count = (select count(*) from comments m where m.confession_id = confessions.id and m.deleted = 0 and m.hidden = 0)
where is_seed = 1;`,
  );
  out = out.replace(/add column if not exists/gi, "add column");
  out = out.replace(/\)\s*as v\([^)]*\)/gi, ")");
  out = out.replace(/insert into reactions /gi, "insert or ignore into reactions ");
  out = out.replace(/insert into poll_votes /gi, "insert or ignore into poll_votes ");
  out = out.replace(/\s+on conflict do nothing/gi, "");
  return out;
}

await mkdir(outDir, { recursive: true });
const files = (await readdir(sourceDir)).filter((name) => name.endsWith(".sql")).sort();
for (const file of files) {
  const converted = convert(await readFile(path.join(sourceDir, file), "utf8"));
  await writeFile(path.join(outDir, file), converted);
  console.log(`converted ${file} (${Buffer.byteLength(converted)} bytes)`);
}

const extra = `-- Daily Kalesh verdict snapshot written by the 9 PM IST cron.
create table if not exists kalesh_daily_verdicts (
  verdict_date text primary key,
  case_id text not null,
  verdict text,
  votes_a integer not null default 0,
  votes_b integer not null default 0,
  votes_both integer not null default 0,
  votes_neither integer not null default 0,
  recorded_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`;
await writeFile(path.join(outDir, "011_daily_verdict.sql"), extra);
console.log("converted 011_daily_verdict.sql");
