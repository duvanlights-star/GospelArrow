import type { SupabaseClient } from "@supabase/supabase-js";

export type PrayerChannel = "prayer-peace" | "prayer-gratitude" | "prayer-neighbours";
export type StudyChannel = "study-mark" | "study-psalms" | "study-letters";
export type GroupChannel = PrayerChannel | StudyChannel;
export type ChatChannel = "fellowship" | GroupChannel;
export type GroupKind = "prayer" | "study";

export function groupChannel(group: string, kind: GroupKind): GroupChannel | null {
  if (kind === "prayer") return prayerChannel(group);
  if (kind !== "study") return null;
  switch (group) {
    case "mark": return "study-mark";
    case "psalms": return "study-psalms";
    case "letters": return "study-letters";
    default: return null;
  }
}

export function prayerChannel(group: string): PrayerChannel | null {
  switch (group) {
    case "peace": return "prayer-peace";
    case "gratitude": return "prayer-gratitude";
    case "neighbours": return "prayer-neighbours";
    default: return null;
  }
}

export type ChatProfile = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  role: "member" | "moderator" | "admin";
};

export type ChatMessage = {
  id: string;
  channel: ChatChannel;
  author_id: string;
  body: string;
  status: "active" | "hidden";
  created_at: string;
  reply_to: string | null;
  profile: ChatProfile | null;
};

function validMessage(value: unknown): value is Omit<ChatMessage, "profile" | "reply_to"> & { reply_to?: string | null } {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<ChatMessage>;
  return typeof row.id === "string" && Boolean(row.id)
    && typeof row.author_id === "string" && Boolean(row.author_id)
    && typeof row.body === "string" && typeof row.created_at === "string" && Number.isFinite(Date.parse(row.created_at))
    && (row.status === "active" || row.status === "hidden") && typeof row.channel === "string"
    && (row.reply_to == null || typeof row.reply_to === "string");
}

export function chatError(error: { code?: string; message: string }) {
  const message = error.message.toLowerCase();
  if (message.includes("chat_rate_limit_short")) return "Please wait a few seconds before sending another message.";
  if (message.includes("chat_rate_limit_minute")) return "You are sending messages too quickly. Please pause for a minute.";
  if (message.includes("chat_reply") || error.code === "23503") return "The original message is unavailable. Check your reply before trying again.";
  if (error.code === "42501" || message.includes("row-level security")) return "We couldn’t send your message. Check your access to this chat and try again.";
  if (error.code === "42P01" || error.code === "PGRST205") return "setup";
  return "The message could not be sent. Please try again.";
}

export async function roomMessages(client: SupabaseClient, channel: ChatChannel, signal: AbortSignal) {
  const fields = "id,channel,author_id,body,status,created_at";
  const read = (columns: string) => client.from("community_messages")
    .select(columns).eq("channel", channel).eq("status", "active")
    .order("created_at", { ascending: false }).limit(50).abortSignal(signal);

  let replies = true;
  let result = await read(fields + ",reply_to");
  // Keep the original room usable while the reply migration rolls out.
  if (channel === "fellowship" && !signal.aborted && result.error?.code === "42703" && result.error.message.includes("reply_to")) {
    replies = false;
    result = await read(fields);
  }
  const history: unknown = result.data;
  if (signal.aborted || result.error || !Array.isArray(history) || !history.every(validMessage)) {
    return { error: result.error ? chatError(result.error) : "unavailable", messages: [], replies: false };
  }

  const rows = history.filter(row => row.channel === channel && row.status === "active").reverse();
  const authors = [...new Set(rows.map(row => row.author_id))];
  const profiles = new Map<string, ChatProfile>();
  if (authors.length && !signal.aborted) {
    const { data } = await client.from("public_profiles")
      .select("id,display_name,username,avatar_url,role").in("id", authors).abortSignal(signal);
    for (const profile of data ?? []) profiles.set(profile.id, profile);
  }
  const messages = rows.map(row => ({
    ...row, reply_to: replies ? row.reply_to ?? null : null, profile: profiles.get(row.author_id) ?? null,
  }));
  return { messages, replies, error: null };
}

export function replyTarget(messages: ChatMessage[], channel: ChatChannel, userId: string, id: string) {
  return messages.find(row => row.id === id && row.channel === channel && row.status === "active" && row.author_id !== userId);
}

// Re-read through the same membership policies after every event, including
// reconnects. Never display raw realtime payloads or accept late callbacks.
export function watchRoom(client: SupabaseClient, channel: ChatChannel, instance: string, refresh: () => void, setLive: (value: boolean) => void) {
  let active = true;
  const realtime = client.channel("room-" + channel + "-" + instance)
    .on("postgres_changes", { event: "*", schema: "public", table: "community_messages", filter: "channel=eq." + channel }, () => {
      if (active) refresh();
    })
    .subscribe(state => {
      if (!active) return;
      setLive(state === "SUBSCRIBED");
      if (state === "SUBSCRIBED") refresh();
    });
  return () => {
    active = false;
    void client.removeChannel(realtime);
  };
}

// Never silently turn a failed reply into a stand-alone post.
export function chatInsert(channel: ChatChannel, userId: string, draft: string, messages: ChatMessage[], replyTo: string | null) {
  const body = draft.trim();
  if (!body || body.length > 500) return null;
  if (replyTo !== null && !replyTarget(messages, channel, userId, replyTo)) return null;
  return { channel, author_id: userId, body, ...(replyTo ? { reply_to: replyTo } : {}) };
}
