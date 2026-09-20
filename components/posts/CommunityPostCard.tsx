import Link from "next/link";
import { categoryLabel } from "@/lib/data/categories";
import { AdminPostActions } from "@/components/admin/AdminPostActions";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { FaithPlaceholder } from "@/components/posts/FaithPlaceholder";
import { PostCardStats } from "@/components/posts/PostCardStats";

type CommunityPost = { id: string; title: string; description: string; category: string; youtube_video_id: string | null; image_path?: string | null; created_at: string; author_name: string; likes: number; prayers?: number; comments: number };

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

export function CommunityPostCard({ post, type, featured = false }: { post: CommunityPost; type: "talent" | "testimony"; featured?: boolean }) {
  const imageUrl = post.image_path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/${post.image_path}` : null;
  const label = type === "talent" ? "Talent" : "Testimony";
  return <article className={`ga-lift group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[var(--bg-tertiary)] to-[var(--bg-secondary)] hover:border-[var(--accent)]/60 ${featured ? "shadow-[0_18px_45px_rgba(0,0,0,0.2)]" : "shadow-[0_12px_32px_rgba(0,0,0,0.09)]"}`}>
    <Link href={`/${type === "talent" ? "talents" : "testimonies"}/${post.id}`} className="block">
      <div className={`relative flex items-center justify-center overflow-hidden bg-[var(--bg-elevated)] ${featured ? "h-56 md:h-72" : "h-40"}`}>{post.youtube_video_id ? <ResilientImage src={`https://img.youtube.com/vi/${post.youtube_video_id}/maxresdefault.jpg`} fallbackSrc={`https://img.youtube.com/vi/${post.youtube_video_id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105" /> : imageUrl ? <img className="h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-105" src={imageUrl} alt="" loading="lazy" decoding="async" /> : <FaithPlaceholder seed={post.id} type={type} context={`${post.category} ${post.title} ${post.description}`} showVerse={false} />}<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />{featured && <span className="absolute bottom-4 left-4 rounded-full bg-[var(--accent)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-black">Featured story</span>}<span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--accent-hover)] backdrop-blur-md">{categoryLabel(post.category)}</span><span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">{label}</span></div>
      <div className={featured ? "p-6" : "p-4"}><h3 className={`line-clamp-2 font-bold leading-6 ${featured ? "min-h-14 text-2xl" : "min-h-12"}`}>{post.title}</h3><p className={`mt-2 line-clamp-3 text-[var(--text-secondary)] ${featured ? "text-base leading-7" : "text-sm leading-5 line-clamp-2"}`}>{post.description}</p><div className="mt-4 flex items-center gap-3"><span className="max-w-28 truncate text-xs text-[var(--text-muted)]">{post.author_name}</span><PostCardStats postId={post.id} initial={{ likes: post.likes, prayers: post.prayers, comments: post.comments }} /><span className="ml-auto whitespace-nowrap text-xs text-[var(--text-muted)]">{relativeTime(post.created_at)}</span></div></div>
    </Link>
    <div className="flex justify-end px-4 pb-4"><AdminPostActions postId={post.id} /></div>
  </article>;
}
