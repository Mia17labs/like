

create or replace function public.set_ai_key(p_provider text, p_secret text)
returns void
language plpgsql
security definer
set search_path = public, vault
as $$
declare
  v_uid uuid;
  v_name text;
  v_id uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'sin sesión';
  end if;
  if p_provider is null or p_provider = '' then
    raise exception 'proveedor vacío';
  end if;
  if p_secret is null or length(p_secret) < 8 then
    raise exception 'clave demasiado corta';
  end if;
  v_name := 'mialike_' || v_uid::text || '_' || p_provider;
  select id into v_id from vault.secrets where name = v_name;
  if v_id is null then
    v_id := vault.create_secret(p_secret, v_name, 'mialike ai key');
  else
    perform vault.update_secret(v_id, p_secret);
  end if;
  insert into public.ai_keys (user_id, provider, secret_name, updated_at)
  values (v_uid, p_provider, v_name, now())
  on conflict (user_id, provider)
  do update set secret_name = excluded.secret_name, updated_at = now();
end;
$$;

create or replace function public.del_ai_key(p_provider text)
returns void
language plpgsql
security definer
set search_path = public, vault
as $$
declare
  v_uid uuid;
  v_rec record;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'sin sesión';
  end if;
  for v_rec in
    select secret_name from public.ai_keys
    where user_id = v_uid and provider = p_provider
  loop
    delete from vault.secrets where name = v_rec.secret_name;
  end loop;
  delete from public.ai_keys where user_id = v_uid and provider = p_provider;
end;
$$;

create or replace function public.read_ai_key(p_uid uuid, p_provider text)
returns text
language plpgsql
security definer
set search_path = public, vault
as $$
declare
  v_name text;
  v_val text;
begin
  select secret_name into v_name from public.ai_keys
  where user_id = p_uid and provider = p_provider;
  if v_name is null then
    return null;
  end if;
  select decrypted_secret into v_val from vault.decrypted_secrets
  where name = v_name;
  return v_val;
end;
$$;

revoke all on function public.set_ai_key(text, text) from public;
revoke all on function public.del_ai_key(text) from public;
revoke all on function public.read_ai_key(uuid, text) from public;
grant execute on function public.set_ai_key(text, text) to authenticated;
grant execute on function public.del_ai_key(text) to authenticated;
