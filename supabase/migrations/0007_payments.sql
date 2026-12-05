-- My Yuvan, online payments (Razorpay).
-- Run after 0006_gallery_tenure.sql: Dashboard → SQL Editor → paste → Run. Safe to run twice.
--
-- One row per Razorpay order the website creates. A row becomes "paid" only after the
-- server has checked Razorpay's signature (in the browser hand-off or the webhook), and
-- that is when the membership's fee_status is set to 'paid'. No card or bank details
-- are ever stored here: Razorpay keeps those.

create table if not exists public.payments (
  order_id text primary key,
  submission_id uuid not null references public.submissions (id) on delete cascade,
  purpose text not null check (purpose in ('membership')),
  amount integer not null check (amount > 0), -- in paise (₹1 = 100)
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'paid')),
  payment_id text unique,
  method text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists payments_submission_idx on public.payments (submission_id, created_at desc);

alter table public.payments enable row level security;

-- Permissions: only the website's server (service_role) may use this table.
revoke all on table public.payments from anon, authenticated;
grant select, insert, update, delete on table public.payments to service_role;
