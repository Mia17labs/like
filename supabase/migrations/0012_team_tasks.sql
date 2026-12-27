

create table if not exists public.team_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  to_user_id uuid not null,
  from_user_id uuid not null,
  from_name text not null default '',
  biz_id text not null default '',
  due text not null default '',
  notes text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists team_tasks_to_idx on public.team_tasks (to_user_id, status);
alter table public.team_tasks enable row level security;
grant select, insert, update, delete on public.team_tasks to authenticated;

create or replace function public.is_manager()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'jefe') and active
  );
$$;

drop policy if exists "team read" on public.team_tasks;
create policy "team read" on public.team_tasks
  for select to authenticated using (true);
drop policy if exists "manager insert" on public.team_tasks;
create policy "manager insert" on public.team_tasks
  for insert to authenticated with check (public.is_manager());
drop policy if exists "assignee or manager update" on public.team_tasks;
create policy "assignee or manager update" on public.team_tasks
  for update to authenticated using (public.is_manager() or auth.uid() = to_user_id)
  with check (public.is_manager() or auth.uid() = to_user_id);
drop policy if exists "manager delete" on public.team_tasks;
create policy "manager delete" on public.team_tasks
  for delete to authenticated using (public.is_manager());
