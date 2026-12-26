"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { prayerChannel, type PrayerChannel } from "@/lib/community/chat";
import { prayerSchedule } from "@/lib/community/events";
import { readGroups, setGroup } from "@/lib/community/membership";
import { PrayerGroupChat } from "@/components/community/CommunityChat";

type Room = { group: string; title: string; prompt: string };
type Owner = string | null | undefined;
const action = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--accent-hover)] px-5 py-3 text-center text-sm font-bold text-[#231e0d] hover:bg-[var(--cream)] disabled:opacity-60";
const minor = "inline-flex min-h-11 items-center text-sm font-semibold text-[var(--text-secondary)] underline underline-offset-4 hover:text-white disabled:opacity-60";

function useOwner() {
  const [owner, setOwner] = useState<Owner>(undefined);
  useEffect(() => {
    const { data } = createClient().auth.onAuthStateChange((_event, session) => setOwner(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return owner;
}

export function GroupRoom(props: Room) {
  const owner = useOwner();
  return (
    <section aria-label="Group membership" className="mt-6">
      <div className="ga-surface rounded-2xl p-5 @lg:p-6">
        <h2 className="ga-display text-2xl text-[var(--cream)]">Pray with the group</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
          Any active member can join. Members who join later and moderators can read earlier messages.
          Keep names, contact details and confidential requests out of chat. You can listen without posting.
        </p>
        <Link href="/community-guidelines" className={minor}>Community guidelines</Link>
        {owner === undefined && <p role="status" className="mt-2 text-sm">Checking sign-in…</p>}
        {owner === null && <div className="mt-2">
          <Link className={action} href={{ pathname: "/login", query: { next: "/community/groups?group=" + props.group } }}>Sign in to join this group</Link>
          <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">You choose whether to join after signing in.</p>
        </div>}
        {owner && <Membership key={owner + props.group} owner={owner} room={props} />}
      </div>
    </section>
  );
}

export function MyGroups() {
  const owner = useOwner();
  return owner ? <Membership key={owner} owner={owner} /> : null;
}

function Membership({ owner, room }: { owner: string; room?: Room }) {
  const client = useMemo(() => createClient(), []);
  const [groups, setGroups] = useState<PrayerChannel[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [notice, setNotice] = useState("");
  const requests = useRef({ sequence: 0, writing: false });
  const channel = room && prayerChannel(room.group);
  const joined = Boolean(channel && groups?.includes(channel));

  const refresh = useCallback(async () => {
    const request = requests.current;
    if (request.writing) return;
    const sequence = ++request.sequence;
    try {
      const result = await readGroups(client, owner);
      if (sequence !== request.sequence) return;
      setGroups(result);
      setNotice("");
      if (channel && !result.includes(channel)) setLeaving(false);
      setError("");
    } catch {
      if (sequence !== request.sequence) return;
      setGroups(null);
      setError("We couldn’t verify your prayer groups.");
    }
  }, [channel, client, owner]);

  useEffect(() => {
    const request = requests.current;
    function visible() {
      if (document.visibilityState === "visible") void refresh();
    }
    const start = window.setTimeout(visible, 0);
    const timer = window.setInterval(visible, 60000);
    document.addEventListener("visibilitychange", visible);
    return () => {
      request.sequence++;
      window.clearTimeout(start);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  async function change(join: boolean) {
    const request = requests.current;
    if (!room || request.writing) return;
    const sequence = ++request.sequence;
    request.writing = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await setGroup(client, owner, room.group, join);
      if (sequence !== request.sequence) return;
      setGroups(result);
      setNotice(join ? "You’ve joined the group." : "You’ve left the group.");
    } catch (reason) {
      if (sequence !== request.sequence) return;
      setGroups(null);
      setError(reason instanceof Error && reason.message === "Membership restricted"
        ? "Check that you’re signed in with an active account before joining."
        : "We couldn’t confirm the change. Reload your groups to check.");
    } finally {
      request.writing = false;
      setLeaving(false);
      setBusy(false);
    }
  }

  if (error) return <p role="status" className="text-sm text-[var(--accent-hover)]">{error} <button type="button" className={minor} onClick={() => void refresh()}>Reload groups</button></p>;
  if (!groups) return <p role="status" className="py-2 text-sm">Checking your groups…</p>;
  if (!room) {
    if (!groups.length) return null;
    return (
      <nav aria-label="Your prayer groups" className="mt-4 flex flex-wrap items-center gap-x-5 rounded-xl border border-[var(--teal)]/20 bg-[var(--teal-glow)] px-4 py-2 text-sm">
        <strong>Your groups</strong>
        {prayerSchedule.map(({ group, title }) => {
          const key = prayerChannel(group);
          if (!key || !groups.includes(key)) return null;
          return <Link key={group} className={minor} href={{ pathname: "/community/groups", query: { group } }}>{title}</Link>;
        })}
      </nav>
    );
  }
  return (
    <div className="mt-2">
      <div role="status" className="text-sm font-semibold text-[var(--teal)]">{notice}</div>
      {!joined ? <button type="button" disabled={busy} className={action + " mt-2"} onClick={() => void change(true)}>
        {busy ? "Joining…" : "Join this prayer group"}
      </button> : <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <strong className="text-sm text-[var(--teal)]">✓ Group member</strong>
          {leaving ? <div className="text-sm">
            <p>Leave this group? Your messages stay in the group. You can delete them before leaving.</p>
            <div className="flex flex-wrap gap-5">
              <button type="button" disabled={busy} className={minor} onClick={() => setLeaving(false)}>Stay in the group</button>
              <button type="button" disabled={busy} className={minor} onClick={() => void change(false)}>{busy ? "Leaving…" : "Confirm leave"}</button>
            </div>
          </div> : <button type="button" className={minor} onClick={() => setLeaving(true)}>Leave group</button>}
        </div>
        <PrayerGroupChat {...room} />
      </>}
    </div>
  );
}
