alter table public.salon_settings
  add column if not exists admin_avatar_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'admin-avatars',
  'admin-avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read admin avatars" on storage.objects;
create policy "Public read admin avatars"
  on storage.objects for select
  using (bucket_id = 'admin-avatars');

drop policy if exists "Admin upload admin avatars" on storage.objects;
create policy "Admin upload admin avatars"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'admin-avatars');

drop policy if exists "Admin delete admin avatars" on storage.objects;
create policy "Admin delete admin avatars"
  on storage.objects for delete to authenticated
  using (bucket_id = 'admin-avatars');
