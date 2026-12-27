

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null,
  display text not null default '',
  role text not null default '',
  cat text not null default 'admin',
  msg text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

alter table public.audit_log enable row level security;

drop policy if exists "own insert" on public.audit_log;
create policy "own insert" on public.audit_log
  for insert to authenticated with check (auth.uid() = actor_id);

drop policy if exists "admin all" on public.audit_log;
create policy "admin all" on public.audit_log
  for all to authenticated using (is_admin()) with check (is_admin());

grant select, insert, delete on public.audit_log to authenticated;
