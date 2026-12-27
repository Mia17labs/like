

create or replace function public.is_active()
returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.profiles where id = auth.uid() and active) $$;

drop policy if exists "team insert" on public.team_leads;
create policy "team insert" on public.team_leads for insert to authenticated
  with check ((auth.uid() = owner_id) or is_manager());

drop policy if exists "team read" on public.team_leads;
create policy "team read" on public.team_leads for select to authenticated
  using (is_active());

drop policy if exists "team read" on public.team_messages;
create policy "team read" on public.team_messages for select to authenticated
  using (is_active());

drop policy if exists "team read" on public.team_tasks;
create policy "team read" on public.team_tasks for select to authenticated
  using (is_active());

drop policy if exists "team read" on public.ai_keys;
create policy "team read" on public.ai_keys for select to authenticated
  using ((user_id is null) and is_active());

alter policy "admin all" on public.ai_keys to authenticated;
alter policy "owner all" on public.ai_keys to authenticated;
alter policy "admin all" on public.app_state to authenticated;
alter policy "owner all" on public.app_state to authenticated;
alter policy "admin all" on public.profiles to authenticated;
alter policy "self read" on public.profiles to authenticated;
alter policy "self update" on public.profiles to authenticated;

grant update on public.audit_log to authenticated;
grant update on public.team_messages to authenticated;
revoke truncate, trigger on all tables in schema public from anon, authenticated;

create or replace function public.audit_harden()
returns trigger language plpgsql security definer set search_path to 'public'
as $fn$
declare v_role text := ''; v_display text := '';
begin
  new.actor_id := auth.uid();
  select role, display into v_role, v_display from public.profiles where id = auth.uid();
  if found then new.role := v_role; new.display := v_display;
  else new.role := ''; new.display := ''; end if;
  new.created_at := now();
  return new;
end $fn$;
drop trigger if exists audit_harden_trg on public.audit_log;
create trigger audit_harden_trg before insert on public.audit_log
  for each row execute function public.audit_harden();

create or replace function public.msg_harden()
returns trigger language plpgsql security definer set search_path to 'public'
as $fn$
declare v_display text := ''; v_avatar text := '';
begin
  new.sender_id := auth.uid();
  select display, avatar into v_display, v_avatar from public.profiles where id = auth.uid();
  if found then new.display := v_display; new.avatar := v_avatar;
  else new.display := ''; new.avatar := ''; end if;
  return new;
end $fn$;
drop trigger if exists msg_harden_trg on public.team_messages;
create trigger msg_harden_trg before insert on public.team_messages
  for each row execute function public.msg_harden();

drop policy if exists "team read" on storage.objects;
create policy "team read" on storage.objects for select to authenticated
  using ((bucket_id = 'team-files') and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));
