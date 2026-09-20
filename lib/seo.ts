import type { Metadata } from "next";

function validOrigin(value: string | undefined) {
  const raw = value?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env) {
  return validOrigin(env.NEXT_PUBLIC_SITE_URL)
    ?? validOrigin(env.VERCEL_PROJECT_PRODUCTION_URL)
    ?? validOrigin(env.VERCEL_URL)
    ?? "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}

export function postImageUrl(imagePath: string | null, youtubeVideoId: string | null) {
  if (imagePath && process.env.NEXT_PUBLIC_SUPABASE_URL) return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/post-images/${imagePath}`;
  if (youtubeVideoId) return `https://img.youtube.com/vi/${youtubeVideoId}/maxresdefault.jpg`;
  return absoluteUrl("/opengraph-image");
}

export function postMetadata({ title, description, kind, path, imagePath, youtubeVideoId }: { title: string | null; description: string | null; kind: "Talent" | "Testimony"; path: string; imagePath?: string | null; youtubeVideoId?: string | null }): Metadata {
  const displayTitle = title ? `${title} · ${kind}` : kind;
  const summary = description?.slice(0, 160) ?? (kind === "Talent" ? "Discover a ministry gift shared by the GospelArrow community." : "Read a personal testimony shared by the GospelArrow community.");
  const image = postImageUrl(imagePath ?? null, youtubeVideoId ?? null);
  return {
    title: displayTitle,
    description: summary,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: { title: `GospelArrow — ${displayTitle}`, description: summary, type: "article", url: absoluteUrl(path), images: [{ url: image, width: 1200, height: 630, alt: title ?? `GospelArrow ${kind.toLowerCase()}` }] },
    twitter: { card: "summary_large_image", title: `GospelArrow — ${displayTitle}`, description: summary, images: [image] },
  };
}
