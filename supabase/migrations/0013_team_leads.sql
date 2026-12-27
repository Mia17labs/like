

create table if not exists public.team_leads (
  id uuid primary key default gen_random_uuid(),
  place_key text not null unique,
  owner_id uuid,
  stage text not null default 'nuevo',
  updated_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb
);
create index if not exists team_leads_owner_idx on public.team_leads (owner_id);
create index if not exists team_leads_stage_idx on public.team_leads (stage);
create index if not exists team_leads_updated_idx on public.team_leads (updated_at desc);
alter table public.team_leads enable row level security;
grant select, insert, update, delete on public.team_leads to authenticated;

drop policy if exists "team read" on public.team_leads;
create policy "team read" on public.team_leads
  for select to authenticated using (true);

drop policy if exists "team insert" on public.team_leads;
create policy "team insert" on public.team_leads
  for insert to authenticated with check (true);

drop policy if exists "owner or manager update" on public.team_leads;
create policy "owner or manager update" on public.team_leads
  for update to authenticated using (public.is_manager() or auth.uid() = owner_id)
  with check (public.is_manager() or auth.uid() = owner_id);

drop policy if exists "manager delete" on public.team_leads;
create policy "manager delete" on public.team_leads
  for delete to authenticated using (public.is_manager());
