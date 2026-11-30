-- My Yuvan, permanent-deletion log.
-- Run after 0001_foundation.sql: Dashboard → SQL Editor → paste → Run.
--
-- When an admin permanently deletes a submission, the submission and its notes are
-- removed. This table keeps only the fact that it happened (reference, form type,
-- who, when, why) and no personal data, so the team can show deletions were made.

create table if not exists public.deletion_log (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  kind text not null,
  deleted_by text not null,
  reason text not null,
  deleted_at timestamptz not null default now()
);

alter table public.deletion_log enable row level security;

-- Permissions: only the website's server (service_role) may use these tables.
-- Works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on table public.deletion_log from anon, authenticated;
grant select, insert, update, delete on table public.deletion_log to service_role;
