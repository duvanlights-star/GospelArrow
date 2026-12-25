import type { createClient } from "@/lib/supabase/server";
import { postActivityQueries } from "@/lib/posts/activity";

export const publicPageSize = 24;
export type PublicPostType = "talent" | "testimony";
export type PublicPost = {
  id: string;
  title: string;
  description: string;
  category: string;
  type: PublicPostType;
  youtube_video_id: string | null;
  image_path: string | null;
  created_at: string;
  author_id: string;
  author_name: string;
  likes: number;
  prayers: number;
  comments: number;
};

type ServerClient = Awaited<ReturnType<typeof createClient>>;

function parsePublicPost(value: unknown): PublicPost | null {
  if (!value || typeof value !== "object") return null;
  const post = value as PublicPost;
  if ((post.type !== "talent" && post.type !== "testimony") ||
    ![post.id, post.author_id, post.title, post.description, post.category, post.created_at, post.author_name]
      .every((field) => typeof field === "string" && field.length > 0) ||
    ![post.likes, post.prayers, post.comments].every((count) =>
      (typeof count === "number" || typeof count === "string") &&
      Number.isSafeInteger(Number(count)) && Number(count) >= 0)) return null;
  return { ...post, likes: Number(post.likes), prayers: Number(post.prayers), comments: Number(post.comments) };
}

export async function loadHomepageFeaturedPost(supabase: ServerClient): Promise<PublicPost | null> {
  const { data, error } = await supabase.rpc("get_homepage_featured_post");
  // No automatic promotion of the latest post when nothing has been selected.
  return error ? null : parsePublicPost(data);
}

export async function loadHomePosts(supabase: ServerClient) {
  const [talentsResult, testimoniesResult] = await Promise.all([
    loadPublicPosts(supabase, "talent", 0, { pageSize: 6 }),
    loadPublicPosts(supabase, "testimony", 0, { pageSize: 6 }),
  ]);
  return { talentsResult, testimoniesResult };
}

export async function loadPublicPosts(supabase: ServerClient, type: PublicPostType, offset = 0,
  options: { query?: string; category?: string; sort?: "recent" | "popular"; pageSize?: number } = {}) {
  const pageSize = Math.max(1, Math.min(options.pageSize ?? publicPageSize, publicPageSize));
  const { data: searchData, error: searchError } = await supabase.rpc("search_public_posts", {
    post_type: type, search_query: options.query ?? "", category_filter: options.category ?? "",
    sort_order: options.sort ?? "recent", page_offset: offset, page_size: pageSize,
  });
  if (!searchError) {
    // The RPC returns [] for an empty page. A missing or malformed response
    // must keep the retry available at the same offset.
    const rows = Array.isArray(searchData) ? searchData.map(parsePublicPost) : null;
    if (!rows || !rows.every((row): row is PublicPost => row?.type === type)) {
      return { items: [] as PublicPost[], hasMore: false, nextOffset: offset,
        error: { message: "Invalid public posts response." } };
    }
    const items = rows.slice(0, pageSize);
    return { items, hasMore: rows.length > pageSize, nextOffset: offset + items.length, error: null };
  }
  const missingSearch = searchError.code === "42883" || searchError.code === "PGRST202";
  if (!missingSearch || options.query || options.category || options.sort === "popular") {
    return { items: [] as PublicPost[], hasMore: false, nextOffset: offset,
      error: missingSearch ? { message: "Search is awaiting a database update. Please try again shortly." } : searchError };
  }
  // Keep default browsing available until browsing-reliability.sql is applied.
  // Fetch one look-ahead row so the client knows whether another page exists
  // without running a separate COUNT query for every request.
  const { data: rawData, error } = await supabase.from("posts").select("id,title,description,category,type,youtube_video_id,image_path,created_at,author_id").eq("type", type).eq("status", "approved").order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + pageSize);
  if (error) return { items: [] as PublicPost[], hasMore: false, nextOffset: offset, error };

  const fetchedPosts = (rawData as Omit<PublicPost, "author_name" | "likes" | "prayers" | "comments">[] | null) ?? [];
  const hasMore = fetchedPosts.length > pageSize;
  const posts = fetchedPosts.slice(0, pageSize);
  if (posts.length === 0) return { items: [], hasMore: false, nextOffset: offset, error: null };

  const postIds = posts.map((post) => post.id);
  const authorIds = [...new Set(posts.map((post) => post.author_id))];
  const [profileResult, countResult] = await Promise.all([
    supabase.from("public_profiles").select("id,display_name,username").in("id", authorIds),
    supabase.rpc("get_public_post_counts", { post_ids: postIds }),
  ]);

  const profiles = (profileResult.data as { id: string; display_name: string | null; username: string | null }[] | null) ?? [];
  let counts = (countResult.data as { post_id: string; likes: number | string; prayers: number | string; comments: number | string }[] | null) ?? [];

  // Keep the public pages compatible while the performance migration is being applied.
  const countErrorMessage = countResult.error?.message?.toLowerCase() ?? "";
  const countFunctionUnavailable = Boolean(countResult.error && (countResult.error.code === "42883" || countResult.error.code === "PGRST202" || countErrorMessage.includes("get_public_post_counts")));
  if (countFunctionUnavailable) {
    const fallbackCounts = await Promise.all([
      ...posts.map(async (post) => {
        const results = await Promise.all(postActivityQueries(supabase, post.id));
        return { post_id: post.id, likes: results[0].count ?? 0, prayers: results[1].count ?? 0, comments: results[2].count ?? 0, error: results.find((r) => r.error)?.error };
      }),
    ]);
    const fallbackError = fallbackCounts.find((count) => count.error)?.error;
    if (fallbackError) return { items: [] as PublicPost[], hasMore: false, nextOffset: offset, error: fallbackError };
    counts = fallbackCounts;
  }
  if (profileResult.error || (countResult.error && !countFunctionUnavailable)) {
    return { items: [] as PublicPost[], hasMore: false, nextOffset: offset, error: profileResult.error ?? countResult.error };
  }

  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  const countByPostId = new Map(counts.map((count) => [count.post_id, count]));
  const items = posts.map((post) => {
    const profile = profileById.get(post.author_id);
    const count = countByPostId.get(post.id);
    return {
      ...post,
      author_name: profile?.display_name || profile?.username || "Community member",
      likes: Number(count?.likes ?? 0),
      prayers: Number(count?.prayers ?? 0),
      comments: Number(count?.comments ?? 0),
    };
  });

  return { items, hasMore, nextOffset: offset + posts.length, error: null };
}
