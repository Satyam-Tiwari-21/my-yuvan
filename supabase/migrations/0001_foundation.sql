-- My Yuvan, Phase 2 foundation.
-- Run once in Supabase: Dashboard → SQL Editor → paste → Run.
-- Mirrors the local stand-in database in src/server/db/local.ts.

create extension if not exists pgcrypto;

-- Every form submission on the website.
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'done', 'archived')),
  payload jsonb not null,
  sensitive boolean not null default false,
  consent_version text not null,
  search_text text generated always as (lower(reference || ' ' || payload::text)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists submissions_kind_idx on public.submissions (kind, created_at desc);

-- Internal notes and status-change history written by staff.
create table if not exists public.submission_notes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  author text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists submission_notes_submission_idx on public.submission_notes (submission_id, created_at);

-- Team accounts for the admin dashboard (members will use Supabase Auth phone login in a later slice).
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  roles text[] not null default '{}',
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

-- Lock everything down: RLS on, no public policies.
-- Only the server (service-role key) can read or write. The anon key sees nothing.
alter table public.submissions enable row level security;
alter table public.submission_notes enable row level security;
alter table public.staff enable row level security;

-- Permissions: only the website's server (service_role) may use these tables.
-- Works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on table public.submissions from anon, authenticated;
grant select, insert, update, delete on table public.submissions to service_role;
revoke all on table public.submission_notes from anon, authenticated;
grant select, insert, update, delete on table public.submission_notes to service_role;
revoke all on table public.staff from anon, authenticated;
grant select, insert, update, delete on table public.staff to service_role;
