-- 513 Hub: database schema for Supabase.
--
-- Run this whole file once in the Supabase SQL editor (Database → SQL editor →
-- New query → paste → Run). It is safe to run again.
--
-- Security model: every table has row-level security switched on. The only
-- people who can read or write anything are those who (1) signed in with
-- Google and (2) have their Google email listed in hub_members. Membership is
-- checked against the email Google itself vouches for, not anything a user
-- can edit on their own profile.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.hub_members (
  email text primary key,
  name text,
  added_at timestamptz not null default now()
);

-- One row per lead, contact, inspection or activity entry. The record itself
-- is stored as JSON in the same shape the hub uses (see src/lib/hub/types.ts).
create table if not exists public.hub_records (
  kind text not null check (kind in ('lead', 'contact', 'inspection', 'activity')),
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (kind, id)
);

-- Small shared values: the price list, each person's Academy progress,
-- agreements (doc:), templates (tpl:), Spectora notes (report:) and the
-- review queue (inbox:). The app uses these key prefixes; no extra tables.
create table if not exists public.hub_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists hub_records_updated_idx on public.hub_records (updated_at desc);

-- ---------------------------------------------------------------------------
-- Who is a member
-- ---------------------------------------------------------------------------

create or replace function public.is_hub_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.identities i
    join public.hub_members m on lower(m.email) = lower(i.identity_data ->> 'email')
    where i.user_id = (select auth.uid())
      and i.provider = 'google'
  );
$$;

revoke all on function public.is_hub_member() from public, anon;
grant execute on function public.is_hub_member() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.hub_members enable row level security;
alter table public.hub_records enable row level security;
alter table public.hub_settings enable row level security;

revoke all on public.hub_members, public.hub_records, public.hub_settings from anon;
grant select on public.hub_members to authenticated;
grant select, insert, update, delete on public.hub_records, public.hub_settings to authenticated;
grant all on public.hub_members, public.hub_records, public.hub_settings to service_role;

-- Members can see who else is a member. Nobody can change the list through
-- the app: add or remove people here in the SQL editor.
drop policy if exists "members read the member list" on public.hub_members;
create policy "members read the member list" on public.hub_members
  for select to authenticated
  using ((select public.is_hub_member()));

drop policy if exists "members manage records" on public.hub_records;
create policy "members manage records" on public.hub_records
  for all to authenticated
  using ((select public.is_hub_member()))
  with check ((select public.is_hub_member()));

drop policy if exists "members manage settings" on public.hub_settings;
create policy "members manage settings" on public.hub_settings
  for all to authenticated
  using ((select public.is_hub_member()))
  with check ((select public.is_hub_member()));

-- ---------------------------------------------------------------------------
-- Housekeeping
-- ---------------------------------------------------------------------------

create or replace function public.hub_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists hub_records_touch on public.hub_records;
create trigger hub_records_touch before update on public.hub_records
  for each row execute function public.hub_touch();

drop trigger if exists hub_settings_touch on public.hub_settings;
create trigger hub_settings_touch before update on public.hub_settings
  for each row execute function public.hub_touch();

-- Live sync: changes made on one device appear on the others.
do $$
begin
  alter publication supabase_realtime add table public.hub_records;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.hub_settings;
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Members: EDIT THESE, then run. Use the Google account each person signs in with.
-- ---------------------------------------------------------------------------

-- insert into public.hub_members (email, name) values
--   ('andy@example.com', 'Andy'),
--   ('cheryl@example.com', 'Cheryl'),
--   ('you@example.com', 'Jacob')
-- on conflict (email) do nothing;

-- To remove someone later:
-- delete from public.hub_members where email = 'someone@example.com';
