import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { YouTubeEmbed } from "@/components/media/YouTubeEmbed";
import { PostInteractions } from "@/components/posts/PostInteractions";
import { PostDetailHero } from "@/components/posts/PostDetailHero";
import { createClient } from "@/lib/supabase/server";
import { postMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data: testimony } = await (await createClient()).from("posts").select("title,description,image_path,youtube_video_id").eq("id", id).eq("type", "testimony").eq("status", "approved").maybeSingle();
  return postMetadata({ title: testimony?.title ?? null, description: testimony?.description ?? null, kind: "Testimony", path: `/testimonies/${id}`, imagePath: testimony?.image_path, youtubeVideoId: testimony?.youtube_video_id });
}

export default async function TestimonyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: testimony } = await supabase.from("posts").select("id,title,description,category,youtube_video_id,image_path,created_at,author_id").eq("id", id).eq("type", "testimony").eq("status", "approved").single();
  if (!testimony) notFound();
  const { data: profile } = await supabase.from("public_profiles").select("display_name,username").eq("id", testimony.author_id).maybeSingle();
  const author = profile?.display_name || profile?.username || "Community member";
  return <AppShell><Link href="/testimonies" className="text-sm font-semibold text-[var(--accent-hover)]">← Back to testimonies</Link><article className="mx-auto mt-6 max-w-3xl"><PostDetailHero type="testimony" seed={testimony.id} postId={testimony.id} category={testimony.category} title={testimony.title} description={testimony.description} author={author} createdAt={testimony.created_at} videoId={testimony.youtube_video_id} imagePath={testimony.image_path} />{testimony.youtube_video_id && <div className="mt-7"><YouTubeEmbed videoId={testimony.youtube_video_id} title={testimony.title} /></div>}<PostInteractions postId={testimony.id} /></article></AppShell>;
}
