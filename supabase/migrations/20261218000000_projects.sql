create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  category text not null default 'University',
  progress integer not null default 0 check (progress between 0 and 100),
  due_date text not null default '',
  status text not null default 'Active',
  bar_color text not null default '#5B4FE9',
  badge_bg text not null default '#EEF0FF',
  badge_text text not null default '#5B4FE9',
  members text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create or replace function public.projects_can_edit()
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

revoke all on function public.projects_can_edit() from public, anon;
grant execute on function public.projects_can_edit() to authenticated;

create or replace function public.set_project_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_project_updated_at();

drop policy if exists "Authenticated users can read projects" on public.projects;
create policy "Authenticated users can read projects"
on public.projects for select
to authenticated
using (auth.uid() is not null);

drop policy if exists "Editors can create projects" on public.projects;
create policy "Editors can create projects"
on public.projects for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and public.projects_can_edit()
);

drop policy if exists "Editors can update projects" on public.projects;
create policy "Editors can update projects"
on public.projects for update
to authenticated
using (public.projects_can_edit())
with check (public.projects_can_edit());

drop policy if exists "Admins can delete projects" on public.projects;
drop policy if exists "Editors can delete projects" on public.projects;
create policy "Editors can delete projects"
on public.projects for delete
to authenticated
using (public.projects_can_edit());

grant select, insert, update on public.projects to authenticated;
grant delete on public.projects to authenticated;
revoke all on public.projects from anon;

notify pgrst, 'reload schema';
