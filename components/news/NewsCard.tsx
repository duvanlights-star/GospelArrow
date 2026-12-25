"use client";

import type { NewsItem } from "@/types/news";
import { ResilientImage } from "@/components/ui/ResilientImage";

const fallbackNewsImage = "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1200&q=85";

export type NewsCardVariant = "lead" | "compact" | "grid";

export function NewsArtwork({ item }: { item: NewsItem }) {
  if (item.imageUrl) {
    return <ResilientImage src={item.imageUrl} fallbackSrc={fallbackNewsImage} alt="" className="h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-90" />;
  }

  return (
    <div className="relative h-full overflow-hidden bg-[linear-gradient(145deg,#262315_0%,#192019_50%,#101510_100%)]">
      <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full border border-[var(--accent)]/15" />
      <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full border border-[var(--accent)]/10" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/35 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(231,190,72,0.13),transparent_34%)]" />
      <div className="relative flex h-full flex-col justify-between p-4">
        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/55">GospelArrow</span>
        <div>
          <p className="text-lg font-black uppercase tracking-[0.18em] text-white/85 sm:text-xl">News desk</p>
          <span className="mt-2 block h-0.5 w-9 bg-[var(--accent)]/75" />
        </div>
      </div>
    </div>
  );
}

export function NewsCard({ item, onOpen, sectionLabel, variant = "grid" }: { item: NewsItem; onOpen: () => void; sectionLabel?: string; variant?: NewsCardVariant }) {
  const compact = variant === "compact";
  const lead = variant === "lead";
  const mediaClass = compact ? "h-full min-h-32 w-28 shrink-0 sm:w-36" : lead ? "h-44 sm:h-48" : "h-32 sm:h-36";
  const bodyClass = compact ? "flex min-w-0 flex-1 flex-col p-4" : "flex min-w-0 flex-1 flex-col p-4 sm:p-5";

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[var(--bg-secondary)] shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-[0_16px_38px_rgba(0,0,0,0.18)]">
      <button type="button" onClick={onOpen} className={`flex min-w-0 flex-1 text-left ${compact ? "min-h-32 flex-row" : "flex-col"}`}>
        <div className={`relative overflow-hidden ${mediaClass}`}>
          <NewsArtwork item={item} />
          {!compact && <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--accent-hover)] backdrop-blur-sm">{sectionLabel ?? item.category}</span>}
        </div>
        <div className={bodyClass}>
          <div className="flex min-w-0 items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="truncate font-semibold text-[var(--text-secondary)]">{item.source}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-white/20" aria-hidden="true" />
            {item.publishedAtIso ? <time className="shrink-0" dateTime={item.publishedAtIso}>{item.publishedAt}</time> : <span className="shrink-0">{item.publishedAt}</span>}
          </div>
          <h3 className={`${compact ? "mt-2 line-clamp-2 text-[15px] leading-5 sm:text-base sm:leading-[1.4]" : lead ? "mt-3 line-clamp-3 text-xl leading-7 sm:text-[1.35rem]" : "mt-3 line-clamp-3 text-[17px] leading-6"} font-bold text-white`}>{item.title}</h3>
          {!compact && <p className={`mt-2 text-sm leading-6 text-[var(--text-secondary)] ${lead ? "line-clamp-3" : "line-clamp-2"}`}>{item.summary}</p>}
          <span className={`mt-auto inline-flex items-center pt-3 text-xs font-bold text-[var(--accent-hover)] ${compact ? "sm:pt-4" : ""}`}>Open briefing <span className="ml-1.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span></span>
        </div>
      </button>
      {item.url !== "#" && <div className="border-t border-white/[0.07] px-4 py-2.5 sm:px-5"><a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`Original reporting — ${item.source}, ${item.title} (opens in a new tab)`} className="inline-flex max-w-full items-center gap-1 truncate text-[11px] font-semibold text-[var(--text-muted)] transition hover:text-white">Original reporting <span className="truncate text-[var(--text-secondary)]">— {item.source}</span> <span aria-hidden="true">↗</span></a></div>}
    </article>
  );
}
