create table if not exists devices (
  id text primary key,
  alias text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create table if not exists confessions (
  id text primary key,
  device_id text not null references devices(id),
  body text not null,
  category text,
  country_code text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  hidden integer not null default 0,
  deleted integer not null default 0,
  pinned integer not null default 0,
  is_seed integer not null default 0,
  needs_support integer not null default 0,
  report_count integer not null default 0,
  reaction_count integer not null default 0,
  comment_count integer not null default 0
);

create table if not exists reactions (
  confession_id text not null references confessions(id),
  device_id text not null,
  emoji text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (confession_id, device_id)
);

create table if not exists comments (
  id text primary key,
  confession_id text not null references confessions(id),
  device_id text not null,
  parent_id text references comments(id),
  body text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  hidden integer not null default 0,
  deleted integer not null default 0,
  report_count integer not null default 0
);

create table if not exists reports (
  id text primary key,
  target_type text not null,
  target_id text not null,
  device_id text not null,
  reason text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (target_type, target_id, device_id)
);

create table if not exists rate_events (
  id integer primary key autoincrement,
  kind text not null,
  device_id text,
  ip_hash text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create index if not exists confessions_feed_idx
  on confessions (created_at desc)
  where deleted = 0 and hidden = 0;

create index if not exists confessions_category_idx
  on confessions (category)
  where deleted = 0 and hidden = 0;

create index if not exists confessions_country_idx
  on confessions (country_code)
  where deleted = 0 and hidden = 0;

create index if not exists confessions_device_idx on confessions (device_id, created_at desc);
create index if not exists confessions_pinned_idx on confessions (pinned) where pinned = 1;
create index if not exists comments_confession_idx on comments (confession_id, created_at);
create index if not exists comments_device_idx on comments (device_id, created_at desc);
create index if not exists reactions_confession_idx on reactions (confession_id);
create index if not exists reports_target_idx on reports (target_type, target_id);
create index if not exists reports_created_idx on reports (created_at desc);
create index if not exists rate_events_device_idx on rate_events (kind, device_id, created_at desc);
create index if not exists rate_events_ip_idx on rate_events (kind, ip_hash, created_at desc);
