alter table confessions add column if not exists pending_review boolean not null default false;
alter table comments add column if not exists pending_review boolean not null default false;

create table if not exists moderation_log (
  id uuid primary key,
  target_type text not null,
  target_id text not null,
  action text not null,
  reason text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists moderation_log_created_idx on moderation_log (created_at desc);
