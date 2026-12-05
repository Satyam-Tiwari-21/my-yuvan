# My Yuvan: Website (Phase 1 demo)

The public website for **My Yuvan House of Brands Pvt. Ltd.**, a membership-based community network from Indore, starting with the Maheshwari community.

> _One trusted network. Many ways to grow._

Phase 1 is a polished, deployable frontend with three working features:

1. **Homepage**: hero, story, 8 verticals, audiences, traction, signature events collage, directors, testimonials, membership CTA.
2. **Events**: `/events` (filter pills + search) and `/events/[slug]` (details, gallery, "I'm interested" form) for all the signature events.
3. **Membership application**: `/join`, a 3-step validated form with a confirmation screen (no payment).
4. **Matrimony & Matchmaking, Phase A**: `/matrimony`, an assisted-matchmaking page (promise, how it works, privacy, FAQ) with a 4-step **biodata form**. The team matches offline; there are no public profiles or accounts.
5. **Welfare & Expansion, Phase A**: `/welfare`, with welfare programme areas, a **confidential support request**, an **offer help** form (volunteer, expertise, in-kind), a fake-appeal warning, current chapters, how a chapter starts, a **start a chapter** form and an FAQ. No money is collected online.

6. **Phase A for the remaining verticals** (front-end pages and forms; the team follows up offline):
   - **Business Networking** `/business`: benefits, how it works, traction band, **list your business** and **request a referral** forms, FAQ.
   - **Skill & Career** `/careers`: programmes, steps, **find a mentor** and **become a mentor** forms, career-related signature events, FAQ.
   - **Brand & Event Management** `/event-management`: services, a portfolio of signature events, process, **plan an event** enquiry form, FAQ.
   - **House of Brands** `/house-of-brands`: partner options, audience figures, support for community brands, **sponsor or advertise** and **feature my brand** forms, FAQ.
   - **Chapters & Membership** `/chapters`: why chapters, Indore and Mumbai chapters, how a chapter starts, membership benefits and fees, membership FAQ (also added to `/join`).

All 8 verticals now have real pages. Plus `/about`, `/contact` (enquiry form), `/verticals`, a reusable "Coming soon" page with a "Get notified" form for any future vertical (old `/verticals/<slug>` links redirect to the live pages), a branded 404, `sitemap.xml`, `robots.txt` and a generated Open Graph share image.

There is **no backend yet**. Every form submits through `src/lib/api.ts`, which currently validates the data, waits briefly, logs it to the browser console and returns success.

---

## Phase 2 foundation (in progress)

The first foundation slice is built and working locally:

- **Every form now saves to a database.** All 15 forms post to `POST /api/submissions`, which re-validates with the same Zod schema, applies a rate limit (10 per 10 minutes per IP), records the privacy-policy version the person consented to, and stores the submission.
  - **Locally:** a stand-in SQLite database at `.data/my-yuvan.db` (Node's built-in `node:sqlite`; no install).
  - **Production:** Supabase, switched on automatically when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set. Setup guide: **[docs/SETUP-SUPABASE.md](docs/SETUP-SUPABASE.md)**.
- **Staff admin at `/admin`.** Email + password sign-in (scrypt hashes, signed HttpOnly session cookie, login rate limits), an inbox filtered by form, status and search, a detail page with call/WhatsApp/email buttons, status changes and internal notes (with an automatic history).
- **Permanent deletion (admins only).** On a submission's page, admins choose a reason and type the reference number to confirm. The submission and its notes are deleted, and a `deletion_log` entry keeps only the reference, form type, who, when and why, with no personal data. Locally, SQLite `secure_delete` overwrites the deleted bytes. Sign-in and sign-out do a full page load, so pages cached from one person's session are never shown to the next person on a shared computer.
- **Member dashboard at `/account`.** Applicants and members log in with the mobile number they applied with and a 6-digit one-time code (hashed, 10-minute expiry, 5 tries, rate-limited). They see:
  - their membership application as a timeline (received → review call → welcome);
  - a digital **member card** once approved (member number, chapter, valid until, fee status);
  - every other request sent with that number, with plain-language statuses.

  Staff manage the lifecycle from a **Membership** panel on each membership application: stage, review-call time, chapter, validity and fee status. Approving assigns the next member number (`MYM-0001`, …). **SMS is not connected yet:** in development the code is shown on screen, and the live site needs an SMS provider (see the setup guide).
- **Roles.** Each staff member sees only the forms for their role. Matrimony biodata and welfare requests are **sensitive** and visible only to their own team and admins. Checked on the server for every page and action, not just hidden in the UI.
- **Privacy policy (`/privacy`) and terms (`/terms`).** Plain-language drafts covering India's DPDP Act, linked from the footer and every consent checkbox. **Both need a lawyer's review before launch.**
- Public pages now live in the `src/app/(site)` route group (URLs unchanged); the admin has its own layout.

Create a staff account (local or Supabase):

```bash
npm run staff:add -- --email you@example.com --name "Your Name" --roles admin
```

Still to come in the foundation: member mobile-OTP login, email/WhatsApp alerts to staff and Cloudflare Turnstile (each needs an account the client sets up). Key server files:

```
src/app/api/submissions/route.ts   # single entry point for all forms
src/lib/forms.ts                   # form registry: labels, schemas, roles, sensitivity
src/server/db/                     # Store interface + local SQLite + Supabase implementations
src/server/auth/                   # passwords, session cookie, data-access layer (role checks)
src/app/admin/                     # inbox, submission detail, login, server actions
supabase/migrations/0001_foundation.sql, 0002_deletion_log.sql, 0003_members.sql
src/server/members/                # member session, OTP delivery (SMS stub), dashboard data
src/app/(site)/account/            # member login + dashboard
scripts/staff.mjs
```

## Launch switches (environment variables)

All of these are off until their keys are set, so the site works without them. See `.env.example`.

| Feature | Turn on with | Notes |
|---|---|---|
| **Bot protection** (Cloudflare Turnstile) | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Invisible for most people; Cloudflare shows a check box only when unsure. Every form is verified on the server. |
| **Staff email alerts** (Resend) | `RESEND_API_KEY`, `ALERT_EMAIL_FROM`, `ALERT_EMAIL_TO` (+ optional `ALERT_EMAIL_<ROLE>`) | Sent after the response, so submitting stays fast. **No personal details** in the email, only the form type, reference and an admin link. |
| **Member login links** | `NEXT_PUBLIC_MEMBER_LOGIN=on` | Hidden on the live site until SMS is connected. Always shown in development. |
| **Online fee payment** (Razorpay) | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Approved members with a pending fee get a **Pay** button on their member card (`/account`). Payment is checked on the server (signature + amount), marks the fee **Paid** and adds a note on the application. Setup: **[docs/SETUP-RAZORPAY.md](docs/SETUP-RAZORPAY.md)**. |

Also: **sample testimonials are hidden**. The homepage section appears once a real quote (`isPlaceholder: false`) is added in `src/data/testimonials.ts`. Director cards show their portraits (from the pitch deck).

## Run it locally

Requirements: **Node.js 20.9+** (developed on Node 24) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (all pages are prerendered)
npm run start      # serve the production build
npm run lint       # ESLint
```

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components, Turbopack) + TypeScript |
| Styling | Tailwind CSS v4: design tokens live in `src/app/globals.css` (`@theme`) |
| Forms | React Hook Form + Zod (Indian mobile validation in `src/lib/validation.ts`) |
| Motion | Motion (Framer Motion) via `LazyMotion`; respects `prefers-reduced-motion` |
| Icons | Lucide React |
| Fonts | Marcellus (headings), Parisienne (script labels), Inter (body), via `next/font` |

## Project structure

```
src/
  app/                    # routes: /, about, contact, events, events/[slug], join, matrimony, welfare, business, careers, event-management, house-of-brands, chapters,
                          #         verticals, verticals/[slug], not-found, sitemap, robots, OG image
  components/
    ui/                   # Button, Pill/Tag, SectionHeader, Card, Media (image/placeholder), form fields…
    layout/               # Navbar (+ mobile drawer), Footer, Wordmark
    sections/             # homepage/page sections (Hero, VerticalsGrid, EventsCollage, Testimonials…)
  features/
    events/               # EventCard, EventsBrowser, InterestForm, schema
    membership/           # MembershipForm, StepProgress, JoinExplainer, schema
    contact/              # EnquiryForm, NotifyForm, schema
    matrimony/            # BiodataForm, schema (Phase A: assisted matchmaking)
    welfare/              # SupportRequestForm, HelpOfferForm, ChapterInterestForm, WelfareForms, schema
    business/ careers/ eventManagement/ houseOfBrands/   # forms.tsx (ConfigForm configs) + schema.ts
  data/                   # ← all editable content (see below)
  lib/                    # api.ts (backend abstraction), validation, seo, utils
public/images/            # real photos go here (see IMAGES_NEEDED.md)
```

Future modules (business directory, careers, matrimony, admin) get their own `src/features/<name>/` folder and route, so they don't touch existing code.

## Editing content

All content lives in typed files in **`src/data/`**. Edit a file, save, and the site updates.

| File | What it controls |
|---|---|
| `site.ts` | Brand lines, **contact details**, **membership fees** (`membership.joiningFee`, `membership.annualFee`), benefits, join steps, **traction stats**, **directors**, **social links**, nav links |
| `verticals.ts` | The 8 verticals: title, one-line value, icon, and `href` (`null` = "Coming soon" page) |
| `events.ts` | The signature events: name, category, short + long description, **next edition date/venue** |
| `testimonials.ts` | Testimonials (currently samples; see placeholders below) |
| `audiences.ts` | "Who we serve" cards |
| `welfare.ts` | Welfare programme areas, **impact stats (empty until real)**, FAQ |
| `chapters.ts` | Chapter cities (real), how a chapter starts, chapter benefits, **membership FAQ** |
| `business.ts`, `careers.ts`, `eventManagement.ts`, `houseOfBrands.ts` | Draft copy, form options and FAQs for each vertical page |
| `matrimony.ts` | Matrimony promises, steps, privacy promises and FAQ (**draft policy copy**; see placeholders) |
| `images.ts` | Image slots, alt text, and `PENDING_IMAGES` (slots with no file yet). See `IMAGES_NEEDED.md` |

Common tasks:

- **Change the fee:** edit `membership` in `site.ts`. The homepage CTA, `/join` and page metadata all update.
- **Announce an event date:** in `events.ts`, set e.g. `nextEdition: { date: "14 February 2027", venue: "Venue name, Indore" }`. The site shows "To be announced" while these are `null`.
- **Add a chapter city:** add `{ city, state, status: "active" }` to `chapters` in `chapters.ts`.
- **Show welfare impact:** add real figures to `impactStats` in `welfare.ts`; the section appears automatically.
- **Launch a vertical:** build its page, then set `href` in `verticals.ts`. The "Coming soon" tag and page disappear automatically.
- **Add social links:** set `href` for each entry in `site.social`.

## Connecting a backend later

Only **`src/lib/api.ts`** needs to change. It exposes:

- `submitMembershipApplication(data)`
- `submitEventInterest(data)`
- `submitEnquiry(data)`
- `submitNotifyRequest(data)`
- `submitSupportRequest(data)`: confidential welfare request (sensitive; route only to the welfare committee)
- `submitHelpOffer(data)`, `submitChapterInterest(data)`
- `submitBusinessListing(data)`, `submitReferralRequest(data)`
- `submitMenteeRequest(data)`, `submitMentorOffer(data)`
- `submitEventEnquiry(data)`
- `submitSponsorEnquiry(data)`, `submitBrandFeature(data)`

Simple forms are defined as field lists rendered by `src/components/ui/ConfigForm.tsx`, so adding a new enquiry form is a schema, a field list and one `api.ts` function.
- `submitBiodata(data)`: matrimony biodata. This is sensitive personal data: send it only over HTTPS, store it with restricted access, and never log it in production

Each one re-validates with the same Zod schema the form uses, then calls `send()`. Replace the simulated block in `send()` with a real `fetch` to Django REST, Supabase, etc. A commented example is already there. Components never call `fetch` directly.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project →** import the repo. The framework is auto-detected as Next.js; keep the default build settings.
3. Optional: under **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to `https://myyuvan.com` (already the default on Vercel). Without it, the site uses Vercel's production URL for canonical links, the sitemap and share images.
4. Deploy. Every push to the main branch redeploys automatically.
5. To use a custom domain: **Settings → Domains**.

## Placeholders still needing real content

Everything below is clearly marked in the UI and/or code. Nothing has been invented.

| Item | Where | Status |
|---|---|---|
| **Photos (75 slots)** | `public/images/`, `src/data/images.ts` | 73 slots use **original illustrations** (no people) generated by `scripts/generate-illustrations.mjs`. Replace each with real photography by overwriting the file. Full wishlist in **`IMAGES_NEEDED.md`** |
| **Director portraits** | `director-mohan.jpg`, `director-manisha.jpg` | Done: cropped from the pitch deck (800×1000); higher-resolution originals welcome |
| **Testimonials** | `src/data/testimonials.ts` | 4 **sample** quotes (`isPlaceholder: true`), shown with a "Sample" badge and a notice. Replace with real, approved quotes |
| **Event dates & venues** | `src/data/events.ts` → `nextEdition` | All "To be announced" |
| **Event descriptions** | `src/data/events.ts` | Neutral drafts; client to review wording |
| **Vertical descriptions** | `src/data/verticals.ts` | Drafts; client to review |
| **Membership benefits** | `src/data/site.ts` → `membership.benefits` | Drafts; client to confirm |
| **Matrimony policy copy** | `src/data/matrimony.ts` | Draft promises, steps and FAQ describing a privacy-first process. Client must confirm these match how the matchmaking team will actually work |
| **Matrimony eligibility & fees** | `/matrimony` page | Not stated: client to decide (members only? separate fee?) |
| **Vertical page copy** | `business.ts`, `careers.ts`, `eventManagement.ts`, `houseOfBrands.ts`, `chapters.ts` | Benefits, steps, service lists and FAQs are drafts; client to confirm. Pages show "being finalised" notes where relevant |
| **Event management services** | `eventManagement.ts` | Which services My Yuvan actually offers, and to whom |
| **Sponsorship packages & media kit** | `houseOfBrands.ts` | Not defined yet; the form offers to send the media kit "when it is ready" |
| **Chapter details** | `/chapters` | Meeting schedules and chapter contacts are not published; add when the client wants them public |
| **Welfare programmes** | `src/data/welfare.ts` | 5 example programme areas (`programmesArePlaceholder: true` shows "being finalised"). Client to confirm which actually run |
| **Welfare impact figures** | `src/data/welfare.ts` → `impactStats` | Empty on purpose; the "Our impact" section appears only once real figures are added |
| **Welfare FAQ & process** | `src/data/welfare.ts` | Draft answers; client to confirm eligibility and how requests are handled |
| **Donations** | not built | No online money collection. Needs a registered trust or Section 8 partner and legal advice first |
| **New chapters** | `src/data/welfare.ts` → `chapters` | Indore and Mumbai listed; add cities as they launch |
| **Privacy policy page** | not built | Recommended before launch, especially for the matrimony biodata form |
| **Social media URLs** | `src/data/site.ts` → `social` | Not supplied; icons shown as inactive placeholders |
| **Logo & favicon** | `Wordmark.tsx`, `src/app/icon.svg` | Text wordmark and placeholder monogram |
| **Production domain** | `src/data/site.ts` → `PRODUCTION_URL` | **myyuvan.com** (GoDaddy). DNS still to be pointed at Vercel |
| **Form backend** | `src/lib/api.ts` | Simulated; submissions are only logged in the browser console |

## Not in Phase 1 (by design)

Phase B/C of every vertical: login/accounts, database, admin dashboard, payments, member profiles and matching (matrimony), the business directory, the job board, event ticketing, welfare case management and donations, messaging and notifications. The feature-folder structure and the `api.ts` layer leave room for each of these.

## Notes for developers

- This is **Next.js 16 with Cache Components** enabled. Read `AGENTS.md` and the bundled docs in `node_modules/next/dist/docs/` before changing data-fetching or route config.
- Dynamic routes (`events/[slug]`, `verticals/[slug]`) prerender every known slug and use `export const instant = false`, so unknown slugs return a real HTTP 404.
- Colour contrast: white text sits on `coral-strong` (`#C4432F`, 5:1). The brand coral `#D9503A` is used only for decoration, never for body text.
