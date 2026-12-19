create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  project_id text not null
    check (char_length(btrim(project_id)) between 1 and 255),
  task_id text not null
    check (char_length(btrim(task_id)) between 1 and 255),
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  content text not null
    check (char_length(btrim(content)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists task_comments_project_task_created_idx
  on public.task_comments (project_id, task_id, created_at);

alter table public.task_comments enable row level security;

drop policy if exists "Project members can view task comments"
  on public.task_comments;
create policy "Project members can view task comments"
on public.task_comments
for select
to authenticated
using (
  exists (
    select 1
    from public.project_members as membership
    where membership.project_id = task_comments.project_id
      and membership.user_id = (select auth.uid())
  )
);

drop policy if exists "Project members can add own task comments"
  on public.task_comments;
create policy "Project members can add own task comments"
on public.task_comments
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.project_members as membership
    where membership.project_id = task_comments.project_id
      and membership.user_id = (select auth.uid())
  )
);

drop policy if exists "Authors can delete own task comments"
  on public.task_comments;
create policy "Authors can delete own task comments"
on public.task_comments
for delete
to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.project_members as membership
    where membership.project_id = task_comments.project_id
      and membership.user_id = (select auth.uid())
  )
);

grant select, insert, delete on public.task_comments to authenticated;
revoke all on public.task_comments from anon;

notify pgrst, 'reload schema';
