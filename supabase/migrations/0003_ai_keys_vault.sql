

create extension if not exists "supabase_vault" with schema vault;

create table if not exists public.ai_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  provider text not null,
  secret_name text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

alter table public.ai_keys enable row level security;

grant select, insert, update, delete on public.ai_keys to authenticated;

drop policy if exists "owner all" on public.ai_keys;
create policy "owner all" on public.ai_keys
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "admin all" on public.ai_keys;
create policy "admin all" on public.ai_keys
  for all using (public.is_admin()) with check (public.is_admin());
