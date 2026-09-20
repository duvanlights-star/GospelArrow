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
  const { data: talent } = await (await createClient()).from("posts").select("title,description,image_path,youtube_video_id").eq("id", id).eq("type", "talent").eq("status", "approved").maybeSingle();
  return postMetadata({ title: talent?.title ?? null, description: talent?.description ?? null, kind: "Talent", path: `/talents/${id}`, imagePath: talent?.image_path, youtubeVideoId: talent?.youtube_video_id });
}

export default async function TalentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: talent } = await supabase.from("posts").select("id,title,description,category,youtube_video_id,image_path,created_at,author_id").eq("id", id).eq("type", "talent").eq("status", "approved").single();
  if (!talent) notFound();
  const { data: profile } = await supabase.from("public_profiles").select("display_name,username").eq("id", talent.author_id).maybeSingle();
  const author = profile?.display_name || profile?.username || "Community member";
  return <AppShell><Link href="/talents" className="text-sm font-semibold text-[var(--accent-hover)]">← Back to talents</Link><article className="mx-auto mt-6 max-w-3xl"><PostDetailHero type="talent" seed={talent.id} postId={talent.id} category={talent.category} title={talent.title} description={talent.description} author={author} createdAt={talent.created_at} videoId={talent.youtube_video_id} imagePath={talent.image_path} />{talent.youtube_video_id && <div className="mt-7"><YouTubeEmbed videoId={talent.youtube_video_id} title={talent.title} /></div>}<PostInteractions postId={talent.id} /></article></AppShell>;
}
