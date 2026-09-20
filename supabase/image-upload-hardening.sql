-- Run after storage.sql, profile-images.sql, site-settings-enforcement.sql,
-- and account-status-enforcement.sql.
-- Browser validation remains helpful, but these bucket settings and policies
-- are the real protection for direct Storage API requests.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-images',
  'post-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']::text[];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-images',
  'profile-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']::text[];

drop policy if exists "Users can upload their post images" on storage.objects;
create policy "Users can upload their post images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'post-images'
  and auth.uid()::text = (storage.foldername(name))[1]
  and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  and public.is_active_member()
  and public.image_uploads_are_enabled()
);

drop policy if exists "Members can upload their profile image" on storage.objects;
create policy "Members can upload their profile image"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  and public.is_active_member()
);

drop policy if exists "Members can update their profile image" on storage.objects;
create policy "Members can update their profile image"
on storage.objects for update to authenticated
using (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and public.is_active_member()
)
with check (
  bucket_id = 'profile-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  and public.is_active_member()
);

