import type { SupabaseClient } from "@supabase/supabase-js";
import { groupChannel, type GroupKind, type GroupChannel } from "@/lib/community/chat";

const allowed = {
  prayer: new Set(["prayer-peace", "prayer-gratitude", "prayer-neighbours"]),
  study: new Set(["study-mark", "study-psalms", "study-letters"]),
};

function rooms(input: unknown, kind: GroupKind): GroupChannel[] {
  if (!Array.isArray(input) || !input.every(id => allowed[kind].has(id))) throw new Error("Cannot verify membership");
  return [...new Set(input)];
}

export async function readGroups(client: SupabaseClient, owner: string, kind: GroupKind = "prayer") {
  const field = kind === "study" ? "study_groups" : "prayer_groups";
  const { data, error } = await client.from("reading_library").select(field)
    .eq("user_id", owner).maybeSingle().retry(false);
  if (error) throw new Error("Cannot load memberships");
  return data ? rooms((data as Record<string, unknown>)[field], kind) : [];
}

// The RPC checks the expected owner against the caller's current account.
// Sending the intended state makes a retry safe even if a response was lost.
export async function setGroup(client: SupabaseClient, owner: string, group: string, join: boolean, kind: GroupKind = "prayer") {
  const channel = groupChannel(group, kind);
  if (!owner || !channel) throw new Error("Invalid group");
  const { data, error } = await client.rpc(kind === "study" ? "set_study_group" : "set_prayer_group", {
    p_owner: owner, p_channel: channel, p_join: join,
  });
  if (error) throw new Error(error.code === "42501" ? "Membership restricted" : "Cannot change membership");
  const result = rooms(data, kind);
  if (result.includes(channel) !== join) throw new Error("Cannot verify membership");
  return result;
}
