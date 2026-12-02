-- My Yuvan, server-side settings.
-- Run after 0003_members.sql: Dashboard → SQL Editor → paste → Run.
--
-- A small key/value table the website's server uses for values it must update by
-- itself. Today that is only the Instagram access token, which the site renews
-- weekly so the homepage feed keeps working (Instagram tokens expire after 60 days).

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

-- Permissions: only the website's server (service_role) may use this table.
-- Works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on table public.app_settings from anon, authenticated;
grant select, insert, update, delete on table public.app_settings to service_role;
