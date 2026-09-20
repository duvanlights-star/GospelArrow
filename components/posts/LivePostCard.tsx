import Link from "next/link";
import { categoryLabel } from "@/lib/data/categories";
import { AdminPostActions } from "@/components/admin/AdminPostActions";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { FaithPlaceholder } from "@/components/posts/FaithPlaceholder";
import { PostCardStats } from "@/components/posts/PostCardStats";

type LivePost = { id: string; title: string; description: string; category: string; youtube_video_id: string | null; image_path?: string | null; created_at: string };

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

export function LivePostCard({ post, type }: { post: LivePost; type: "talent" | "testimony" }) {
  const imageUrl = post.image_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/${post.image_path}` : null;
  return <article className="group overflow-hidden rounded-xl border border-white/10 bg-[var(--bg-secondary)] transition hover:-translate-y-0.5 hover:border-[var(--accent)]">
    <Link href={`/${type === "talent" ? "talents" : "testimonies"}/${post.id}`} className="block">
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[var(--bg-elevated)]">{post.youtube_video_id ? <ResilientImage src={`https://img.youtube.com/vi/${post.youtube_video_id}/maxresdefault.jpg`} fallbackSrc={`https://img.youtube.com/vi/${post.youtube_video_id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-80 transition group-hover:scale-105" /> : imageUrl ? <img className="h-full w-full object-cover opacity-90 transition group-hover:scale-105" src={imageUrl} alt="" loading="lazy" decoding="async" /> : <FaithPlaceholder seed={post.id} type={type} context={`${post.category} ${post.title} ${post.description}`} showVerse={false} />}<span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--accent-hover)]">{categoryLabel(post.category)}</span><span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">{type === "talent" ? "Talent" : "Testimony"}</span></div>
      <div className="p-5"><h2 className="line-clamp-2 text-lg font-bold leading-6">{post.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">{post.description}</p></div>
    </Link>
    <div className="flex items-center justify-between gap-3 px-5 pb-5"><PostCardStats postId={post.id} /><div className="flex items-center gap-3"><time dateTime={post.created_at} className="text-xs text-[var(--text-muted)]">{relativeTime(post.created_at)}</time><AdminPostActions postId={post.id} /></div></div>
  </article>;
}
