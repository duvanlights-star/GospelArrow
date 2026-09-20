import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { ActivityFeed, type ActivityItem } from "@/components/dashboard/ActivityFeed";
import { CommunityPostCard } from "@/components/posts/CommunityPostCard";
import { createClient } from "@/lib/supabase/server";
import { loadHomePosts } from "@/lib/posts/public";
import { BookIcon, CommunityIcon, HeartIcon, SparkIcon } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Home", description: "Discover gifts, share testimonies, learn Scripture, and connect in fellowship through GospelArrow." };
export const dynamic = "force-dynamic";

function relativeTime(value: string) {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(value).toLocaleDateString();
}

export default async function HomePage() {
  const supabase = await createClient();
  // Independent queries prevent one busy section from crowding out the other.
  const { talentsResult, testimoniesResult } = await loadHomePosts(supabase);
  const latestCommunityResult = { error: talentsResult.error ?? testimoniesResult.error };
  const communityPosts = [...talentsResult.items, ...testimoniesResult.items]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id.localeCompare(a.id));
  const featuredPost = communityPosts[0] ?? null;
  const supportingPosts = communityPosts.slice(1, 3);
  const latestTalents = talentsResult.items.slice(0, 2);
  const latestTestimonies = testimoniesResult.items.slice(0, 2);
  const recentActivity: ActivityItem[] = communityPosts.slice(0, 4).map((post) => ({
    id: post.id,
    author: post.author_name,
    avatar: post.author_name.charAt(0).toUpperCase(),
    action: post.type === "talent" ? "shared a talent" : "shared a testimony",
    label: post.category,
    time: relativeTime(post.created_at),
  }));
  return (
    <AppShell>
      <section className="ga-reveal relative min-h-[460px] overflow-hidden rounded-[2rem] border border-[var(--accent)]/25 bg-[var(--bg-secondary)] p-7 shadow-[0_28px_90px_rgba(0,0,0,0.2)] sm:p-9 md:flex md:items-center md:p-12 lg:p-14">
        <div aria-hidden="true" className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=88')] bg-cover bg-center opacity-55" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#172017]/95 via-[#19221a]/80 to-[#3b321e]/35" />
        <div aria-hidden="true" className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[var(--accent-glow)] blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-[var(--teal-glow)] blur-3xl" />
        <div className="relative max-w-4xl">
          <p className="mb-5 inline-flex rounded-full border border-white/15 bg-black/20 px-3 py-1.5 text-sm font-medium tracking-tight backdrop-blur-sm"><span className="text-white/90">Welcome to&nbsp;</span><span className="font-semibold text-[var(--accent-hover)]">GospelArrow</span></p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-[4.15rem]">Discover gifts. Share faith. Grow together.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#e1e4d9]">Explore talents, testimonies, and a welcoming community that encourages people to grow in faith and purpose.</p>
          <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/talents" className="rounded-xl bg-[var(--accent)] px-5 py-3 font-bold text-black shadow-[0_10px_28px_rgba(223,184,74,0.18)] hover:bg-[var(--accent-hover)]">Explore the community</Link>
          <Link href="/submit" className="rounded-xl border border-white/20 bg-black/15 px-5 py-3 font-bold backdrop-blur-sm hover:bg-white/10">Share a talent or testimony</Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-white/75"><span>✦ Faith-filled learning</span><span>♡ Encouraging stories</span><span>◌ Meaningful fellowship</span></div>
        </div>
      </section>
      <section aria-label="Explore GospelArrow" className="ga-reveal ga-reveal-delay mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/talents" className="ga-feature-card ga-feature-gold group rounded-2xl border border-white/10 p-5 transition hover:-translate-y-1 hover:border-[var(--accent)]/60"><span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-hover)]"><SparkIcon /></span><h2 className="relative mt-4 font-bold">Explore talents</h2><p className="relative mt-1 text-sm leading-6 text-[var(--text-muted)]">Find gifts, creative work, and ministries shared by the community.</p></Link>
        <Link href="/testimonies" className="ga-feature-card ga-feature-coral group rounded-2xl border border-white/10 p-5 transition hover:-translate-y-1 hover:border-[var(--coral)]/60"><span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--coral-glow)] text-[var(--coral)]"><HeartIcon /></span><h2 className="relative mt-4 font-bold">Read testimonies</h2><p className="relative mt-1 text-sm leading-6 text-[var(--text-muted)]">Be encouraged by stories of faith, healing, and restoration.</p></Link>
        <Link href="/learn" className="ga-feature-card ga-feature-sky group rounded-2xl border border-white/10 p-5 transition hover:-translate-y-1 hover:border-[var(--sky)]/60"><span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--sky-glow)] text-[var(--sky)]"><BookIcon /></span><h2 className="relative mt-4 font-bold">Learn and grow</h2><p className="relative mt-1 text-sm leading-6 text-[var(--text-muted)]">Explore Scripture, Biblical Figures, and Kingdom Messengers.</p></Link>
        <Link href="/community" className="ga-feature-card ga-feature-teal group rounded-2xl border border-white/10 p-5 transition hover:-translate-y-1 hover:border-[var(--teal)]/60"><span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--teal-glow)] text-[var(--teal)]"><CommunityIcon /></span><h2 className="relative mt-4 font-bold">Join the forum</h2><p className="relative mt-1 text-sm leading-6 text-[var(--text-muted)]">Join Fellowship Chat for conversation, prayer, encouragement, and community.</p></Link>
      </section>
      <section className="ga-light-panel mt-8 overflow-hidden rounded-[2rem] border border-[#f8e9bd] p-7 sm:p-9 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12 lg:p-12">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#6c602e]">More than a platform</p>
          <h2 className="ga-display mt-3 max-w-2xl text-3xl leading-tight sm:text-4xl lg:text-5xl">A place for faith to become visible in everyday life.</h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#586153]">GospelArrow brings learning, creativity, testimony, and fellowship into one thoughtful community—so people can grow, contribute, and encourage one another.</p>
          <Link href="/learn" className="mt-6 inline-flex items-center rounded-xl bg-[#263b2d] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(38,59,45,0.18)] transition hover:-translate-y-0.5 hover:bg-[#314d3a]">Begin your journey <span className="ml-2" aria-hidden="true">→</span></Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-0 lg:grid-cols-1">
          <div className="rounded-2xl border border-[#66715e]/15 bg-white/55 p-4 backdrop-blur-sm"><p className="text-sm font-extrabold text-[#334438]">Learn with depth</p><p className="mt-1 text-sm leading-6 text-[#697064]">Clear biblical teaching that invites reflection.</p></div>
          <div className="rounded-2xl border border-[#66715e]/15 bg-white/55 p-4 backdrop-blur-sm"><p className="text-sm font-extrabold text-[#334438]">Share with purpose</p><p className="mt-1 text-sm leading-6 text-[#697064]">Gifts and stories that point people toward hope.</p></div>
          <div className="rounded-2xl border border-[#66715e]/15 bg-white/55 p-4 backdrop-blur-sm"><p className="text-sm font-extrabold text-[#334438]">Belong with confidence</p><p className="mt-1 text-sm leading-6 text-[#697064]">A moderated community designed for encouragement.</p></div>
        </div>
      </section>
      {latestCommunityResult.error && <p role="status" className="mt-8 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200">Live community content is temporarily unavailable. Please refresh shortly.</p>}
      {featuredPost && <section className="mt-10"><div className="mb-4"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Featured from the community</p><h2 className="mt-1 text-2xl font-bold">A story worth discovering</h2></div><div className="grid gap-4 lg:grid-cols-[1.35fr_0.85fr]"> <CommunityPostCard post={featuredPost} type={featuredPost.type} featured />{supportingPosts.length > 0 && <div className="grid gap-4">{supportingPosts.map((post) => <CommunityPostCard key={post.id} post={post} type={post.type} />)}</div>}</div></section>}
      <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_280px]">
        <div>
          <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-bold">Latest talents</h2><p className="text-sm text-[var(--text-muted)]">The newest gifts shared by the community</p></div><Link href="/talents" className="text-sm font-semibold text-[var(--accent-hover)]">View all talents</Link></div>
          {talentsResult.error ? <p role="status" className="ga-empty">Talents could not be loaded. Please refresh shortly.</p> : latestTalents.length > 0 ? <div className="grid gap-4 md:grid-cols-2">{latestTalents.map((post) => <CommunityPostCard key={post.id} post={post} type="talent" />)}</div> : <div className="rounded-xl border border-dashed border-white/15 p-8 text-center"><p className="text-sm text-[var(--text-secondary)]">No talents have been shared yet. Your gift could encourage someone today.</p><Link href="/submit?type=talent" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)]">Share the first talent</Link></div>}
          <div className="mb-4 mt-10 flex items-center justify-between"><div><h2 className="text-xl font-bold">Latest testimonies</h2><p className="text-sm text-[var(--text-muted)]">The newest stories of faith and encouragement</p></div><Link href="/testimonies" className="text-sm font-semibold text-[var(--accent-hover)]">View all testimonies</Link></div>
          {testimoniesResult.error ? <p role="status" className="ga-empty">Testimonies could not be loaded. Please refresh shortly.</p> : latestTestimonies.length > 0 ? <div className="grid gap-4 md:grid-cols-2">{latestTestimonies.map((post) => <CommunityPostCard key={post.id} post={post} type="testimony" />)}</div> : <div className="rounded-xl border border-dashed border-white/15 p-8 text-center"><p className="text-sm text-[var(--text-secondary)]">No testimonies have been shared yet. Your story could encourage someone today.</p><Link href="/submit?type=testimony" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)]">Share the first testimony</Link></div>}
        </div>
        <aside className="h-fit rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5"><h2 className="mb-1 text-lg font-bold">Community Pulse</h2><p className="mb-5 text-xs text-[var(--text-muted)]">A glimpse of what members are sharing</p><ActivityFeed activities={recentActivity} /></aside>
      </div>
    </AppShell>
  );
}
