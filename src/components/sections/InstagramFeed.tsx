import { Copy, Info, Play } from "lucide-react";
import Image from "next/image";
import { Suspense } from "react";
import { SocialIcon } from "@/components/layout/SocialIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getInstagramFeed, type InstagramPost } from "@/server/instagram";

/** How many posts the grid shows (2 rows of 4 on desktop, 4 rows of 2 on phones). */
const SHOW = 8;

/**
 * Latest posts from the club's Instagram, refreshed about every hour (see server/instagram.ts).
 * On the live site the section is hidden until Instagram is connected; in development
 * it shows labelled sample tiles so the layout can be reviewed.
 */
export function InstagramFeed() {
  return (
    <Suspense fallback={null}>
      <InstagramFeedContent />
    </Suspense>
  );
}

const SAMPLE_POSTS: InstagramPost[] = [
  "event-award-night",
  "event-fashion-show",
  "event-govind",
  "event-kbc",
  "event-adab",
  "event-movie-show",
  "event-my-career",
  "event-my-idol",
].map((key, i) => ({
  id: key,
  kind: i % 3 === 1 ? "video" : i % 3 === 2 ? "carousel" : "image",
  imageUrl: `/images/${key}.jpg`,
  caption: "Sample post",
  permalink: "https://www.instagram.com/",
  timestamp: "",
}));

async function InstagramFeedContent() {
  const feed = await getInstagramFeed();
  const livePosts = feed?.posts.length ? feed.posts : null;
  const isSample = livePosts === null;
  if (isSample && process.env.NODE_ENV === "production") return null;

  const posts = (livePosts ?? SAMPLE_POSTS).slice(0, SHOW);
  const handle = feed?.username ? `@${feed.username}` : null;
  const profileUrl = feed?.profileUrl ?? null;

  return (
    <Section tone="cream" aria-labelledby="instagram-title">
      <Container>
        <Reveal>
          <SectionHeader
            script="Follow along"
            title="On Instagram"
            id="instagram-title"
            intro={handle ? <>Moments from our events and chapters, straight from {handle}.</> : "Moments from our events and chapters."}
          />
        </Reveal>

        {isSample && (
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-ink-soft">
            <Info className="size-4 shrink-0 text-coral-strong" aria-hidden />
            Sample tiles (development only). Set INSTAGRAM_ACCESS_TOKEN to show live posts.
          </p>
        )}

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {posts.map((post) => (
            <li key={post.id}>
              <PostTile post={post} />
            </li>
          ))}
        </ul>

        {profileUrl && (
          <div className="mt-10 flex justify-center">
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "outline" })}
            >
              <SocialIcon platform="instagram" className="size-5" />
              Follow {handle}
            </a>
          </div>
        )}
      </Container>
    </Section>
  );
}

const kindLabel = { image: "Photo", video: "Video", carousel: "Album" } as const;

function PostTile({ post }: { post: InstagramPost }) {
  const caption = post.caption.replace(/\s+/g, " ");
  const date = post.timestamp
    ? new Date(post.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : null;
  const label = `${kindLabel[post.kind]} on Instagram${date ? `, ${date}` : ""}${caption ? `: ${truncate(caption, 90)}` : ""} (opens in a new tab)`;

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group relative block aspect-square overflow-hidden rounded-2xl bg-beige shadow-soft"
    >
      <Image
        src={post.imageUrl}
        alt=""
        fill
        sizes="(min-width: 1280px) 290px, (min-width: 768px) 24vw, 48vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {post.kind !== "image" && (
        <span className="absolute top-2.5 right-2.5 text-white drop-shadow-[0_1px_3px_rgb(0_0_0/0.6)]" aria-hidden>
          {post.kind === "video" ? <Play className="size-5 fill-current" /> : <Copy className="size-5" />}
        </span>
      )}

      <span
        aria-hidden
        className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-teal-deep/90 via-teal-deep/40 to-transparent p-4 text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <SocialIcon platform="instagram" className="mb-2 size-5 text-saffron" />
        {caption && <span className="line-clamp-3 text-sm leading-snug">{caption}</span>}
      </span>
    </a>
  );
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
