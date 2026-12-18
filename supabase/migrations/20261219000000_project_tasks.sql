create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  priority text not null default 'Medium'
    check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'todo'
    check (status in ('todo', 'inProgress', 'review')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_tasks_project_created_idx
  on public.project_tasks (project_id, created_at);

alter table public.project_tasks enable row level security;

drop trigger if exists set_project_tasks_updated_at on public.project_tasks;
create trigger set_project_tasks_updated_at
before update on public.project_tasks
for each row execute function public.set_project_updated_at();

drop policy if exists "Authenticated users can read project tasks" on public.project_tasks;
create policy "Authenticated users can read project tasks"
on public.project_tasks for select
to authenticated
using (
  exists (
    select 1
    from public.projects
    where id = project_id
  )
);

drop policy if exists "Editors can create project tasks" on public.project_tasks;
create policy "Editors can create project tasks"
on public.project_tasks for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and public.projects_can_edit()
  and exists (
    select 1
    from public.projects
    where id = project_id
  )
);

drop policy if exists "Editors can update project tasks" on public.project_tasks;
create policy "Editors can update project tasks"
on public.project_tasks for update
to authenticated
using (public.projects_can_edit())
with check (public.projects_can_edit());

drop policy if exists "Editors can delete project tasks" on public.project_tasks;
create policy "Editors can delete project tasks"
on public.project_tasks for delete
to authenticated
using (public.projects_can_edit());

grant select, insert, update, delete on public.project_tasks to authenticated;
revoke all on public.project_tasks from anon;

notify pgrst, 'reload schema';
