import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { dailyReading } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { CommunityPostCard } from "@/components/posts/CommunityPostCard";
import { PostActivity } from "@/components/posts/PostCardStats";
import { createClient } from "@/lib/supabase/server";
import { loadHomePosts, loadHomepageFeaturedPost } from "@/lib/posts/public";
import { BookIcon, CommunityIcon, SparkIcon } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Christian community and Bible study", description: "Discover gifts, share testimonies, learn Scripture, and connect in fellowship through GospelArrow." };
export const dynamic = "force-dynamic";

const startingPoints = [
  {
    title: "Discover",
    href: "/discover",
    description: "Find music, testimonies and Christian news.",
    Icon: SparkIcon,
    colour: "bg-[var(--accent-glow)] text-[var(--accent-hover)]",
  },
  {
    title: "Learn",
    href: "/learn",
    description: "Explore the Bible with guided readings and prayer.",
    Icon: BookIcon,
    colour: "bg-[var(--teal-glow)] text-[var(--teal)]",
  },
  {
    title: "Community",
    href: "/community",
    description: "Join a conversation or pray with someone.",
    Icon: CommunityIcon,
    colour: "bg-[var(--sky-glow)] text-[var(--sky)]",
  },
] as const;

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1">
      <path d="M4 12h16M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TodayInScripture() {
  const { devotion, date, dateLabel } = dailyReading();
  const verse = devotionVerse(devotion);
  return (
    <section className="mt-5 grid items-center gap-3 rounded-2xl border border-[var(--accent)]/25 bg-gradient-to-r from-[#2f2c1c] via-[#242819] to-[#1b231a] px-5 py-5 @lg:px-7 @4xl:grid-cols-[1fr_auto] @4xl:gap-8" aria-labelledby="daily-reading">
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <h2 id="daily-reading" className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[var(--accent-hover)] uppercase">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="h-5 w-5">
              <path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 3v3M4 8l2 2m12 0 2-2M6 21h12" />
            </svg>
            Today in Scripture
          </h2>
          <time dateTime={date} className="text-xs text-[var(--text-secondary)]">{dateLabel}</time>
        </div>
        <p className="mt-3 max-w-3xl font-serif text-xl leading-relaxed text-[var(--cream)] @lg:text-2xl">{verse?.text ?? devotion.title}</p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{verse?.verse ?? devotion.passage} · World English Bible</p>
      </div>
      <div className="flex flex-wrap gap-x-5 text-sm font-bold @4xl:flex-col">
        <Link href="/learn?section=daily" className="group inline-flex min-h-11 items-center gap-2 text-[var(--accent-hover)] hover:text-white">
          Read today’s devotional <Arrow />
        </Link>
        <Link href="/learn?section=library" className="group inline-flex min-h-11 items-center gap-2 text-[var(--teal)] hover:text-white">
          My library <Arrow />
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <AppShell>
      <div className="@container">
        <section className="ga-reveal relative isolate overflow-hidden rounded-2xl bg-[#141f17] ring-1 ring-white/10">
          <div className="absolute inset-x-0 top-0 -z-10 h-48 @min-[38rem]:h-full">
            <Image
              src="/valley-at-dawn.webp"
              alt=""
              fill
              sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 767px) calc(100vw - 40px), (max-width: 1748px) calc(100vw - 312px), 1436px"
              loading="eager"
              fetchPriority="high"
              className="object-cover object-[86%_center] @min-[38rem]:object-[73%_center]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,#141f17,transparent_45%)] @min-[38rem]:bg-[linear-gradient(90deg,rgba(12,24,16,.91),rgba(12,24,16,.65)_43%,rgba(12,24,16,.45)_63%,transparent_77%)]" />
          </div>
          <div className="px-5 pt-40 pb-7 @min-[20rem]:px-6 @min-[38rem]:p-[clamp(2rem,4.5cqw,4rem)]">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--accent-hover)] @min-[20rem]:text-xs">
              <span aria-hidden="true" className="hidden h-px w-8 bg-current @min-[20rem]:block" />Welcome to GospelArrow
            </p>
            <h1 className="ga-display mt-4 text-[clamp(1.7rem,10cqw,2.7rem)] leading-[1.08] text-[#fffaf0] @min-[38rem]:text-[clamp(2rem,4.8cqw,4.25rem)]">
              Discover gifts. Share faith. <em className="block text-[#ffdb81]">Grow together.</em>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#eff1e8] @min-[38rem]:w-3/5 @min-[55rem]:text-base">
              Meet Jesus in Scripture and discover how people live out their faith through creativity, prayer and service.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/learn?lesson=gospel" className="group inline-flex min-h-11 items-center gap-3 rounded-lg bg-[var(--accent-hover)] px-5 py-3 text-sm font-bold text-[#201e0e] transition hover:bg-[#ffdf8a]">
                Explore the Gospel <Arrow />
              </Link>
              <Link href="/testimonies" className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline decoration-white/50 underline-offset-[6px] hover:decoration-white">
                Read testimonies
              </Link>
            </div>
          </div>
        </section>

        <nav aria-label="Explore GospelArrow" className="ga-reveal ga-reveal-delay mt-5 grid gap-3 @min-[38rem]:grid-cols-3 @min-[60rem]:gap-5">
          {startingPoints.map(({ title, href, description, Icon, colour }) => (
            <Link key={href} href={href} className="ga-lift group grid grid-cols-[auto_1fr_auto] content-start items-center gap-x-3 gap-y-1 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-4 hover:border-[var(--accent)]/50 @min-[38rem]:gap-y-3 @min-[55rem]:p-5">
              <span className={`row-span-2 flex h-10 w-10 items-center justify-center rounded-xl @min-[38rem]:row-span-1 ${colour}`}><Icon /></span>
              <span className="text-base font-bold @min-[55rem]:text-lg">{title}</span>
              <span className="row-span-2 text-[var(--text-muted)] group-hover:text-[var(--accent-hover)] @min-[38rem]:row-span-1"><Arrow /></span>
              <span className="text-sm leading-6 text-[var(--text-secondary)] @min-[38rem]:col-span-3">{description}</span>
            </Link>
          ))}
        </nav>

        <TodayInScripture />

        <Suspense fallback={<p role="status" className="py-8 text-sm text-[var(--text-secondary)]">Loading gifts and testimonies…</p>}>
          <HomePosts />
        </Suspense>
      </div>
    </AppShell>
  );
}

async function HomePosts() {
  const supabase = await createClient();
  // Load both kinds of post independently; their full listings stay unchanged.
  const [{ talentsResult, testimoniesResult }, featuredPost] = await Promise.all([
    loadHomePosts(supabase), loadHomepageFeaturedPost(supabase),
  ]);
  const loadError = talentsResult.error ?? testimoniesResult.error;
  const communityPosts = [...talentsResult.items, ...testimoniesResult.items]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id.localeCompare(a.id));
  const recentPosts = communityPosts.filter((post) => post.id !== featuredPost?.id).slice(0, featuredPost ? 3 : 4);
  const homePosts = featuredPost ? [featuredPost, ...recentPosts] : recentPosts;
  if (loadError && !homePosts.length) return <LibraryStories />;

  return (
    <section className="mt-9" aria-labelledby="community-posts-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="community-posts-heading" className="ga-display text-2xl sm:text-3xl">From the community</h2>
        <Link href="/discover" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] hover:text-white">
          Browse all <Arrow />
        </Link>
      </div>
      {loadError && <p role="status" className="mb-4 text-sm text-[var(--text-secondary)]">Some posts could not be loaded. Available posts are shown below.</p>}
      {homePosts.length > 0 ? (
        <div className="grid gap-4 @min-[42rem]:grid-cols-2">
          <PostActivity postIds={homePosts.map(post => post.id)}>
            {homePosts.map((post) => <CommunityPostCard key={post.id} post={post} type={post.type} featured={post.id === featuredPost?.id} compact />)}
          </PostActivity>
        </div>
      ) : (
        <div className="ga-empty text-sm leading-7 text-[var(--text-secondary)]">
          <p>There are no posts yet. Your gift or story could encourage someone.</p>
          <Link href="/submit" className="mt-2 inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] hover:underline">Share a talent or testimony</Link>
        </div>
      )}
    </section>
  );
}

// These links use the built-in library even if the community service is down.
function LibraryStories() {
  const galleries = [
    { href: "/learn?section=figures", title: "Biblical Figures", illustration: "david" },
    { href: "/learn?section=messengers", title: "Kingdom Messengers", illustration: "hudson-taylor" },
  ] as const;

  return (
    <section aria-labelledby="library-heading" className="mt-9">
      <h2 id="library-heading" className="ga-display mb-5 text-2xl sm:text-3xl">Stories of faith</h2>
      <div className="grid gap-4 @min-[36rem]:grid-cols-2">
        {galleries.map(({ href, title, illustration }) => (
          <Link key={href} href={href} className="ga-lift group relative flex aspect-[2.4/1] items-end overflow-hidden rounded-2xl bg-[var(--bg-secondary)]">
            <StoryArtwork slug={illustration} />
            <span className="relative flex w-full items-center justify-between gap-3 bg-gradient-to-t from-black/90 to-transparent px-5 pt-14 pb-5 text-lg font-bold text-white @min-[50rem]:text-xl">
              {title} <Arrow />
            </span>
          </Link>
        ))}
      </div>
      <form method="get" action="/" className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-[var(--text-secondary)]">
        <p role="status">Community posts are temporarily unavailable.</p>
        <button type="submit" className="min-h-11 text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">Try again</button>
      </form>
    </section>
  );
}
