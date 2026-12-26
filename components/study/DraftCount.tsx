"use client";

import { useMemo, useSyncExternalStore } from "react";
import { libraryKey, readDraft, subscribeToDraft } from "@/lib/study/draft";
import { parseLibrary } from "@/lib/study/draft-library";

const earlier = () => readDraft(window);
const collection = () => readDraft(window, libraryKey);
const server = () => null;

export function useDraftLibrary() {
  const legacy = useSyncExternalStore(subscribeToDraft, earlier, server);
  const raw = useSyncExternalStore(subscribeToDraft, collection, server);
  const records = useMemo(() => parseLibrary(raw), [raw]);
  const count = (records?.length ?? 0) + Number(typeof legacy === "string");
  return { count, records, legacy, raw };
}

export function DraftCount() {
  return useDraftLibrary().count || null;
}
