# Connecting Supabase (Phase 2 foundation)

Until Supabase is connected, the site saves every form to a **local stand-in database** on your computer (`.data/my-yuvan.db`). That's fine for development and demos, but it **will not work on Vercel**: the live site needs Supabase.

Connecting takes about 15 minutes. Do these steps yourself in your own accounts; never paste keys into chats or emails.

## 1. Create the project

1. Sign up or sign in at **supabase.com** (the free plan is enough to start).
2. **New project**: name it `my-yuvan`, set a strong database password and keep it in a password manager.
3. **Region:** choose **Mumbai (ap-south-1)** so data stays close to your members.

## 2. Create the tables

1. In the project, open **SQL Editor → New query**.
2. Paste the whole of [`supabase/migrations/0001_foundation.sql`](../supabase/migrations/0001_foundation.sql) and click **Run**.
3. Do the same, in order, with [`0002_deletion_log.sql`](../supabase/migrations/0002_deletion_log.sql), [`0003_members.sql`](../supabase/migrations/0003_members.sql), [`0005_gallery.sql`](../supabase/migrations/0005_gallery.sql), [`0006_gallery_tenure.sql`](../supabase/migrations/0006_gallery_tenure.sql) and [`0007_payments.sql`](../supabase/migrations/0007_payments.sql).
4. Check **Table Editor**: you should see `submissions`, `submission_notes`, `staff`, `deletion_log`, `memberships`, `member_otps`, `gallery_items` and `payments`, each marked as RLS-enabled.

Row Level Security is on with no public policies, so the public (anon) key cannot read anything. Only the website's server can.

## 3. Add the keys

From **Project Settings → API**, copy:

| Supabase field | Put it in |
|---|---|
| Project URL | `SUPABASE_URL` |
| `service_role` secret key | `SUPABASE_SERVICE_ROLE_KEY` (**secret**: server only, never `NEXT_PUBLIC_`) |

- **Locally:** add both to `.env.local` (see `.env.example`), then restart `npm run dev`.
- **On Vercel:** Project → Settings → Environment Variables. Add both, plus `SESSION_SECRET` (32+ random characters; the generator command is in `.env.example`). Redeploy.

As soon as both keys are set, the site uses Supabase automatically. No code change is needed.

## 4. Create the first staff accounts

Run from the project folder (with the Supabase keys in `.env.local`):

```bash
node scripts/staff.mjs add --email you@example.com --name "Your Name" --roles admin
```

A temporary password is printed **once**. Share it privately and ask the person to keep it safe. Run the same command again to reset a password.

Roles control what each person sees in the admin inbox:

| Role | Sees |
|---|---|
| `admin` | Everything |
| `membership` | Membership applications, start-a-chapter, Google Drive access requests |
| `events` | Event interest |
| `matchmaking` | Matrimony biodata (**sensitive**) |
| `welfare` | Welfare support requests (**sensitive**), offers to help |
| `business` | Business listings, referral requests |
| `careers` | Mentoring requests, mentor offers |
| `partnerships` | Event-planning enquiries, sponsors, brand features |
| `general` | Contact enquiries, notify-me sign-ups |

Combine roles with commas, e.g. `--roles welfare,general`.

## 5. Check it works

1. Submit any form on the site.
2. Sign in at **/admin/login** and open the submission.
3. In Supabase **Table Editor → submissions**, the row is there.

## Moving local test data

The local database holds test data only, so don't migrate it. Start fresh in Supabase.

## Next foundation slices (need accounts the client must set up)

- **SMS for member login codes.** The member dashboard (`/account`) and its mobile-number login are built. In development the code is shown on screen; on the live site an SMS (or WhatsApp) provider such as MSG91 or Twilio must be connected in `src/server/members/sms.ts`, paid per message. Until then, the live login politely asks people to call instead.
- **Online payments:** built; needs a Razorpay account (company KYC documents). See [SETUP-RAZORPAY.md](SETUP-RAZORPAY.md).
- **Email/WhatsApp alerts** to the team for new submissions: an email provider such as Resend. Plug it into `src/server/notify.ts`.
- **Bot protection:** Cloudflare Turnstile (free) on all public forms.
