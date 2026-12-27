

create table if not exists public.backup_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('export','import')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.backup_grants enable row level security;

create index if not exists backup_grants_exp_idx on public.backup_grants (expires_at) where used_at is null;

create or replace function public.request_backup_grant(p_purpose text, p_token_hash text)
returns timestamptz
language plpgsql security definer set search_path to 'public' as $fn$
declare
  v_uid uuid;
  v_last timestamptz;
  v_exp timestamptz;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'sin sesión'; end if;
  if p_purpose is null or p_purpose not in ('export','import') then raise exception 'proposito'; end if;
  if p_token_hash is null or length(p_token_hash) < 32 then raise exception 'token'; end if;
  if not is_admin() then raise exception 'solo admin'; end if;
  select last_sign_in_at into v_last from auth.users where id = v_uid;
  if v_last is null or (now() - v_last) > interval '15 minutes' then
    raise exception 'reauth_required';
  end if;
  v_exp := now() + interval '5 minutes';
  insert into public.backup_grants(user_id, purpose, token_hash, expires_at)
  values (v_uid, p_purpose, p_token_hash, v_exp);
  insert into public.audit_log(actor_id, display, role, cat, msg)
  values (v_uid, '', 'admin', 'backup', 'grant ' || p_purpose || ' emitido');
  return v_exp;
end $fn$;

create or replace function public.consume_backup_grant(p_token_hash text, p_purpose text)
returns boolean
language plpgsql security definer set search_path to 'public' as $fn$
declare
  v_uid uuid;
  v_hit boolean := false;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'sin sesión'; end if;
  update public.backup_grants set used_at = now()
  where token_hash = p_token_hash and purpose = p_purpose and user_id = v_uid
    and used_at is null and expires_at > now();
  if found then
    v_hit := true;
    insert into public.audit_log(actor_id, display, role, cat, msg)
    values (v_uid, '', 'admin', 'backup', 'grant ' || p_purpose || ' consumido');
  end if;
  return v_hit;
end $fn$;
