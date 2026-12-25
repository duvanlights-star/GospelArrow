import Link from "next/link";
import { PostTime } from "@/components/posts/PostTime";
import { categoryLabel } from "@/lib/data/categories";
import { AdminPostActions } from "@/components/admin/AdminPostActions";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { FaithPlaceholder } from "@/components/posts/FaithPlaceholder";
import { PostCardStats } from "@/components/posts/PostCardStats";

type CommunityPost = { id: string; title: string; description: string; category: string; youtube_video_id: string | null; image_path?: string | null; created_at: string; author_name: string; likes: number; prayers?: number; comments: number };

type CommunityPostCardProps = {
  post: CommunityPost;
  type: "talent" | "testimony";
  featured?: boolean;
  compact?: boolean;
  heading?: "h2" | "h3";
};

export function CommunityPostCard({ post, type, featured = false, compact = false, heading: Heading = "h3" }: CommunityPostCardProps) {
  const expanded = featured && !compact;
  const imageUrl = post.image_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/${post.image_path}` : null;
  const label = type === "talent" ? "Talent" : "Testimony";
  const actionLabel = type === "talent" ? "View talent" : "Read testimony";
  return <article className={`ga-lift group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[var(--bg-tertiary)] to-[var(--bg-secondary)] hover:border-[var(--accent)]/60 ${featured ? "shadow-[0_18px_45px_rgba(0,0,0,0.2)]" : "shadow-[0_12px_32px_rgba(0,0,0,0.09)]"}`}>
    <Link href={`/${type === "talent" ? "talents" : "testimonies"}/${post.id}`} aria-label={`${actionLabel}: ${post.title}${post.youtube_video_id ? " (includes a video)" : ""}`} className="block">
      <div className={`relative flex items-center justify-center overflow-hidden bg-[var(--bg-elevated)] ${expanded ? "h-56 md:h-72" : "h-40"}`}>{post.youtube_video_id ? <ResilientImage src={`https://img.youtube.com/vi/${post.youtube_video_id}/maxresdefault.jpg`} fallbackSrc={`https://img.youtube.com/vi/${post.youtube_video_id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105" /> : imageUrl ? <img className="h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-105" src={imageUrl} alt="" loading="lazy" decoding="async" /> : <FaithPlaceholder seed={post.id} type={type} showVerse={false} />}<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" /><span className={`absolute bottom-4 left-4 rounded-full px-3 py-1.5 text-[10px] font-bold ${featured ? "bg-[var(--accent)] text-black" : "border border-white/15 bg-black/65 text-white backdrop-blur-md"}`}>{featured && <>Featured <span aria-hidden="true">· </span></>}{actionLabel} <span aria-hidden="true">→</span></span><span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--accent-hover)] backdrop-blur-md">{categoryLabel(post.category)}</span><span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">{label}{post.youtube_video_id && <> <span aria-hidden="true">·</span> Video</>}</span></div>
      <div className={expanded ? "p-6" : "p-4"}><Heading className={`line-clamp-2 font-bold leading-6 ${expanded ? "min-h-14 text-2xl" : "min-h-12"}`}>{post.title}</Heading><p className={`mt-2 line-clamp-3 text-[var(--text-secondary)] ${expanded ? "text-base leading-7" : "text-sm leading-5 line-clamp-2"}`}>{post.description}</p><div className="mt-4 flex items-center gap-3"><span className="max-w-28 truncate text-xs text-[var(--text-muted)]">{post.author_name}</span><PostCardStats postId={post.id} initial={{ likes: post.likes, prayers: post.prayers, comments: post.comments }} /><PostTime className="ml-auto whitespace-nowrap text-xs text-[var(--text-muted)]" value={post.created_at} /></div></div>
    </Link>
    <div className="flex justify-end px-4 pb-4"><AdminPostActions postId={post.id} /></div>
  </article>;
}
