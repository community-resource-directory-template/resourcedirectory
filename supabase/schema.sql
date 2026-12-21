-- Community Resource Directory — database setup
-- Paste this entire file into the Supabase SQL editor and run it once.
-- It creates the tables, grants, Row Level Security policies, and admin
-- functions the app expects. Then run supabase/seed.sql for example data.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Quoted mixed-case name: the app queries .from('Resources').
create table if not exists public."Resources" (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  category text,
  address text,
  phone text,
  description text,
  hours text,
  "Website_URL" text,
  latitude double precision,
  longitude double precision,
  file_urls text,
  zip_code text,
  last_verified date,
  coords_verified boolean not null default false,
  badge text,
  tags text,
  urgent boolean not null default false,
  yh text
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- Access requests live in this table: a new signup inserts a row with
-- approved = false. Admins approve or deny through the RPC functions below.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  email text,
  organization_id uuid references public.organizations (id) on delete set null,
  approved boolean not null default false,
  role text,
  created_at timestamptz not null default now(),
  constraint user_profiles_role_check
    check (role is null or role in ('member', 'eboard', 'admin'))
);

create table if not exists public.user_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resource_id text not null,
  resource_name text not null,
  resource_phone text,
  resource_address text,
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create table if not exists public.resource_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  resource_name text not null,
  issue_type text not null,
  details text not null,
  reporter_email text
);

create table if not exists public.resource_suggestions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  resource_name text not null,
  category text,
  address text,
  phone text,
  website text,
  description text,
  reporter_email text
);

create index if not exists user_profiles_pending_idx
  on public.user_profiles (created_at)
  where approved = false;

create index if not exists user_favorites_user_id_idx
  on public.user_favorites (user_id);

create index if not exists user_profiles_organization_id_idx
  on public.user_profiles (organization_id);

-- ---------------------------------------------------------------------------
-- Helper: approved admin check (SECURITY DEFINER avoids RLS recursion)
-- ---------------------------------------------------------------------------

create or replace function public.is_approved_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_profiles
    where id = (select auth.uid())
      and role = 'admin'
      and approved = true
  );
$$;

revoke all on function public.is_approved_admin() from public;
grant execute on function public.is_approved_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Access-request RPCs used by the admin UI
-- ---------------------------------------------------------------------------

create or replace function public.list_pending_access_requests()
returns table (
  id uuid,
  name text,
  email text,
  created_at timestamptz,
  role text,
  organization_id uuid,
  organization_name text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_approved_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  return query
  select
    p.id,
    p.name,
    p.email,
    p.created_at,
    p.role,
    p.organization_id,
    o.name as organization_name
  from public.user_profiles p
  left join public.organizations o on o.id = p.organization_id
  where p.approved = false
  order by p.created_at asc;
end;
$$;

create or replace function public.pending_access_request_count()
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  pending_count integer;
begin
  if not public.is_approved_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select count(*)::integer
    into pending_count
  from public.user_profiles
  where approved = false;

  return pending_count;
end;
$$;

create or replace function public.approve_access_request(target_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_approved_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if new_role is null or new_role not in ('member', 'eboard') then
    raise exception 'invalid role' using errcode = '22023';
  end if;

  update public.user_profiles
  set
    approved = true,
    role = new_role
  where id = target_id
    and approved = false;

  if not found then
    raise exception 'access request not found' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.deny_access_request(target_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_approved_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  delete from public.user_profiles
  where id = target_id
    and approved = false;

  if not found then
    raise exception 'access request not found' using errcode = 'P0002';
  end if;

  delete from auth.users
  where id = target_id;
end;
$$;

create or replace function public.approve_all_access_requests()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_approved_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  update public.user_profiles
  set
    approved = true,
    role = case
      when role in ('member', 'eboard') then role
      else 'member'
    end
  where approved = false;
end;
$$;

revoke all on function public.list_pending_access_requests() from public;
revoke all on function public.pending_access_request_count() from public;
revoke all on function public.approve_access_request(uuid, text) from public;
revoke all on function public.deny_access_request(uuid) from public;
revoke all on function public.approve_all_access_requests() from public;

grant execute on function public.list_pending_access_requests() to authenticated;
grant execute on function public.pending_access_request_count() to authenticated;
grant execute on function public.approve_access_request(uuid, text) to authenticated;
grant execute on function public.deny_access_request(uuid) to authenticated;
grant execute on function public.approve_all_access_requests() to authenticated;

-- ---------------------------------------------------------------------------
-- Grants (required for the Data API on current Supabase projects)
-- ---------------------------------------------------------------------------

revoke all on table public."Resources" from anon, authenticated;
revoke all on table public.organizations from anon, authenticated;
revoke all on table public.user_profiles from anon, authenticated;
revoke all on table public.user_favorites from anon, authenticated;
revoke all on table public.resource_reports from anon, authenticated;
revoke all on table public.resource_suggestions from anon, authenticated;

grant select on table public."Resources" to anon, authenticated;
grant select on table public.organizations to anon, authenticated;

grant select, insert on table public.user_profiles to authenticated;
grant select, insert, delete on table public.user_favorites to authenticated;

grant insert on table public.resource_reports to anon, authenticated;
grant insert on table public.resource_suggestions to anon, authenticated;

grant all on table public."Resources" to service_role;
grant all on table public.organizations to service_role;
grant all on table public.user_profiles to service_role;
grant all on table public.user_favorites to service_role;
grant all on table public.resource_reports to service_role;
grant all on table public.resource_suggestions to service_role;

grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public."Resources" enable row level security;
alter table public.organizations enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_favorites enable row level security;
alter table public.resource_reports enable row level security;
alter table public.resource_suggestions enable row level security;

drop policy if exists "Public can read resources" on public."Resources";
create policy "Public can read resources"
  on public."Resources"
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read organizations" on public.organizations;
create policy "Public can read organizations"
  on public.organizations
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Users can read own profile" on public.user_profiles;
create policy "Users can read own profile"
  on public.user_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own pending profile" on public.user_profiles;
create policy "Users can insert own pending profile"
  on public.user_profiles
  for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and approved = false
    and (role is null or role in ('member', 'eboard'))
  );

drop policy if exists "Users can read own favorites" on public.user_favorites;
create policy "Users can read own favorites"
  on public.user_favorites
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own favorites" on public.user_favorites;
create policy "Users can insert own favorites"
  on public.user_favorites
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own favorites" on public.user_favorites;
create policy "Users can delete own favorites"
  on public.user_favorites
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Public can insert resource reports" on public.resource_reports;
create policy "Public can insert resource reports"
  on public.resource_reports
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can insert resource suggestions" on public.resource_suggestions;
create policy "Public can insert resource suggestions"
  on public.resource_suggestions
  for insert
  to anon, authenticated
  with check (true);
