"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { blankPrayer, changeJournal, readJournal, samePrayer,
  type Account, type Change, type Entry, type Prayer } from "@/lib/journal/entries";
import { JournalConfirmation, type Confirmation } from "./JournalConfirmation";
import { PrayerArchive } from "./PrayerArchive";
import { PrayerEditor, PrayerReader } from "./JournalPaper";

type Draft = { original: Entry | null; prayer: Prayer };
const emptyDraft: Draft = { original: null, prayer: blankPrayer };

export function PrayerJournal() {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const client = createClient();
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const owner = session?.user.id;
      setAccount(previous => owner ? previous?.owner === owner ? previous : { client, owner } : null);
    });

    // A restored history snapshot must not show text from an earlier visit.
    function hide(event: PageTransitionEvent) {
      if (event.persisted && root.current) root.current.hidden = true;
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  return (
    <div ref={root}>
      {account === null ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--teal)]/25 bg-[var(--teal)]/[0.065] p-4 sm:px-5">
          <div className="flex-[1_1_21rem]">
            <p className="font-bold text-[var(--teal)]">Temporary journal</p>
            <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Entries stay here only for this visit. Leaving, refreshing or signing in clears them. Sign in before writing to keep your prayers across devices.</p>
          </div>
          <Link href="/login?next=%2Fjournal" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-sm font-bold text-[#251d0c] hover:bg-[var(--cream)]">Sign in to save <span aria-hidden="true">→</span></Link>
        </div>
      ) : account && (
        <p className="mb-5 flex items-center gap-2 text-sm leading-6 text-[var(--teal)]">
          <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/></svg>
          <span>Other members can’t see your prayers. Leave out sensitive details.{" "}
            <Link href="/privacy#prayer-journal" className="font-semibold underline underline-offset-4">How prayers are stored</Link>
          </span>
        </p>
      )}
      {account === undefined ? <p role="status" className="py-8 text-sm text-[var(--text-secondary)]">Checking sign-in…</p>
        : <JournalBook key={account?.owner ?? "guest"} account={account} />}
    </div>
  );
}

function JournalBook({ account }: { account: Account | null }) {
  const [entries, setEntries] = useState<Entry[] | null>(account ? null : []);
  const [draft, setDraft] = useState<Draft | null>(emptyDraft);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const [conflict, setConflict] = useState(false);
  const [notice, setNotice] = useState("");
  const [readFailed, setReadFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const paper = useRef<HTMLElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  const creationId = useRef<string | null>(null);
  const temporaryId = useRef(0);
  const pendingRead = useRef<AbortController | null>(null);
  const active = useRef(false);
  const writing = useRef(false);
  const leaving = useRef(false);
  const entry = entries?.find(item => item.id === selected);
  const dirty = Boolean(draft && !samePrayer(draft.prayer, draft.original ?? blankPrayer));
  const guard = dirty || busy || (!account && Boolean(entries?.length));

  const refresh = useCallback(async () => {
    if (!account || !active.current) return;
    pendingRead.current?.abort();
    const controller = new AbortController();
    pendingRead.current = controller;
    setRefreshing(true);
    try {
      const result = await readJournal(account, controller.signal);
      if (controller.signal.aborted) return;
      setEntries(result);
      setReadFailed(false);
    } catch {
      if (!controller.signal.aborted) setReadFailed(true);
    } finally {
      if (!controller.signal.aborted) setRefreshing(false);
    }
  }, [account]);

  useEffect(() => {
    active.current = true;
    // Start reads after the Supabase session callback completes.
    const timer = window.setTimeout(() => void refresh(), 0);
    function checkForChanges() {
      if (document.visibilityState === "visible" && !writing.current) void refresh();
    }
    document.addEventListener("visibilitychange", checkForChanges);
    return () => {
      active.current = false;
      pendingRead.current?.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkForChanges);
    };
  }, [refresh]);

  useEffect(() => {
    if (!guard) return;
    function warn(event: BeforeUnloadEvent) {
      if (leaving.current) return;
      event.preventDefault();
      event.returnValue = true;
    }
    // Next links in the shared navigation can leave this page without a full unload.
    function checkLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.target || link.hasAttribute("download") || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname && link.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      setConfirm({ kind: "leave", href: link.href, temporary: !account });
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", checkLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", checkLink, true);
    };
  }, [guard, account]);

  function showPaper() {
    window.requestAnimationFrame(() => {
      paper.current?.focus({ preventScroll: true });
      paper.current?.scrollIntoView({ block: "start" });
    });
  }

  function open(next: Entry | null) {
    creationId.current = null;
    setSelected(next?.id ?? null);
    setDraft(next ? null : emptyDraft);
    setConflict(false);
    setNotice("");
  }

  function choose(next: Entry | null) {
    if (busy) return;
    if (dirty) setConfirm({ kind: "discard", next });
    else {
      open(next);
      showPaper();
    }
  }

  async function change(action: Change) {
    if (writing.current || !entries) return;
    writing.current = true;
    pendingRead.current?.abort();
    setRefreshing(false);
    setBusy(true);
    setNotice("");
    try {
      const result = await changeJournal(account, action);
      if (!active.current) return;
      if (result.kind === "conflict") {
        const editing = action.kind === "edit" || action.kind === "new";
        setConflict(editing);
        creationId.current = null;
        setNotice(editing
          ? "This prayer changed elsewhere or is no longer available. Your draft is still here. Save it as a new prayer or cancel to review the journal."
          : "This prayer changed elsewhere or was removed. Please review the journal before trying again.");
        await refresh();
      } else if (result.kind === "deleted") {
        setEntries(entries.filter(item => item.id !== result.id));
        open(null);
        setNotice("Prayer deleted.");
      } else {
        const saved = result.entry;
        setEntries(entries.some(item => item.id === saved.id)
          ? entries.map(item => item.id === saved.id ? saved : item) : [saved, ...entries]);
        open(saved);
        setNotice(action.kind === "answer" ? saved.answered ? "Marked as answered." : "Marked as ongoing."
          : account ? "Prayer saved." : "Prayer kept for this visit.");
      }
    } catch {
      if (active.current) setNotice(action.kind === "delete"
        ? "We couldn’t confirm deletion. Refresh your prayers before trying again."
        : "We couldn’t confirm that change. Your words are still here. Check your connection and try again.");
    } finally {
      writing.current = false;
      if (active.current) {
        setBusy(false);
        showPaper();
      }
    }
  }

  function save() {
    if (!draft || busy || !draft.prayer.title.trim() || !draft.prayer.body.trim()) return;
    if (draft.original && !conflict) {
      void change({ kind: "edit", original: draft.original, prayer: draft.prayer });
    } else {
      creationId.current ??= account ? crypto.randomUUID() : "temporary-" + ++temporaryId.current;
      void change({ kind: "new", id: creationId.current, prayer: draft.prayer });
    }
  }

  function proceed() {
    setConfirm(null);
    if (confirm?.kind === "discard") {
      open(confirm.next);
      showPaper();
    }
    if (confirm?.kind === "delete") void change({ kind: "delete", original: confirm.entry });
    if (confirm?.kind === "leave") {
      leaving.current = true;
      window.location.assign(confirm.href);
    }
  }

  return (
    <>
      {readFailed && <div role="alert" className="mb-4 flex flex-wrap items-center gap-x-4 rounded-xl border border-amber-300/30 p-4 text-sm text-amber-100">
        We couldn’t load your latest prayers.
        <button type="button" className="min-h-11 font-bold underline" disabled={refreshing || busy} onClick={() => void refresh()}>Try again</button>
      </div>}
      {!entries ? !readFailed && <p role="status" className="py-8 text-sm">Opening your journal…</p> : (
        <div className="grid min-w-0 items-start gap-5 @3xl:grid-cols-[minmax(0,1.65fr)_minmax(18rem,1fr)] @5xl:gap-7">
          <section aria-label="Prayer entry" tabIndex={-1} ref={paper}
            className="ga-light-panel min-w-0 scroll-mt-24 scroll-mb-28 rounded-2xl border-l-4 border-[#b39c62] p-5 [color-scheme:light] sm:p-7 md:scroll-mb-6 @5xl:p-9 [&_:focus-visible]:outline-[#245133]!">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              {entries.length > 0 && <button type="button" className="min-h-11 text-sm font-semibold text-[#29492f] hover:underline @3xl:hidden"
                onClick={() => { archive.current?.focus(); archive.current?.scrollIntoView({ block: "start" }); }}>Your prayers ↓</button>}
              {!draft && <button type="button" disabled={busy} onClick={() => choose(null)} className="ml-auto min-h-11 text-sm font-bold text-[#29492f] hover:underline">+ New prayer</button>}
            </div>
            <p role="status" className="mb-4 rounded-lg bg-[#385833]/10 p-3 text-sm leading-6 text-[#28452e] empty:hidden">{notice}</p>
            {draft ? (
              <PrayerEditor prayer={draft.prayer} original={draft.original} guest={!account} dirty={dirty} busy={busy} conflict={conflict}
                onChange={prayer => setDraft({ ...draft, prayer })} onSubmit={save} onCancel={() => choose(draft.original)} />
            ) : entry ? (
              <PrayerReader entry={entry} busy={busy} edit={() => {
                setNotice("");
                setDraft({ original: entry, prayer: { title: entry.title, body: entry.body, answered: entry.answered } });
                showPaper();
              }} toggle={() => void change({ kind: "answer", original: entry })} remove={() => setConfirm({ kind: "delete", entry })} />
            ) : <p role="status">This prayer is no longer available. Choose another entry or start a new prayer.</p>}
          </section>
          <div ref={archive} tabIndex={-1} className="min-w-0 scroll-mt-24 rounded-2xl">
            <PrayerArchive entries={entries} current={selected} busy={busy || refreshing} open={choose}
              refresh={account ? () => void refresh() : undefined} />
          </div>
        </div>
      )}
      {confirm && <JournalConfirmation choice={confirm} cancel={() => setConfirm(null)} confirm={proceed} />}
    </>
  );
}
