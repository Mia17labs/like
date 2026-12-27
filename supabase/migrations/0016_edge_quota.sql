

create table if not exists public.edge_quota (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('chat','or-models','prov-fetch')),
  window_start timestamptz not null default now(),
  n int not null default 1,
  primary key (user_id, action)
);
alter table public.edge_quota enable row level security;

revoke all on public.edge_quota from anon, authenticated;

create or replace function public.edge_quota_hit(p_action text, p_limit int, p_window_s int)
returns boolean language plpgsql security definer set search_path to 'public' as $fn$
declare
  v_uid uuid;
  v_now timestamptz := now();
  v_row record;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'sin sesión'; end if;
  if p_action is null or p_action not in ('chat','or-models','prov-fetch') then raise exception 'accion'; end if;
  if p_limit is null or p_limit < 1 or p_limit > 1000 then raise exception 'limite'; end if;
  if p_window_s is null or p_window_s < 60 or p_window_s > 86400 then raise exception 'ventana'; end if;
  select * into v_row from public.edge_quota where user_id = v_uid and action = p_action;
  if not found then
    insert into public.edge_quota(user_id, action, window_start, n) values (v_uid, p_action, v_now, 1);
    return true;
  end if;
  if v_row.window_start < v_now - make_interval(secs => p_window_s) then
    update public.edge_quota set window_start = v_now, n = 1 where user_id = v_uid and action = p_action;
    return true;
  end if;
  if v_row.n >= p_limit then return false; end if;
  update public.edge_quota set n = n + 1 where user_id = v_uid and action = p_action;
  return true;
end $fn$;
revoke all on function public.edge_quota_hit(text, int, int) from public;
grant execute on function public.edge_quota_hit(text, int, int) to authenticated;
