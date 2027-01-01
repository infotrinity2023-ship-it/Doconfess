import { dailyCaseId } from "./kalesh";
import { istStamp, verdictClosed, type KaleshChoice } from "./kalesh-time";
import { sql, sqlOne } from "./db";

function leading(counts: Record<KaleshChoice, number>): KaleshChoice | null {
  const total = counts.a + counts.b + counts.both + counts.neither;
  if (total === 0) return null;
  return (Object.entries(counts) as Array<[KaleshChoice, number]>).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export async function recordDailyVerdict(now = new Date()): Promise<{ recorded: boolean; date: string }> {
  const date = istStamp(now).date;
  if (!verdictClosed(now)) return { recorded: false, date };
  const existing = await sqlOne<{ verdict_date: string }>(
    `select verdict_date from kalesh_daily_verdicts where verdict_date = $1`,
    [date],
  ).catch(() => null);
  if (existing) return { recorded: false, date };
  const caseId = await dailyCaseId(now);
  if (!caseId) return { recorded: false, date };
  const rows = await sql<{ choice: string; n: number }>(
    `select choice, count(*)::int as n from kalesh_votes where case_id = $1 group by choice`,
    [caseId],
  );
  const counts: Record<KaleshChoice, number> = { a: 0, b: 0, both: 0, neither: 0 };
  for (const row of rows) {
    if (row.choice === "a" || row.choice === "b" || row.choice === "both" || row.choice === "neither") {
      counts[row.choice] = Number(row.n);
    }
  }
  await sql(
    `insert into kalesh_daily_verdicts
      (verdict_date, case_id, verdict, votes_a, votes_b, votes_both, votes_neither)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (verdict_date) do nothing`,
    [date, caseId, leading(counts), counts.a, counts.b, counts.both, counts.neither],
  );
  return { recorded: true, date };
}
