import { LanguageLinks } from "@/components/gospel/LanguageLinks";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Link from "next/link";
import { passageKey } from "@/lib/study/pairs";
import { AppShell } from "@/components/layout/AppShell";
import { dailyReading } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { DailyEncouragement } from "@/components/learn/EncouragementCard";
import { ThisWeek } from "@/components/home/ThisWeek";
import { GatherTogether } from "@/components/community/GatherTogether";
import { CommunityPostCard } from "@/components/posts/CommunityPostCard";
import { PostActivity } from "@/components/posts/PostCardStats";
import { createClient } from "@/lib/supabase/server";
import { loadHomePosts, loadHomepageFeaturedPost } from "@/lib/posts/public";
import { BookIcon } from "@/components/ui/Icons";
import { Conversation, HillsidePath, OliveBranch, OpenBook } from "@/components/home/HomeIllustrations";

export const metadata: Metadata = { title: "Christian community and Bible study", description: "Explore the Gospel with daily Scripture, Bible quizzes and practical challenges. Share testimonies, discover gifts and join Fellowship Chat." };
export const dynamic = "force-dynamic";

const startingPoints = [
  {
    title: "Bible quizzes",
    href: "/learn?section=quizzes",
    description: "Try five questions about Jesus, prayer or loving your neighbour.",
    Illustration: OpenBook,
    colour: "text-[var(--accent-hover)]",
  },
  {
    title: "Discipleship challenges",
    href: "/learn?section=challenges",
    description: "Put a passage into practice in five steps, at your own pace.",
    Illustration: HillsidePath,
    colour: "text-[var(--teal)]",
  },
  {
    title: "Fellowship Chat",
    href: "/community",
    description: "Sign in to discuss Scripture, ask for prayer or encourage someone.",
    Illustration: Conversation,
    colour: "text-[var(--sky)]",
  },
] as const;

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1">
      <path d="M4 12h16M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Welcome() {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-[#141f17] ring-1 ring-white/10">
      <div className="absolute inset-x-0 top-0 -z-10 h-[clamp(10rem,49cqw,15rem)] @min-[41rem]:h-full">
        <Image
          src="/valley-at-dawn.webp"
          alt=""
          fill
          sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 767px) calc(100vw - 40px), (max-width: 1748px) calc(100vw - 312px), 1436px"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-[86%_center] @min-[41rem]:object-[76%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#141f17,transparent_40%)] @min-[41rem]:bg-[linear-gradient(90deg,rgba(10,22,15,.93),rgba(10,22,15,.77)_35%,rgba(10,22,15,.55)_54%,transparent_76%)]" />
      </div>
      <div className="px-5 pt-[clamp(8.5rem,42cqw,13rem)] pb-7 @min-[26rem]:px-7 @min-[41rem]:p-[clamp(2rem,4cqw,3.75rem)]">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#ffdb81] @min-[22rem]:text-xs">
          <span aria-hidden="true" className="h-px w-7 bg-current" />Welcome to GospelArrow
        </p>
        <h1 className="ga-display mt-3 text-[clamp(2rem,11.3cqw,3.5rem)] leading-[1.03] text-[#fffaf0] @min-[41rem]:text-[clamp(2.75rem,6.65cqw,5.25rem)]">
          Meet Jesus. <em className="block text-[#ffdb81]">Grow together.</em>
        </h1>
        <p className="mt-4 max-w-[26rem] text-[15px] leading-relaxed text-[#f3f5ef] @min-[41rem]:w-3/5 @min-[55rem]:text-base">
          New to the Bible? Start with a story about Jesus and a short prayer. You can save readings in this browser as a guest.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 @min-[30rem]:gap-x-7">
          <Link href="/learn?lesson=gospel#lesson" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[var(--accent-hover)] px-3 py-3 text-sm font-bold text-[#201e0e] transition-colors hover:bg-[#ffdf8a] @max-[22rem]:w-full @min-[26rem]:px-5">
            <BookIcon /> Explore the Gospel
          </Link>
          <Link href="/today" prefetch={false} className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 bg-black/25 px-4 py-2 text-sm font-semibold text-white hover:bg-black/50 @max-[22rem]:w-full">
            My Day with God <Arrow />
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 bg-[#0f1b14] px-5 py-1.5 @min-[26rem]:px-7 @min-[41rem]:px-[clamp(2rem,4cqw,3.75rem)]">
        <LanguageLinks />
      </div>
    </section>
  );
}

function TodayInScripture({ now }: { now: Date }) {
  const { devotion, date, dateLabel } = dailyReading(now);
  const verse = devotionVerse(devotion);
  return (
    <section className="ga-light-panel relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl p-5 @min-[26rem]:p-7 @min-[64rem]:p-8" aria-labelledby="daily-reading">
      <div aria-hidden="true" className="absolute inset-0 -z-10"><OliveBranch /></div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id="daily-reading" className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.13em] text-[#72571e] uppercase">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5">
            <path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 3v3M4 8l2 2m12 0-2 2M6 21h12" />
          </svg>
          Today in Scripture
        </h2>
        <time dateTime={date} className="text-xs font-medium text-[#545b48]">{dateLabel}</time>
      </div>
      <figure className="my-auto py-5 @min-[31rem]:py-7">
        <blockquote className="max-w-[35em] font-serif text-xl leading-[1.4] text-pretty @min-[22rem]:text-[1.375rem] @min-[34rem]:text-2xl @min-[66rem]:text-[1.7rem]">
          {verse?.text ?? devotion.title}
        </blockquote>
        <figcaption className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm leading-6 text-[#505b47]">
          <span className="font-bold text-[#354930]">{verse?.verse ?? devotion.passage}</span>
          <span>World English Bible</span>
        </figcaption>
      </figure>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-[#283e2c] [&_a:focus-visible]:ring-offset-2 [&_a:focus-visible]:ring-offset-[#faf4df]">
        <Link href="/learn?section=daily" className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#283e2c] px-4 py-3 text-[#fff9e6] transition-colors hover:bg-[#39573f] @max-[22rem]:w-full">
          Read today’s devotional <Arrow />
        </Link>
        <Link prefetch={false} href={`/learn/memorise?verse=${passageKey(devotion.passage.split(":")[0] + ":" + devotion.verse)}`} className="inline-flex min-h-11 items-center justify-center text-[#273e2b] underline decoration-[#273e2b]/50 underline-offset-[5px] hover:decoration-current @max-[22rem]:w-full">
          Memorise {devotion.passage.split(":")[0]}:{devotion.verse}
        </Link>
        <Link href="/learn?section=library" className="inline-flex min-h-11 items-center justify-center text-[#273e2b] underline decoration-[#273e2b]/50 underline-offset-[5px] hover:decoration-current @max-[22rem]:w-full">
          My library
        </Link>
      </div>
    </section>
  );
}

function StartingPoints() {
  return (
    <nav aria-label="Explore GospelArrow" className="flex min-w-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-1">
        <h2 className="ga-display text-2xl text-[var(--cream)] @min-[66rem]:text-[1.75rem]">Explore</h2>
        <Link href="/learn" className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-hover)] hover:text-white">
          All Bible lessons <Arrow />
        </Link>
      </div>
      <div className="mt-2 grid flex-1 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
        {startingPoints.map(({ title, href, description, Illustration, colour }) => (
          <Link key={href} href={href} className={`group flex items-center gap-3 p-4 transition-colors hover:bg-white/[0.045] focus-visible:-outline-offset-2 @min-[30rem]:gap-5 @min-[30rem]:px-5 @min-[66rem]:px-6 ${colour}`}>
            <Illustration />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold text-[var(--text-primary)] group-hover:text-current @min-[30rem]:text-lg">{title}</span>
              <span className="mt-1 block text-sm leading-[1.45] text-[var(--text-secondary)]">{description}</span>
            </span>
            <span className="hidden @min-[24rem]:inline"><Arrow /></span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function HomePage() {
  const now = new Date();
  return (
    <AppShell>
      <div className="@container">
        <Welcome />
        <div className="mt-5 grid items-stretch gap-5 @min-[52rem]:grid-cols-[1.05fr_1fr] @min-[64rem]:mt-6 @min-[64rem]:gap-6">
          <TodayInScripture now={now} />
          <StartingPoints />
        </div>

        <ThisWeek now={now} />
        <Suspense fallback={<p role="status" className="py-8 text-sm text-[var(--text-secondary)]">Loading gifts and testimonies…</p>}>
          <HomePosts />
        </Suspense>
        <DailyEncouragement date={now} />
        <GatherTogether />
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
        <div className="flex flex-wrap gap-x-5 text-sm font-bold">
          <Link href="/testimonies" prefetch={false} className="inline-flex min-h-11 items-center text-[var(--teal)] hover:text-white">Read testimonies →</Link>
          <Link href="/community/encourage" prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-[var(--teal)] hover:text-white">Encourage someone →</Link>
          <Link href="/discover?purpose=community" prefetch={false} className="group inline-flex min-h-11 items-center gap-2 text-[var(--accent-hover)] hover:text-white">
            Browse all <Arrow />
          </Link>
        </div>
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
      <Link href="/community/encourage" className="mb-3 inline-flex min-h-11 items-center font-semibold text-[var(--teal)]">Encourage someone →</Link>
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
