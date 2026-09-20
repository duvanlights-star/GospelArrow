-- Run after schema.sql and access.sql.
-- Creates a public bucket for optional member profile pictures.

insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Profile images are publicly readable" on storage.objects;
create policy "Profile images are publicly readable"
on storage.objects for select
using (bucket_id = 'profile-images');

drop policy if exists "Members can upload their profile image" on storage.objects;
create policy "Members can upload their profile image"
on storage.objects for insert to authenticated
with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Members can update their profile image" on storage.objects;
create policy "Members can update their profile image"
on storage.objects for update to authenticated
using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "Members can delete their profile image" on storage.objects;
create policy "Members can delete their profile image"
on storage.objects for delete to authenticated
using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = (select auth.uid()::text));
