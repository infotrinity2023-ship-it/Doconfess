import { describe, expect, it } from "vitest";
import { bindSqliteParams, rewritePostgresSql, splitSqlStatements } from "../src/lib/sql-sqlite";

describe("sqlite rewrite", () => {
  it("rewrites postgres placeholders, casts, and time filters", () => {
    const sql = rewritePostgresSql(
      `select count(*)::int as n from rate_events
       where kind = $1 and created_at > now() - make_interval(mins => $2)`,
    );
    expect(sql).toContain("count(*) as n");
    expect(sql).toContain("strftime('%Y-%m-%dT%H:%M:%fZ','now','-' || $2 || ' minutes')");
    const bound = bindSqliteParams(sql, ["post", 60]);
    expect(bound.sql).toContain("kind = ?");
    expect(bound.params).toEqual(["post", 60]);
  });

  it("repeats bound values when a placeholder is reused", () => {
    const bound = bindSqliteParams(
      "update confessions set reaction_count = (select count(*) from reactions where confession_id = $1) where id = $1",
      ["abc"],
    );
    expect(bound.sql.match(/\?/g)?.length).toBe(2);
    expect(bound.params).toEqual(["abc", "abc"]);
  });

  it("rewrites trending epoch math and boolean literals", () => {
    const sql = rewritePostgresSql(
      `select * from confessions
       where deleted = false and hidden = false
         and created_at > now() - interval '24 hours'
       order by power(extract(epoch from (now() - created_at)) / 3600.0 + 2.0, 1.35) desc`,
    );
    expect(sql).toContain("deleted = 0");
    expect(sql).toContain("hidden = 0");
    expect(sql).toContain("strftime('%Y-%m-%dT%H:%M:%fZ','now','-24 hours')");
    expect(sql).toContain("pow(");
    expect(sql).toContain("unixepoch('now') - unixepoch(created_at)");
  });

  it("splits migration statements without breaking quoted semicolons", () => {
    const statements = splitSqlStatements("insert into t (body) values ('a; b'); select 1;");
    expect(statements).toEqual(["insert into t (body) values ('a; b')", "select 1"]);
  });
});
