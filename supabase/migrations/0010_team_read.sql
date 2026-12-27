

drop policy if exists "team read" on public.ai_keys;
create policy "team read" on public.ai_keys
  for select to authenticated using (user_id is null);
