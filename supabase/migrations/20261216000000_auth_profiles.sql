do $$
begin
  create type public.workspace_role as enum (
    'Admin',
    'Project Manager',
    'Member',
    'Client/Viewer'
  );
exception
  when duplicate_object then null;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  email_confirmed_at timestamptz,
  full_name text not null default '',
  role public.workspace_role not null default 'Member',
  workspace_name text not null default 'Prodexa Workspace',
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists email_confirmed_at timestamptz;

alter table public.profiles enable row level security;

create or replace function public.is_workspace_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'Admin'
  );
$$;

revoke all on function public.is_workspace_admin() from public, anon;
grant execute on function public.is_workspace_admin() to authenticated;

create or replace function public.prevent_profile_privilege_changes()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.role is distinct from old.role
    and (select auth.uid()) is not null
    and not public.is_workspace_admin() then
    raise exception 'Only a workspace admin can change a user role';
  end if;

  if new.email is distinct from old.email
    and (select auth.uid()) is not null then
    raise exception 'Email addresses must be changed through Supabase Auth';
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists protect_profile_privileges on public.profiles;
create trigger protect_profile_privileges
before update on public.profiles
for each row execute function public.prevent_profile_privilege_changes();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, email_confirmed_at, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    new.email_confirmed_at,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        email_confirmed_at = excluded.email_confirmed_at;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.sync_auth_user_email()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.email is distinct from old.email
    or new.email_confirmed_at is distinct from old.email_confirmed_at then
    update public.profiles
    set email = coalesce(new.email, ''),
        email_confirmed_at = new.email_confirmed_at
    where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
after update of email, email_confirmed_at on auth.users
for each row execute function public.sync_auth_user_email();

insert into public.profiles (id, email, email_confirmed_at, full_name)
select
  auth_user.id,
  coalesce(auth_user.email, ''),
  auth_user.email_confirmed_at,
  coalesce(auth_user.raw_user_meta_data ->> 'full_name', '')
from auth.users as auth_user
on conflict (id) do update
  set email = excluded.email,
      email_confirmed_at = excluded.email_confirmed_at;

drop policy if exists "Users can read own profile and admins can read all" on public.profiles;
create policy "Users can read own profile and admins can read all"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()) or (select public.is_workspace_admin()));

drop policy if exists "Users can update own profile and admins can update all" on public.profiles;
create policy "Users can update own profile and admins can update all"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()) or (select public.is_workspace_admin()))
with check (id = (select auth.uid()) or (select public.is_workspace_admin()));

grant select, update on public.profiles to authenticated;
revoke all on public.profiles from anon;
revoke insert, delete on public.profiles from anon, authenticated;

notify pgrst, 'reload schema';
