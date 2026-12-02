# Instagram feed on the homepage

The homepage shows the latest 8 posts from the club's Instagram account, in a grid that
links to each post. New posts appear on the site within about an hour, with no redeploy.

On the live site the section stays hidden until it is connected. In development it shows
labelled sample tiles so the layout can be checked.

## What you need

- The club's Instagram account switched to a **professional account** (Business or Creator):
  Instagram app → Settings → *Account type and tools* → *Switch to professional account*.
- A free Meta developer account (log in at [developers.facebook.com](https://developers.facebook.com) with Facebook).
- Supabase set up (see [SETUP-SUPABASE.md](SETUP-SUPABASE.md)), including
  [`0004_app_settings.sql`](../supabase/migrations/0004_app_settings.sql). That is where the
  site keeps the renewed token.

## Steps (about 15 minutes, once)

Meta renames these screens from time to time, so the labels may differ slightly.

1. **Create an app.** developers.facebook.com → *My Apps* → *Create app*. Choose the use case
   *Manage messaging & content on Instagram* and the app type *Business*. Any app name works,
   e.g. "My Yuvan Website".
2. **Make the club account a tester.** In the app: *App roles* → *Roles* → *Add people* →
   *Instagram Tester*, and enter the club's Instagram username. Then, in the Instagram app
   logged in as the club, accept the invite (Settings → *Website permissions* →
   *Apps and websites* → *Tester invites*; on the web: instagram.com → Settings → *Apps and websites*).
3. **Generate the token.** In the app: *Instagram* → *API setup with Instagram login* →
   *Generate access tokens* → *Add account*, log in as the club and allow access. Click
   *Generate token* next to the account and copy it. This token lasts 60 days.
4. **Add it to the website.** On Vercel: Project → Settings → Environment Variables →
   add `INSTAGRAM_ACCESS_TOKEN` with the token (Production, and Preview if you like), then
   redeploy. Locally, put the same line in `.env.local` and restart `npm run dev`.

The app can stay in *development* mode: it only reads the club's own posts, which does not
need Meta's app review.

## How it keeps working

- The site renews the token about once a week and stores the new one in Supabase
  (`app_settings`), so it never reaches its 60-day expiry. Nothing to do here.
- If the feed stops (for example the club's Instagram password was changed, or the tester
  was removed), the section quietly hides itself. Generate a new token (step 3), paste it
  into `INSTAGRAM_ACCESS_TOKEN` and redeploy; the site switches to it automatically.
- Errors are written to the server log with the prefix `[instagram]` (Vercel → Logs).

## Changing it

- Number of posts: `SHOW` in [`src/components/sections/InstagramFeed.tsx`](../src/components/sections/InstagramFeed.tsx).
- How often it refreshes: `cacheLife("hours")` in [`src/server/instagram.ts`](../src/server/instagram.ts).
- Where it appears: `<InstagramFeed />` can be placed on any page, e.g. the Events page.
