

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-files', 'team-files', false, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table public.team_messages
  add column if not exists file_path text not null default '',
  add column if not exists file_name text not null default '',
  add column if not exists file_mime text not null default '',
  add column if not exists file_size bigint not null default 0;

drop policy if exists "team read" on storage.objects;
create policy "team read" on storage.objects
  for select to authenticated using (bucket_id = 'team-files');

drop policy if exists "own write" on storage.objects;
create policy "own write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'team-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own delete" on storage.objects;
create policy "own delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'team-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "admin delete" on storage.objects;
create policy "admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'team-files' and is_admin());
