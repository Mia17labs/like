

create or replace function public.app_state_patch(p_patch jsonb)
returns void
language plpgsql
security invoker
set search_path to public
as $fn$
begin
  if auth.uid() is null then
    raise exception 'sin sesion';
  end if;
  if p_patch is null then
    p_patch := '{}'::jsonb;
  end if;
  insert into public.app_state (user_id, data, updated_at)
  values (auth.uid(), p_patch, now())
  on conflict (user_id) do update
    set data = public.app_state.data || p_patch,
        updated_at = now();
end $fn$;

grant execute on function public.app_state_patch(jsonb) to authenticated;
grant execute on function public.app_state_patch(jsonb) to service_role;

alter role authenticated set statement_timeout = '30s';
alter role authenticated set lock_timeout = '30s';
