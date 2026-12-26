import type { PublicPostType } from "@/lib/posts/public";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;
type Preview = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
};
export type EncourageSelection = { state: "empty" | "unavailable" } | { state: "ready"; post: Preview };
export type EncourageSettings = { comments: boolean; reactions: boolean } | null;

const unavailable: EncourageSelection = { state: "unavailable" };
const postId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

function preview(value: unknown, type: PublicPostType): Preview | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (row.status !== "approved" || row.type !== type ||
    typeof row.id !== "string" || !postId.test(row.id) ||
    typeof row.title !== "string" || !row.title.trim() ||
    typeof row.category !== "string" || !row.category.trim() ||
    typeof row.description !== "string" || !row.description.trim()) return null;
  const text = Array.from(row.description.trim().replace(/\s+/g, " "));
  const excerpt = text.length > 170 ? text.slice(0, 170).join("").replace(/\s+\S*$/, "") + "…" : text.join("");
  return { id: row.id, title: row.title.trim(), category: row.category.trim(), excerpt };
}

async function selection(client: Client, type: PublicPostType, day: number): Promise<EncourageSelection> {
  // Use the stable recent-post index. Never request author profiles, activity
  // counts or a viewer's reaction history to decide which post to show.
  const { data, error } = await client.from("posts")
    .select("id,status,type,title,category,description")
    .eq("status", "approved").eq("type", type)
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .limit(7).retry(false);
  if (error || !Array.isArray(data)) return unavailable;
  if (!data.length) return { state: "empty" };
  const posts = data.map(row => preview(row, type)).filter((post): post is Preview => !!post);
  if (!posts.length) return unavailable;
  const index = ((day % posts.length) + posts.length) % posts.length;
  return { state: "ready", post: posts[index] };
}

async function settings(client: Client): Promise<EncourageSettings> {
  const { data, error } = await client.from("site_settings")
    .select("comments_enabled,reactions_enabled").eq("id", 1).maybeSingle().retry(false);
  if (error || typeof data?.comments_enabled !== "boolean" || typeof data?.reactions_enabled !== "boolean") return null;
  return { comments: data.comments_enabled, reactions: data.reactions_enabled };
}

export async function loadEncouragement(create: typeof createClient, now = new Date()) {
  const client = await create().catch(() => null);
  if (!client) return { testimony: unavailable, talent: unavailable, settings: null };
  const day = Math.floor(now.getTime() / 86_400_000);
  const [testimony, talent, options] = await Promise.all([
    selection(client, "testimony", day).catch(() => unavailable),
    selection(client, "talent", day).catch(() => unavailable),
    settings(client).catch(() => null),
  ]);
  return { testimony, talent, settings: options };
}

export function encourageLinks(type: PublicPostType, post: Preview, settings: EncourageSettings) {
  const detail = type === "testimony" ? `/testimonies/${post.id}` as const : `/talents/${post.id}` as const;
  return {
    detail,
    comment: settings?.comments ? `${detail}#encouragement` as const : null,
    react: settings?.reactions ? `${detail}#reactions` as const : null,
  };
}

export async function copyReply(text: string, write: (value: string) => Promise<void>) {
  if (!text.trim()) return "empty";
  try {
    await write(text);
    return "copied";
  } catch {
    return "manual";
  }
}
