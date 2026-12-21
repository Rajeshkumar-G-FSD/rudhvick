-- Run this in Supabase SQL Editor. Replace ADMIN_EMAIL with the email used for your admin login.
create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content" on public.site_content for select using (true);
drop policy if exists "Only admin can update site content" on public.site_content;
create policy "Only admin can update site content" on public.site_content for all to authenticated
using ((auth.jwt() ->> 'email') = 'ADMIN_EMAIL')
with check ((auth.jwt() ->> 'email') = 'ADMIN_EMAIL');

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('site-media','site-media',true,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true;
drop policy if exists "Public can view site media" on storage.objects;
create policy "Public can view site media" on storage.objects for select using (bucket_id = 'site-media');
drop policy if exists "Admin can upload site media" on storage.objects;
create policy "Admin can upload site media" on storage.objects for insert to authenticated
with check (bucket_id = 'site-media' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL');
drop policy if exists "Admin can update site media" on storage.objects;
create policy "Admin can update site media" on storage.objects for update to authenticated
using (bucket_id = 'site-media' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL')
with check (bucket_id = 'site-media' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL');
drop policy if exists "Admin can delete site media" on storage.objects;
create policy "Admin can delete site media" on storage.objects for delete to authenticated
using (bucket_id = 'site-media' and (auth.jwt() ->> 'email') = 'ADMIN_EMAIL');
