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

type Identity = { owner: string | null | undefined; generation: number };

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
  const [identity, setIdentity] = useState<Identity>({ owner: undefined, generation: 0 });
  const active = useRef(identity);
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_event, session) => {
      const next = session?.user.id ?? null;
      const current = active.current;
      if (_event === "SIGNED_OUT" || (current.owner !== undefined && current.owner !== next)) pathPreview.reset();
      if (current.owner === next) return;
      // A → B → A can be batched into one render. A fresh identity also
      // invalidates pending requests and handlers from the first A session.
      active.current = { owner: next, generation: current.owner === undefined ? 0 : current.generation + 1 };
      setIdentity(active.current);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Reader key={identity.generation} identity={identity} active={active}>{children}</Reader>;
}

function Reader({ identity, active, children }: { identity: Identity; active: RefObject<Identity>; children: ReactNode }) {
  const { owner } = identity;
  const [version, setVersion] = useState(initialVersion);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [error, setError] = useState("");
  const loading = useRef({ sequence: 0 });
  const writing = useRef(false);

  // Auth changes can arrive before React commits the new Reader.
  const isCurrent = useCallback((sequence: number) => (
    active.current === identity && sequence === loading.current.sequence
  ), [active, identity]);

  const refresh = useCallback(async () => {
    if (owner === undefined || active.current !== identity || writing.current || temporary) return;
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
        setVersion(initialVersion);
        setError("Your account library could not be loaded. You can still read.");
        setReady(false);
      } else {
        setTemporary(true);
        setReady(true);
      }
    }
  }, [active, identity, isCurrent, owner, temporary]);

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
    if (!ready || writing.current || owner === undefined || active.current !== identity) return;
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
        // The server might have committed a write whose response was lost.
        // Do not suggest a next reading or write again from an unverified copy.
        setVersion(initialVersion);
        setReady(false);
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
      if (isCurrent(sequence)) setBusy(false);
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
    retry: () => {
      if (!ready) setError("");
      void refresh();
    },
  };
  return <ReadingContext.Provider value={value}>
    <div className={state.largeText ? "ga-reader-large" : undefined}>{children}</div>
  </ReadingContext.Provider>;
}
