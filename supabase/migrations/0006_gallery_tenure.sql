-- My Yuvan, gallery tenures.
-- Run after 0005_gallery.sql: Dashboard → SQL Editor → paste → Run. Safe to run twice.
--
-- Adds the tenure (committee year, e.g. '2023-2024') each photo or video belongs to, so
-- the gallery can be browsed year by year. Items added before this have no tenure until
-- staff set one in /admin/gallery.

alter table public.gallery_items add column if not exists tenure text;

alter table public.gallery_items drop constraint if exists gallery_items_tenure_check;
alter table public.gallery_items add constraint gallery_items_tenure_check
  check (tenure is null or tenure ~ '^[0-9]{4}-[0-9]{4}$');

create index if not exists gallery_items_tenure_idx on public.gallery_items (tenure);
