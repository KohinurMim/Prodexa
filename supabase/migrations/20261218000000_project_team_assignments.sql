create table if not exists public.project_members (
  project_id text not null
    check (char_length(btrim(project_id)) between 1 and 255),
  user_id uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index if not exists project_members_user_id_idx
  on public.project_members (user_id);

alter table public.project_members enable row level security;

create or replace function public.can_manage_project_members()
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
      and role in ('Admin', 'Project Manager', 'Member')
  );
$$;

revoke all on function public.can_manage_project_members() from public, anon;
grant execute on function public.can_manage_project_members() to authenticated;

drop policy if exists "Authenticated users can view project members"
  on public.project_members;
create policy "Authenticated users can view project members"
on public.project_members
for select
to authenticated
using ((select auth.uid()) is not null);

drop policy if exists "Workspace members can assign project members"
  on public.project_members;
create policy "Workspace members can assign project members"
on public.project_members
for insert
to authenticated
with check (
  (select public.can_manage_project_members())
  and assigned_by is not distinct from (select auth.uid())
);

drop policy if exists "Workspace members can remove project members"
  on public.project_members;
create policy "Workspace members can remove project members"
on public.project_members
for delete
to authenticated
using ((select public.can_manage_project_members()));

grant select, insert, delete on public.project_members to authenticated;
revoke all on public.project_members from anon;

create or replace function public.get_project_members(p_project_id text)
returns table (
  user_id uuid,
  email text,
  full_name text,
  role public.workspace_role,
  assigned_by uuid,
  assigned_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    member_profile.id,
    member_profile.email,
    member_profile.full_name,
    member_profile.role,
    assignment.assigned_by,
    assignment.assigned_at
  from public.project_members as assignment
  join public.profiles as member_profile
    on member_profile.id = assignment.user_id
  where assignment.project_id = p_project_id
    and (select auth.uid()) is not null
  order by coalesce(nullif(btrim(member_profile.full_name), ''), member_profile.email);
$$;

revoke all on function public.get_project_members(text) from public, anon;
grant execute on function public.get_project_members(text) to authenticated;

create or replace function public.get_assignable_project_members(p_project_id text)
returns table (
  id uuid,
  email text,
  full_name text,
  role public.workspace_role
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if (select auth.uid()) is null
    or not (select public.can_manage_project_members()) then
    raise exception 'You are not allowed to manage project members'
      using errcode = '42501';
  end if;

  if p_project_id is null
    or char_length(btrim(p_project_id)) not between 1 and 255 then
    raise exception 'Project ID must contain between 1 and 255 characters'
      using errcode = '22023';
  end if;

  return query
  select member_profile.id, member_profile.email, member_profile.full_name, member_profile.role
  from public.profiles as member_profile
  where not exists (
    select 1
    from public.project_members as assignment
    where assignment.project_id = p_project_id
      and assignment.user_id = member_profile.id
  )
  order by coalesce(nullif(btrim(member_profile.full_name), ''), member_profile.email);
end;
$$;

revoke all on function public.get_assignable_project_members(text) from public, anon;
grant execute on function public.get_assignable_project_members(text) to authenticated;

notify pgrst, 'reload schema';
