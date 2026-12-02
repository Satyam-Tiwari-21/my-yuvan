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

1. **Create an app.** Go to [developers.facebook.com/apps](https://developers.facebook.com/apps) →
   *Create App*. Pick the use case *Other* → *Next*, the app type *Business* → *Next*, then an
   app name (e.g. "My Yuvan Website") and contact email. (It must be a *Business* app; any
   other type cannot use this API.)
2. **Add Instagram.** On the app's dashboard, find the *Instagram* product and click *Set up*.
   This adds *API setup with Instagram login* to the left menu.
3. **Connect the club account.** In *Instagram* → *API setup with Instagram login*, add an
   Instagram account and log in as the club. The account must be **public**. If Meta asks for
   a tester invite instead, add the username under *App roles* → *Roles* as an *Instagram Tester*,
   then accept it while logged in as the club (instagram.com → Settings → *Apps and websites* →
   *Tester invites*).
4. **Generate the token.** Still in *API setup with Instagram login*, click *Generate token*
   next to the club account, log in again if asked, allow access and copy the token. Tokens
   made here last 60 days; the site renews them from then on.
5. **Add it to the website.** On Vercel: Project → Settings → Environment Variables →
   add `INSTAGRAM_ACCESS_TOKEN` with the token (Production, and Preview if you like), then
   redeploy. Locally, put the same line in `.env.local` and restart `npm run dev`.

Leave the app in *development* mode and skip *App Review*: the site only reads the club's
own posts with the token generated above. (Meta's docs are not explicit about this, so if the
token is refused with a permissions error, App Review for `instagram_business_basic` is the next step.)

## How it keeps working

- The site renews the token about once a week and stores the new one in Supabase
  (`app_settings`), so it never reaches its 60-day expiry. Nothing to do here.
- If the feed stops (for example the club's Instagram password was changed, or the tester
  was removed), the section quietly hides itself. Generate a new token (step 4), paste it
  into `INSTAGRAM_ACCESS_TOKEN` and redeploy; the site switches to it automatically.
- Errors are written to the server log with the prefix `[instagram]` (Vercel → Logs).

## Changing it

- Number of posts: `SHOW` in [`src/components/sections/InstagramFeed.tsx`](../src/components/sections/InstagramFeed.tsx).
- How often it refreshes: `cacheLife("hours")` in [`src/server/instagram.ts`](../src/server/instagram.ts).
- Where it appears: `<InstagramFeed />` can be placed on any page, e.g. the Events page.
