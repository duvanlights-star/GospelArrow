import type { SupabaseClient } from "@supabase/supabase-js";
import { emptyLibrary, normalizeLibrary, updateReading, type ReadingAction, type ReadingState } from "@/lib/learn/library";

export type LibraryVersion = { state: ReadingState; revision: number };
export const initialVersion: LibraryVersion = { state: emptyLibrary, revision: 0 };

export async function readAccountLibrary(client: SupabaseClient, owner: string): Promise<LibraryVersion> {
  const { data, error } = await client.from("reading_library")
    .select("saved,completed,focus,large_text,revision").eq("user_id", owner).maybeSingle().retry(false);
  if (error) throw new Error("Library unavailable");
  if (!data) return initialVersion;
  return { state: normalizeLibrary({ ...data, largeText: data.large_text }), revision: data.revision };
}

// Compare revisions on writes. A stale browser must never overwrite a change
// from another device or clear a more recent library without confirmation.
export async function changeAccountLibrary(
  client: SupabaseClient, owner: string, version: LibraryVersion, action: ReadingAction,
): Promise<LibraryVersion | null> {
  const { revision } = version;
  // Keep the revision moving even when choices are cleared. Deleting and
  // recreating at revision 1 would let an old tab restore cleared choices.
  if (action.kind === "reset" && !revision) return initialVersion;

  const state = updateReading(version.state, action);
  const fields = {
    saved: state.saved, completed: state.completed, focus: state.focus,
    large_text: state.largeText, revision: revision + 1,
  };
  const table = client.from("reading_library");
  const query = revision
    ? table.update(fields).eq("user_id", owner).eq("revision", revision)
    : table.insert({ user_id: owner, ...fields });
  const { data, error } = await query.select("revision").maybeSingle().retry(false);
  if (error?.code === "23505") return null;
  if (error) throw new Error("Library change failed");
  return data ? { state, revision: data.revision } : null;
}
