
create table if not exists public.team_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null,
  display text not null default '',
  body text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists team_messages_created_idx on public.team_messages (created_at desc);
alter table public.team_messages enable row level security;
grant select, insert, delete on public.team_messages to authenticated;
drop policy if exists "team read" on public.team_messages;
create policy "team read" on public.team_messages
  for select to authenticated using (true);
drop policy if exists "own insert" on public.team_messages;
create policy "own insert" on public.team_messages
  for insert to authenticated with check (auth.uid() = sender_id);
drop policy if exists "admin all" on public.team_messages;
create policy "admin all" on public.team_messages
  for all to authenticated using (is_admin()) with check (is_admin());
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'team_messages'
  ) then
    alter publication supabase_realtime add table public.team_messages;
  end if;
end $$;
