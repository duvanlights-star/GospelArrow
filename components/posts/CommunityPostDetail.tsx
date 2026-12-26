import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { YouTubeEmbed } from "@/components/media/YouTubeEmbed";
import { PostDetailHero } from "@/components/posts/PostDetailHero";
import { BookmarkPost } from "@/components/posts/Bookmarks";
import { PostInteractions } from "@/components/posts/PostInteractions";
import type { PublicPostType } from "@/lib/posts/public";
import { postMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

const listings = {
  talent: { kind: "Talent", path: "talents" },
  testimony: { kind: "Testimony", path: "testimonies" },
} as const;

// Metadata and the page share one approved-post lookup within this request.
const readPost = cache(async (id: string, type: PublicPostType) => {
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("posts")
    .select("id,title,description,category,youtube_video_id,image_path,created_at,author_id")
    .eq("id", id)
    .eq("type", type)
    .eq("status", "approved")
    .maybeSingle()
    .retry(false);

  if (error) return null;
  if (!post) notFound();
  return { post, supabase };
});

export async function communityPostMetadata(id: string, type: PublicPostType): Promise<Metadata> {
  const result = await readPost(id, type);
  if (!result) return { title: "Post temporarily unavailable", robots: { index: false } };
  const { post } = result;
  const { kind, path } = listings[type];
  return postMetadata({
    title: post.title, description: post.description, kind, path: `/${path}/${id}`,
    imagePath: post.image_path, youtubeVideoId: post.youtube_video_id,
  });
}

export async function CommunityPostDetail({ id, type }: { id: string; type: PublicPostType }) {
  const result = await readPost(id, type);
  const { path } = listings[type];
  const back = <Link href={`/${path}`} className="text-sm font-semibold text-[var(--accent-hover)]">← Back to {path}</Link>;

  if (!result) {
    return (
      <AppShell>
        {back}
        <section className="ga-surface mx-auto mt-6 max-w-2xl rounded-2xl p-6 sm:p-9">
          <h1 className="text-2xl font-bold">This {type} is temporarily unavailable</h1>
          <p className="mt-3 text-[var(--text-secondary)]">We couldn’t reach community posts. Try loading this page again in a moment.</p>
          <form method="get" className="mt-6">
            <button type="submit" className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black hover:bg-[var(--accent-hover)]">Try again</button>
          </form>
        </section>
      </AppShell>
    );
  }

  const { supabase, post } = result;
  const { data: profile } = await supabase.from("public_profiles").select("display_name,username")
    .eq("id", post.author_id).maybeSingle().retry(false);
  const author = profile?.display_name || profile?.username || "Community member";
  return (
    <AppShell>
      {back}
      <article className="mx-auto mt-6 max-w-3xl">
        <PostDetailHero
          type={type} seed={post.id} postId={post.id} category={post.category}
          title={post.title} description={post.description} author={author}
          createdAt={post.created_at} videoId={post.youtube_video_id} imagePath={post.image_path}
        />
        <BookmarkPost postId={post.id} />
        {post.youtube_video_id && <div className="mt-7"><YouTubeEmbed videoId={post.youtube_video_id} title={post.title} /></div>}
        <PostInteractions key={post.id} postId={post.id} returnPath={`/${path}/${post.id}`} />
      </article>
    </AppShell>
  );
}
