update confessions
set reaction_count = (select count(*) from reactions where reactions.confession_id = confessions.id),
    comment_count = (
      select count(*) from comments
      where comments.confession_id = confessions.id and comments.deleted = 0 and comments.hidden = 0
    )
where is_seed = 1;

create table if not exists kalesh_cases (
  id text primary key,
  title text not null,
  category text not null,
  party_a text not null,
  party_b text,
  evidence text not null default '[]',
  status text not null default 'pending',
  device_id text,
  source_confession_id text,
  invite_token text unique,
  is_seed integer not null default 0,
  hidden integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  published_at text
);

create table if not exists kalesh_votes (
  case_id text not null references kalesh_cases(id),
  device_id text not null,
  choice text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (case_id, device_id)
);

create table if not exists kalesh_predictions (
  case_id text not null references kalesh_cases(id),
  device_id text not null,
  choice text not null,
  awarded integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key (case_id, device_id)
);

create table if not exists kalesh_comments (
  id text primary key,
  case_id text not null references kalesh_cases(id),
  device_id text not null,
  body text not null,
  hidden integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create table if not exists juror_profiles (
  device_id text primary key,
  xp integer not null default 0,
  streak integer not null default 0,
  last_active date,
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create table if not exists game_plays (
  id text primary key,
  device_id text not null,
  game_id text not null,
  seconds integer not null default 0,
  mistakes integer not null default 0,
  hints integer not null default 0,
  grid text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create index if not exists kalesh_cases_status_idx on kalesh_cases (status, published_at desc);
create index if not exists kalesh_votes_case_idx on kalesh_votes (case_id);
create index if not exists game_plays_game_idx on game_plays (game_id, created_at desc);
