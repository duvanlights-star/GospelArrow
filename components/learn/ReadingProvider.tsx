"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createClient } from "@/lib/supabase/client";
import { changeAccountLibrary, initialVersion, readAccountLibrary } from "@/lib/learn/account-library";
import { changeGuestLibrary, guestLibraryKey, loadGuestLibrary, updateReading, type ReadingAction, type ReadingState } from "@/lib/learn/library";
import { pathPreview } from "@/lib/learning/preview";
import type { ReadingFocus } from "@/lib/learn/guidance";

type ReadingContextValue = {
  state: ReadingState;
  ready: boolean;
  busy: boolean;
  scope: "guest" | "account" | "session";
  error: string;
  toggleSaved: (id: string) => void;
  toggleCompleted: (id: string) => void;
  setLargeText: (value: boolean) => void;
  setFocus: (value: ReadingFocus) => void;
  reset: () => void;
  retry: () => void;
};

const ReadingContext = createContext<ReadingContextValue | null>(null);

export function useReading() {
  const reading = useContext(ReadingContext);
  if (!reading) throw new Error("Missing reading provider");
  return reading;
}

type Owner = string | null | undefined;

// During client navigation Next can reuse a prefetched title from a different
// /learn query. Use the same public title as the server for the mounted page.
export function ReadingTitle({ title }: { title: string }) {
  useEffect(() => {
    const current = `GospelArrow — ${title}`;
    if (document.title !== current) document.title = current;
  }, [title]);
  return null;
}

export function ReadingProvider({ children }: { children: ReactNode }) {
  // Do not show guest data until the session check finishes. An account change
  // remounts the private state so stale asynchronous responses cannot cross over.
  const [owner, setOwner] = useState<Owner>(undefined);
  const activeOwner = useRef<Owner>(undefined);
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_event, session) => {
      const next = session?.user.id ?? null;
      if (_event === "SIGNED_OUT" || (activeOwner.current !== undefined && activeOwner.current !== next)) pathPreview.reset();
      activeOwner.current = next;
      setOwner(activeOwner.current);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Reader key={owner ?? "browser"} owner={owner} activeOwner={activeOwner}>{children}</Reader>;
}

function Reader({ owner, activeOwner, children }: { owner: Owner; activeOwner: RefObject<Owner>; children: ReactNode }) {
  const [version, setVersion] = useState(initialVersion);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [error, setError] = useState("");
  const loading = useRef({ sequence: 0 });
  const writing = useRef(false);

  // Auth changes can arrive before React commits the new Reader.
  const isCurrent = useCallback((sequence: number) => (
    activeOwner.current === owner && sequence === loading.current.sequence
  ), [activeOwner, owner]);

  const refresh = useCallback(async () => {
    if (owner === undefined || activeOwner.current !== owner || writing.current || temporary) return;
    const sequence = ++loading.current.sequence;
    try {
      const current = owner
        ? await readAccountLibrary(createClient(), owner)
        : { state: loadGuestLibrary(window.localStorage), revision: 0 };
      if (!isCurrent(sequence)) return;
      setVersion(current);
      setError("");
      setReady(true);
    } catch {
      if (!isCurrent(sequence)) return;
      if (owner) {
        setError("Your account library could not be loaded. You can still read.");
        setReady(false);
      } else {
        setTemporary(true);
        setReady(true);
      }
    }
  }, [activeOwner, isCurrent, owner, temporary]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (!owner && (!event.key || event.key === guestLibraryKey)) void refresh();
    }
    function onVisible() {
      if (document.visibilityState === "visible") void refresh();
    }
    // Supabase auth subscribers must finish before the first database read.
    const request = loading.current;
    const timer = window.setTimeout(() => void refresh(), 0);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      request.sequence++;
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [owner, refresh]);

  async function change(action: ReadingAction) {
    if (!ready || writing.current || owner === undefined || activeOwner.current !== owner) return;
    writing.current = true;
    const sequence = ++loading.current.sequence;
    setBusy(true);
    setError("");
    try {
      if (owner) {
        const client = createClient();
        const result = await changeAccountLibrary(client, owner, version, action);
        if (!isCurrent(sequence)) return;
        const latest = result ?? await readAccountLibrary(client, owner);
        if (!isCurrent(sequence)) return;
        setVersion(latest);
        if (!result) setError("Your library changed on another device. We loaded it again. Please repeat your change.");
      } else if (temporary) {
        setVersion({ state: updateReading(version.state, action), revision: 0 });
      } else {
        setVersion({ state: changeGuestLibrary(window.localStorage, action), revision: 0 });
      }
    } catch (reason) {
      if (!isCurrent(sequence)) return;
      if (reason instanceof RangeError) {
        setError("This list is full. Remove one item before adding another.");
      } else if (owner) {
        setError("Could not confirm your change. Reload your library and try again.");
      } else if (action.kind === "reset") {
        setError("Could not clear this browser’s library. Check your site storage settings.");
      } else {
        setVersion({ state: updateReading(version.state, action), revision: 0 });
        setTemporary(true);
        setError("Browser storage is unavailable. New changes last only until you leave this section.");
      }
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  const { state } = version;
  const value: ReadingContextValue = {
    state, ready, busy, error, scope: owner ? "account" : temporary ? "session" : "guest",
    toggleSaved: id => void change({ kind: "saved", id, enabled: !state.saved.includes(id) }),
    toggleCompleted: id => void change({ kind: "completed", id, enabled: !state.completed.includes(id) }),
    setLargeText: value => void change({ kind: "largeText", value }),
    setFocus: value => void change({ kind: "focus", value }),
    reset: () => void change({ kind: "reset" }),
    retry: () => void refresh(),
  };
  return <ReadingContext.Provider value={value}>
    <div className={state.largeText ? "ga-reader-large" : undefined}>{children}</div>
  </ReadingContext.Provider>;
}
