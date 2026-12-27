

create table if not exists public.app_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.app_state to authenticated;

drop policy if exists "owner all" on public.app_state;
create policy "owner all" on public.app_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin all" on public.app_state;
create policy "admin all" on public.app_state
  for all using (public.is_admin()) with check (public.is_admin());
