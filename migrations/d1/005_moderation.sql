alter table confessions add column pending_review integer not null default 0;
alter table comments add column pending_review integer not null default 0;

create table if not exists moderation_log (
  id text primary key,
  target_type text not null,
  target_id text not null,
  action text not null,
  reason text not null,
  detail text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create index if not exists moderation_log_created_idx on moderation_log (created_at desc);
