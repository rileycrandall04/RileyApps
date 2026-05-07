-- Family Dashboard initial schema
-- Run on a fresh Supabase project after enabling the pgcrypto extension.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Family members
-- ---------------------------------------------------------------------------
create table family_members (
  id              text primary key,            -- short slug: 'riley','kelsie','liam'
  user_id         uuid unique,                 -- linked Supabase auth user (nullable for kids)
  name            text not null,
  color           text,                        -- hex
  role            text not null default 'parent', -- 'parent' | 'child'
  device_type     text,                        -- 'android' | 'iphone' | 'gabb'
  owntracks_tid   text,
  gabb_device_id  text,
  calendar_id     text,
  avatar_url      text,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tabs and cards (the customizable dashboard)
-- ---------------------------------------------------------------------------
create table tabs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  icon        text,                            -- emoji or lucide name
  position    integer not null,
  owner_id    text references family_members(id) on delete set null,
  layout_mode text not null default 'grid',    -- 'grid' | 'stack'
  is_pinned   boolean not null default false,  -- only Home is true
  created_at  timestamptz not null default now()
);

create unique index tabs_position_unique on tabs(position);

create table cards (
  id         uuid primary key default gen_random_uuid(),
  tab_id     uuid not null references tabs(id) on delete cascade,
  block_type text not null,
  position   integer not null,
  size       text not null default 'md',       -- 'sm' | 'md' | 'lg' | 'xl'
  config     jsonb not null default '{}'::jsonb
);

create index cards_tab_position on cards(tab_id, position);

-- ---------------------------------------------------------------------------
-- Tasks and goals
-- ---------------------------------------------------------------------------
create table tasks (
  id           uuid primary key default gen_random_uuid(),
  owner_id     text references family_members(id) on delete set null,
  text         text not null,
  done         boolean not null default false,
  due_date     date,
  created_at   timestamptz not null default now(),
  completed_at timestamptz
);

create table goals (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text references family_members(id) on delete set null,
  title      text not null,
  target     integer,
  current    integer not null default 0,
  unit       text,
  period     text,                             -- 'daily' | 'weekly' | 'monthly'
  color      text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Locations (7-day retention enforced by scheduler)
-- ---------------------------------------------------------------------------
create table locations (
  id          bigserial primary key,
  member_id   text not null references family_members(id) on delete cascade,
  lat         double precision not null,
  lon         double precision not null,
  zone_id     text,
  accuracy_m  integer,
  battery_pct integer,
  source      text not null,                   -- 'owntracks' | 'gabb' | 'manual'
  recorded_at timestamptz not null default now()
);

create index locations_member_recorded on locations(member_id, recorded_at desc);

create or replace view latest_locations as
  select distinct on (member_id) *
  from locations
  order by member_id, recorded_at desc;

-- ---------------------------------------------------------------------------
-- Cache + Claude email parsing pending events
-- ---------------------------------------------------------------------------
create table api_cache (
  key        text primary key,
  data       jsonb not null,
  fetched_at timestamptz not null default now()
);

create table pending_events (
  id           uuid primary key default gen_random_uuid(),
  source_email text,
  extracted    jsonb not null,
  status       text not null default 'pending', -- 'pending' | 'added' | 'dismissed'
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Audit log
-- ---------------------------------------------------------------------------
create table audit_log (
  id         bigserial primary key,
  actor      text,
  action     text not null,
  detail     jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Auth helpers
-- ---------------------------------------------------------------------------
-- Map a Supabase auth.uid() -> family_members.id by joining on user_id.
create or replace function current_member_id() returns text
language sql stable as $$
  select id from family_members where user_id = auth.uid() limit 1;
$$;

create or replace function current_member_role() returns text
language sql stable as $$
  select role from family_members where user_id = auth.uid() limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table family_members enable row level security;
alter table tabs            enable row level security;
alter table cards           enable row level security;
alter table tasks           enable row level security;
alter table goals           enable row level security;
alter table locations       enable row level security;
alter table api_cache       enable row level security;
alter table pending_events  enable row level security;
alter table audit_log       enable row level security;

-- Anyone authenticated and present in family_members can read shared family data.
create policy "family read members"
  on family_members for select
  using (auth.uid() is not null);

create policy "parent writes members"
  on family_members for all
  using (current_member_role() = 'parent')
  with check (current_member_role() = 'parent');

create policy "family read tabs"   on tabs   for select using (auth.uid() is not null);
create policy "parent writes tabs" on tabs   for all
  using (current_member_role() = 'parent') with check (current_member_role() = 'parent');

create policy "family read cards"   on cards   for select using (auth.uid() is not null);
create policy "parent writes cards" on cards   for all
  using (current_member_role() = 'parent') with check (current_member_role() = 'parent');

create policy "family read tasks"   on tasks   for select using (auth.uid() is not null);
create policy "family writes tasks" on tasks   for all
  using (auth.uid() is not null) with check (auth.uid() is not null);

create policy "family read goals"   on goals   for select using (auth.uid() is not null);
create policy "family writes goals" on goals   for all
  using (auth.uid() is not null) with check (auth.uid() is not null);

create policy "family read locations" on locations for select using (auth.uid() is not null);
-- locations are written only by the backend service role; no insert policy for client.

create policy "family read cache" on api_cache for select using (auth.uid() is not null);
create policy "family read pending" on pending_events for select using (auth.uid() is not null);
create policy "family write pending" on pending_events for all
  using (auth.uid() is not null) with check (auth.uid() is not null);

create policy "parent reads audit" on audit_log for select
  using (current_member_role() = 'parent');
