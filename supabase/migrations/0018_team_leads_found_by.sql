

alter table public.team_leads add column if not exists found_by uuid;

create index if not exists team_leads_found_by_idx on public.team_leads (found_by);
