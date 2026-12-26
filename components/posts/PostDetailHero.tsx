import { categoryLabel } from "@/lib/data/categories";
import { PostTime } from "@/components/posts/PostTime";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { FaithPlaceholder } from "@/components/posts/FaithPlaceholder";
import { AdminPostActions } from "@/components/admin/AdminPostActions";
import { PostQuickActions } from "@/components/posts/PostQuickActions";

type PostDetailHeroProps = {
  type: "talent" | "testimony";
  category: string;
  title: string;
  description: string;
  author: string;
  createdAt?: string;
  time?: string;
  seed?: string;
  postId?: string;
  videoId?: string | null;
  imagePath?: string | null;
};

export function PostDetailHero({ type, category, title, description, author, createdAt, time, seed, postId, videoId, imagePath }: PostDetailHeroProps) {
  const imageUrl = imagePath ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/${imagePath}` : null;
  const label = type === "talent" ? "Talent" : "Testimony";

  return <div className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
    <div className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-t-2xl bg-[var(--bg-elevated)] md:min-h-72">
      {videoId ? <ResilientImage className="h-full w-full object-cover opacity-80" src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`} fallbackSrc={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="eager" fetchPriority="high" /> : imageUrl ? <img className="h-full w-full object-cover" src={imageUrl} alt="" loading="eager" fetchPriority="high" decoding="async" /> : <FaithPlaceholder seed={seed ?? title} type={type} category={category} />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <span className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-hover)]">{label}</span>
      <span className="absolute bottom-4 right-4 rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white">{categoryLabel(category)}</span>
    </div>
    <div className="p-5 md:p-7">
      <h1 className="text-2xl font-extrabold leading-tight md:text-4xl">{title}</h1>
      <p className="mt-4 whitespace-pre-line text-base leading-8 text-[var(--text-secondary)]">{description}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-sm text-[var(--text-muted)]">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-black">{author.charAt(0).toUpperCase()}</span>
        <span>Shared by <strong className="font-semibold text-[var(--text-secondary)]">{author}</strong></span>
        <span aria-hidden="true" className="text-white/25">·</span>
        {createdAt ? <PostTime value={createdAt} /> : time}
        {postId && <div id="reactions" tabIndex={-1} className="ml-auto flex scroll-mt-24 flex-wrap items-center justify-end gap-1.5"><PostQuickActions postId={postId} type={type} /><AdminPostActions postId={postId} /></div>}
      </div>
    </div>
  </div>;
}
