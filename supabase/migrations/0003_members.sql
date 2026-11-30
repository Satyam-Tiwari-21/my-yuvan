-- My Yuvan, member dashboard (application status, membership card, mobile login).
-- Run after 0001 and 0002: Dashboard → SQL Editor → paste → Run.

-- Lifecycle of each membership application (one row per membership submission).
create table if not exists public.memberships (
  submission_id uuid primary key references public.submissions (id) on delete cascade,
  stage text not null default 'applied' check (stage in ('applied', 'review', 'approved', 'declined')),
  member_number text unique,
  chapter text,
  valid_until date,
  fee_status text not null default 'pending' check (fee_status in ('pending', 'paid', 'waived')),
  review_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Short-lived one-time login codes for members (stored hashed; deleted after use).
create table if not exists public.member_otps (
  phone text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  created_at timestamptz not null default now()
);

-- Members find their own submissions by the mobile number they used.
create index if not exists submissions_phone_idx on public.submissions ((payload ->> 'phone'));

alter table public.memberships enable row level security;
alter table public.member_otps enable row level security;

-- Permissions: only the website's server (service_role) may use these tables.
-- Works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on table public.memberships from anon, authenticated;
grant select, insert, update, delete on table public.memberships to service_role;
revoke all on table public.member_otps from anon, authenticated;
grant select, insert, update, delete on table public.member_otps to service_role;
