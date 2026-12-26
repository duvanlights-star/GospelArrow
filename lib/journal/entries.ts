import type { SupabaseClient } from "@supabase/supabase-js";

export type Prayer = { title: string; body: string; answered: boolean };
export type Entry = Prayer & { id: string; created_at: string; updated_at: string; revision: number };
export type Account = { client: SupabaseClient; owner: string };
export type Filter = "all" | "ongoing" | "answered";
export type Change =
  | { kind: "new"; id: string; prayer: Prayer }
  | { kind: "edit"; original: Entry; prayer: Prayer }
  | { kind: "answer"; original: Entry }
  | { kind: "delete"; original: Entry };

export type Result =
  | { kind: "saved"; entry: Entry }
  | { kind: "deleted"; id: string }
  | { kind: "conflict" };

export const blankPrayer: Prayer = { title: "", body: "", answered: false };

export function samePrayer(left: Prayer, right: Prayer) {
  return left.title === right.title && left.body === right.body && left.answered === right.answered;
}

export function cleanPrayer(value: Prayer): Prayer {
  const title = value.title.trim();
  const body = value.body.trim();
  if (!title || !body || [...title].length > 100 || [...body].length > 4000 || typeof value.answered !== "boolean") {
    throw new Error("Invalid prayer");
  }
  return { title, body, answered: value.answered };
}

// Keep searches on this page. No titles, prayer text or search terms in URLs.
export function findEntries(entries: Entry[], search: string, filter: Filter) {
  const term = search.trim().toLowerCase();
  return entries.filter(entry =>
    (filter === "all" || entry.answered === (filter === "answered")) &&
    (!term || entry.title.toLowerCase().includes(term) || entry.body.toLowerCase().includes(term))
  );
}

const fields = "id,user_id,title,body,answered,created_at,updated_at,revision";

function readEntry(value: unknown, owner: string): Entry {
  const row = value as Entry & { user_id: string };
  if (!row || row.user_id !== owner || !owner || typeof row.id !== "string" || !row.id ||
    typeof row.title !== "string" || typeof row.body !== "string" ||
    !Number.isInteger(row.revision) || row.revision < 1 ||
    typeof row.created_at !== "string" || !Number.isFinite(Date.parse(row.created_at)) ||
    typeof row.updated_at !== "string" || !Number.isFinite(Date.parse(row.updated_at))) {
    throw new Error("Invalid journal entry");
  }
  return { id: row.id, ...cleanPrayer(row), created_at: row.created_at, updated_at: row.updated_at, revision: row.revision };
}

// Fetch in stable date order beyond the API's default row limit. Do not treat
// an interrupted archive or an unexpected account as an empty journal.
export async function readJournal({ client, owner }: Account, signal: AbortSignal): Promise<Entry[]> {
  const entries = new Map<string, Entry>();
  const size = 100;
  for (let offset = 0; ; offset += size) {
    signal.throwIfAborted();
    const { data, error } = await client.from("prayer_entries").select(fields).eq("user_id", owner)
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .range(offset, offset + size - 1).abortSignal(signal).retry(false);
    if (error || !Array.isArray(data)) throw new Error("Journal unavailable");
    for (const item of data) {
      const entry = readEntry(item, owner);
      if (entries.has(entry.id)) throw new Error("Journal changed during loading");
      entries.set(entry.id, entry);
    }
    if (data.length < size) return [...entries.values()];
  }
}

function temporary(change: Change): Result {
  const now = new Date().toISOString();
  if (change.kind === "new") return {
    kind: "saved",
    entry: { ...cleanPrayer(change.prayer), id: change.id, created_at: now, updated_at: now, revision: 1 },
  };
  const prior = change.original;
  if (change.kind === "delete") return { kind: "deleted", id: prior.id };
  const values = change.kind === "edit" ? cleanPrayer(change.prayer) : { answered: !prior.answered };
  return { kind: "saved", entry: { ...prior, ...values, updated_at: now, revision: prior.revision + 1 } };
}

export async function changeJournal(account: Account | null, change: Change): Promise<Result> {
  if (!account) return temporary(change);
  const { client, owner } = account;
  const table = client.from("prayer_entries");
  if (change.kind === "delete") {
    const { id, revision } = change.original;
    const { data, error } = await table.delete().eq("user_id", owner).eq("id", id).eq("revision", revision)
      .select("id").maybeSingle().retry(false);
    if (error) throw new Error("Deletion unconfirmed");
    return data?.id === id ? { kind: "deleted", id } : { kind: "conflict" };
  }

  const prayer = change.kind === "answer" ? { answered: !change.original.answered } : cleanPrayer(change.prayer);
  const query = change.kind === "new"
    ? table.insert({ id: change.id, user_id: owner, ...prayer })
    : table.update(prayer).eq("user_id", owner).eq("id", change.original.id).eq("revision", change.original.revision);
  const { data, error } = await query.select(fields).maybeSingle().retry(false);
  // A retry after a lost response reuses the same ID. Never overwrite that row.
  if (change.kind === "new" && error?.code === "23505") {
    const existing = await client.from("prayer_entries").select(fields).eq("user_id", owner).eq("id", change.id)
      .maybeSingle().retry(false);
    if (existing.error) throw new Error("Save unconfirmed");
    if (existing.data) {
      const entry = readEntry(existing.data, owner);
      if (entry.id === change.id && samePrayer(entry, cleanPrayer(change.prayer))) return { kind: "saved", entry };
    }
    return { kind: "conflict" };
  }
  if (error) throw new Error("Save unconfirmed");
  if (!data) {
    if (change.kind === "new") throw new Error("Save unconfirmed");
    return { kind: "conflict" };
  }
  const entry = readEntry(data, owner);
  if (change.kind === "new" ? entry.id !== change.id : entry.id !== change.original.id || entry.revision <= change.original.revision) {
    throw new Error("Save unconfirmed");
  }
  return { kind: "saved", entry };
}
