import { createClient } from "@/lib/supabase/server";
import { postsUnavailable } from "@/lib/posts/unavailable";

const pageSize = 24;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const requestedOffset = Number(new URL(request.url).searchParams.get("offset") ?? 0);
  const offset = Number.isFinite(requestedOffset) ? Math.max(0, Math.min(Math.floor(requestedOffset), 10000)) : 0;
  const { data: rows, error } = await (await createClient()).from("posts")
    .select("id,title,description,category,type,youtube_video_id,image_path,created_at")
    .eq("author_id", id).eq("status", "approved")
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range(offset, offset + pageSize).retry(false);
  if (error || !Array.isArray(rows)) return postsUnavailable();
  return Response.json({ items: rows.slice(0, pageSize), hasMore: rows.length > pageSize, nextOffset: offset + Math.min(rows.length, pageSize) },
    { headers: { "Cache-Control": "private, no-store" } });
}
