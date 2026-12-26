import type { SupabaseClient } from "@supabase/supabase-js";

type PostLink = { id: string; title: string; type: "talent" | "testimony" };

// Never store a post body, a name or even the title in the library. Recheck
// approval each time the list is opened. Split requests to bound URL lengths.
export async function savedPosts(client: SupabaseClient, ids: string[], signal: AbortSignal) {
  const byId = new Map<string, PostLink>();
  const requested = [...new Set(ids)];
  for (let offset = 0; offset < requested.length; offset += 32) {
    signal.throwIfAborted();
    const batch = requested.slice(offset, offset + 32);
    const { data, error } = await client.from("posts").select("id,type,title,status")
      .eq("status", "approved").in("id", batch).abortSignal(signal).retry(false);
    if (error || !Array.isArray(data)) throw new Error("Cannot load saved posts");
    for (const { id, title, type, status } of data) {
      if (status === "approved" && batch.includes(id) && typeof title === "string" && title.trim()
        && (type === "talent" || type === "testimony")) byId.set(id, { id, title, type });
    }
  }
  return requested.map(id => ({ id, post: byId.get(id) }));
}
