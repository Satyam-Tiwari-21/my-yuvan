# Event gallery

The public gallery is at **/gallery** (in the main menu). Each event's page also shows its
latest photos and videos under "Past editions"; until an event has some, that spot shows
the illustrations as before.

## Adding photos and videos (staff)

1. Sign in at **/admin** and click **Gallery** in the top bar. Administrators and staff with
   the **Events** role can use it (add the role with `npm run staff:add`).
2. **Photos:** choose the event and the tenure, add an optional caption, pick the photos
   (as many as you like) and click **Upload photos**. Large camera photos are fine: the
   browser shrinks them before uploading.
3. **Videos:** upload the video to the club's YouTube channel (Public or Unlisted) or to
   Instagram first, then paste its link, choose the event and tenure and click **Add video**.
   Links that work: `youtube.com/watch?v=…`, `youtu.be/…`, YouTube Shorts and Live,
   `instagram.com/reel/…` and `instagram.com/p/…`.
4. Everything appears on the website straight away. To take something down, use the bin
   button on its tile in **On the website**; photos are deleted from storage too.

Only add photos that everyone in them would be happy to see on a public website.

Photos that aren't from one signature event go under **Other moments**.

## Tenures

Every photo and video belongs to a tenure (committee year), written like `2023-2024`. The
list starts at 2022-2023 and gains a new tenure by itself each year. A tenure runs from
**April to March**: photos from an event in February 2024 belong to 2023-2024. (To change the
start month, edit `TENURE_START_MONTH` in [`src/lib/tenure.ts`](../src/lib/tenure.ts).)

- Uploads default to the current tenure; pick an older one when adding photos from past years.
- To fix a tenure, use the drop-down under the item's tile in **On the website**; it saves
  straight away. The **No tenure** filter lists anything still missing one.
- On the website, /gallery has a tenure filter (newest first) and each event page links to
  its editions by tenure.

## Setup (once)

Run [`supabase/migrations/0005_gallery.sql`](../supabase/migrations/0005_gallery.sql) and then
[`0006_gallery_tenure.sql`](../supabase/migrations/0006_gallery_tenure.sql) in the Supabase SQL
Editor. They create the `gallery_items` table (with its `tenure` column) and a public Storage
bucket called `gallery`. Nothing else is needed: no new environment variables.

## How it works

- Photos: the browser makes two JPEGs (up to 2000 px for the viewer, 720 px for the grid)
  and uploads them through a server action to the Supabase `gallery` bucket. Locally, with
  no Supabase keys, they go to `.data/gallery/` and are served by `/media/gallery/…`.
- Videos are stored as links and play inside the site's viewer (YouTube via
  youtube-nocookie.com, Instagram via its embed page).
- The public pages are cached and refreshed the moment staff add or remove something.
- Code: [`src/server/gallery.ts`](../src/server/gallery.ts) (reading),
  [`src/app/admin/gallery/`](../src/app/admin/gallery) (admin and uploads),
  [`src/features/gallery/`](../src/features/gallery) (grid and viewer).
