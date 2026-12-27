

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'team_leads'
  ) then
    alter publication supabase_realtime add table public.team_leads;
  end if;
end $$;

alter table public.team_leads
  replica identity using index team_leads_place_key_key;
