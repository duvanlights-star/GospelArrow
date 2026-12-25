import { createClient } from "@/lib/supabase/server";
import { loadPublicPosts } from "@/lib/posts/public";
import { postsUnavailable } from "@/lib/posts/unavailable";

const allowedTypes = new Set(["talent", "testimony"]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "";
  const requestedOffset = Number(searchParams.get("offset") ?? 0);
  const offset = requestedOffset;
  if (!allowedTypes.has(type)) return Response.json({ error: "A valid post type is required." }, { status: 400 });
  const query = (searchParams.get("q") ?? "").trim();
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "recent";
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647 || query.length > 160 || category.length > 80 || !["recent", "popular"].includes(sort)) {
    return Response.json({ error: "Invalid search or pagination parameters." }, { status: 400 });
  }

  const supabase = await createClient();
  const result = await loadPublicPosts(supabase, type as "talent" | "testimony", offset, { query, category, sort: sort as "recent" | "popular" });
  if (result.error) return postsUnavailable();
  return Response.json({ items: result.items, hasMore: result.hasMore, nextOffset: result.nextOffset }, { headers: { "Cache-Control": "private, no-store" } });
}
