import type { SupabaseClient } from "@supabase/supabase-js";
import { prayerChannel, type PrayerChannel } from "@/lib/community/chat";

const allowed = new Set(["prayer-peace", "prayer-gratitude", "prayer-neighbours"]);

function rooms(input: unknown): PrayerChannel[] {
  if (!Array.isArray(input) || !input.every(id => allowed.has(id))) throw new Error("Cannot verify membership");
  return [...new Set(input)];
}

export async function readGroups(client: SupabaseClient, owner: string) {
  const { data, error } = await client.from("reading_library").select("prayer_groups")
    .eq("user_id", owner).maybeSingle().retry(false);
  if (error) throw new Error("Cannot load memberships");
  return data ? rooms(data.prayer_groups) : [];
}

// The RPC checks the expected owner against the caller's current account.
// Sending the intended state makes a retry safe even if a response was lost.
export async function setGroup(client: SupabaseClient, owner: string, group: string, join: boolean) {
  const channel = prayerChannel(group);
  if (!owner || !channel) throw new Error("Invalid group");
  const { data, error } = await client.rpc("set_prayer_group", {
    p_owner: owner, p_channel: channel, p_join: join,
  });
  if (error) throw new Error(error.code === "42501" ? "Membership restricted" : "Cannot change membership");
  const result = rooms(data);
  if (result.includes(channel) !== join) throw new Error("Cannot verify membership");
  return result;
}
