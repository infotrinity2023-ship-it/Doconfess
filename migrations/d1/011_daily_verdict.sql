-- Daily Kalesh verdict snapshot written by the 9 PM IST cron.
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
