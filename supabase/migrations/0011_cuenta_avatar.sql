

alter table public.profiles add column if not exists avatar text not null default '';
alter table public.team_messages add column if not exists avatar text not null default '';
