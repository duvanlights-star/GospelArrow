import type { SupabaseClient } from "@supabase/supabase-js";

// Reactions have a composite primary key (post_id, user_id, type).
// Use the same count queries for live cards and the server's fallback.
export function postActivityQueries(supabase: SupabaseClient, postId: string) {
  const count = { count: "exact", head: true } as const;
  const reactions = (type: "like" | "pray") => supabase.from("reactions")
    .select("post_id", count).eq("post_id", postId).eq("type", type);
  return [
    reactions("like"),
    reactions("pray"),
    supabase.from("comments").select("id", count).eq("post_id", postId),
  ] as const;
}
