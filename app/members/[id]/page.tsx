import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { MemberPosts } from "@/components/profile/MemberPosts";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { categoryLabel } from "@/lib/data/categories";
import { createClient } from "@/lib/supabase/server";
import { safeExternalUrl } from "@/lib/validation/urls";
import { ListIcon, PencilIcon } from "@/components/ui/Icons";

const getProfile = cache(async (id: string) => {
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) notFound();
  const supabase = await createClient();
  return supabase.from("public_profiles")
    .select("id,display_name,username,avatar_url,bio,ministry_area,growth_goal,youtube_channel_url,website_url,profile_public,role")
    .eq("id", id).maybeSingle().retry(false);
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data: profile } = await getProfile(id);
  const name = profile?.display_name || profile?.username || "Member Profile";
  return { title: `${name} · Member Profile`, description: profile?.bio?.slice(0, 160) ?? `Explore the GospelArrow profile and shared posts from ${name}.` };
}

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: { user } }, { data: profile, error: profileError }, { data: posts, error: postsError }] = await Promise.all([
    supabase.auth.getUser(),
    getProfile(id),
    supabase.from("posts").select("id,title,description,category,type,youtube_video_id,image_path,created_at").eq("author_id", id).eq("status", "approved").order("created_at", { ascending: false }).order("id", { ascending: false }).range(0, 24).retry(false),
  ]);

  if (profileError) {
    return (
      <AppShell>
        <section className="ga-surface mx-auto mt-6 max-w-2xl rounded-2xl p-6">
          <h1 className="text-2xl font-bold">This profile is temporarily unavailable</h1>
          <form method="get" className="mt-5">
            <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black">Try again</button>
          </form>
        </section>
      </AppShell>
    );
  }
  if (!profile) {
    if (user?.id === id) redirect("/profile");
    notFound();
  }
  if (profile.profile_public !== true && user?.id !== id) notFound();
  const name = profile.display_name || profile.username || "GospelArrow member";
  const youtubeChannelUrl = safeExternalUrl(profile.youtube_channel_url, "youtube");
  const websiteUrl = safeExternalUrl(profile.website_url, "website");
  const initialPosts = (posts ?? []).slice(0, 24);
  const initialHasMore = (posts ?? []).length > 24;

  return <AppShell>
    <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
      <div className="h-28 bg-gradient-to-r from-[#3b3017] via-[var(--accent-glow)] to-[#171720]" />
      <div className="-mt-12 p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex items-end gap-4">
            <div className="rounded-2xl border-4 border-[var(--bg-secondary)]"><ProfileAvatar src={profile.avatar_url} name={name} size="lg" /></div>
            <div className="pb-1"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{user?.id === id ? "My Profile" : "Member Profile"}</p><div className="mt-1 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-extrabold">{name}</h1><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${profile.role === "admin" ? "bg-red-400/10 text-red-300" : profile.role === "moderator" ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "bg-white/5 text-[var(--text-muted)]"}`}>{profile.role}</span></div>{profile.username && <p className="mt-1 text-sm text-[var(--text-muted)]">@{profile.username}</p>}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">{youtubeChannelUrl && <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white">YouTube channel ↗</a>}{websiteUrl && <a href={websiteUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white">Website ↗</a>}{user?.id === id && <><Link href="/profile" aria-label="Edit my profile" title="Edit my profile" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-hover)]"><PencilIcon /></Link><Link href="/my-submissions" aria-label="View my submissions" title="View my submissions" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-hover)]"><ListIcon /></Link></>}</div>
        </div>
        {profile.ministry_area && <p className="mt-6 inline-flex rounded-full border border-[var(--accent)]/30 bg-[var(--accent-glow)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-hover)]">{categoryLabel(profile.ministry_area)}</p>}
        {profile.bio && <p className="mt-5 max-w-3xl whitespace-pre-line text-base leading-7 text-[var(--text-secondary)]">{profile.bio}</p>}
        {profile.growth_goal && <div className="mt-6 max-w-3xl rounded-xl border border-white/10 bg-black/10 p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">Growing in</p><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{profile.growth_goal}</p></div>}
      </div>
    </section>
    <section className="mt-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Shared with the community</p>
      <MemberPosts memberId={id} initialPosts={initialPosts} initialHasMore={initialHasMore} initialError={Boolean(postsError)} />
    </section>
  </AppShell>;
}
