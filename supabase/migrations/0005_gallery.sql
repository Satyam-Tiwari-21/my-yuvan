-- My Yuvan, event gallery.
-- Run after 0004_app_settings.sql: Dashboard → SQL Editor → paste → Run.
--
-- Staff add photos and videos in /admin/gallery. Photos are stored in the public
-- Storage bucket "gallery" (a full-size and a small grid version of each); videos
-- are YouTube or Instagram links. Everything here is shown on the public website.

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null,
  kind text not null check (kind in ('photo', 'video')),
  src text not null,
  thumb text,
  caption text not null default '',
  width integer,
  height integer,
  created_by text not null,
  created_at timestamptz not null default now()
);

create index if not exists gallery_items_created_idx on public.gallery_items (created_at desc);

alter table public.gallery_items enable row level security;

-- Permissions: only the website's server (service_role) may use this table.
-- Works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on table public.gallery_items from anon, authenticated;
grant select, insert, update, delete on table public.gallery_items to service_role;

-- Public bucket: anyone can view a photo by its URL (they are on the website anyway),
-- but only the server's service-role key can upload or delete. 5 MB per file, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 5242880, array['image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
