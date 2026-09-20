-- Run after site-settings.sql, safety.sql, storage.sql, and the other GospelArrow migrations.
-- Enforces the admin settings at the database boundary as well as in the UI.

create or replace function public.comments_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select comments_enabled from public.site_settings where id = 1), true);
$$;

create or replace function public.reactions_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select reactions_enabled from public.site_settings where id = 1), true);
$$;

create or replace function public.image_uploads_are_enabled()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select image_uploads_enabled from public.site_settings where id = 1), true);
$$;

create or replace function public.apply_post_approval_setting()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce((select require_post_approval from public.site_settings where id = 1), true) then
    new.status := 'pending';
  else
    new.status := 'approved';
  end if;
  return new;
end;
$$;

drop trigger if exists apply_post_approval_setting_trigger on public.posts;
create trigger apply_post_approval_setting_trigger
before insert on public.posts
for each row execute function public.apply_post_approval_setting();

drop policy if exists "Signed-in users can comment" on public.comments;
create policy "Signed-in users can comment" on public.comments
for insert to authenticated
with check (auth.uid() = author_id and public.is_active_member() and public.comments_are_enabled());

drop policy if exists "Signed-in users can react" on public.reactions;
create policy "Signed-in users can react" on public.reactions
for insert to authenticated
with check (auth.uid() = user_id and public.is_active_member() and public.reactions_are_enabled());

drop policy if exists "Users can upload their post images" on storage.objects;
create policy "Users can upload their post images" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'post-images'
  and auth.uid()::text = (storage.foldername(name))[1]
  and public.image_uploads_are_enabled()
);

-- Supabase Storage still needs bucket-level MIME and size limits configured in the dashboard.
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']::text[]
where id = 'post-images';
