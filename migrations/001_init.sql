create table if not exists devices (
  id text primary key,
  alias text not null,
  created_at timestamptz not null default now()
);

create table if not exists confessions (
  id uuid primary key,
  device_id text not null references devices(id),
  body text not null,
  category text,
  country_code text,
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  deleted boolean not null default false,
  pinned boolean not null default false,
  is_seed boolean not null default false,
  needs_support boolean not null default false,
  report_count integer not null default 0,
  reaction_count integer not null default 0,
  comment_count integer not null default 0
);

create table if not exists reactions (
  confession_id uuid not null references confessions(id),
  device_id text not null,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (confession_id, device_id)
);

create table if not exists comments (
  id uuid primary key,
  confession_id uuid not null references confessions(id),
  device_id text not null,
  parent_id uuid references comments(id),
  body text not null,
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  deleted boolean not null default false,
  report_count integer not null default 0
);

create table if not exists reports (
  id uuid primary key,
  target_type text not null,
  target_id uuid not null,
  device_id text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, device_id)
);

create table if not exists rate_events (
  id bigserial primary key,
  kind text not null,
  device_id text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists confessions_feed_idx
  on confessions (created_at desc)
  where deleted = false and hidden = false;

create index if not exists confessions_category_idx
  on confessions (category)
  where deleted = false and hidden = false;

create index if not exists confessions_country_idx
  on confessions (country_code)
  where deleted = false and hidden = false;

create index if not exists confessions_device_idx on confessions (device_id, created_at desc);
create index if not exists confessions_pinned_idx on confessions (pinned) where pinned = true;
create index if not exists comments_confession_idx on comments (confession_id, created_at);
create index if not exists comments_device_idx on comments (device_id, created_at desc);
create index if not exists reactions_confession_idx on reactions (confession_id);
create index if not exists reports_target_idx on reports (target_type, target_id);
create index if not exists reports_created_idx on reports (created_at desc);
create index if not exists rate_events_device_idx on rate_events (kind, device_id, created_at desc);
create index if not exists rate_events_ip_idx on rate_events (kind, ip_hash, created_at desc);
