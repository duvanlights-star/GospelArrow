"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { groupChannel, type GroupChannel, type GroupKind } from "@/lib/community/chat";
import { prayerSchedule } from "@/lib/community/events";
import { readGroups, setGroup } from "@/lib/community/membership";
import { GroupChat } from "@/components/community/CommunityChat";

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
  return <GroupAccess {...props} kind="prayer" />;
}

export function StudyRoom(props: Room & { session: number }) {
  return <GroupAccess {...props} kind="study" />;
}

function GroupAccess(props: Room & { kind: GroupKind; session?: number }) {
  const study = props.kind === "study";
  const destination = study
    ? "/community/studies?group=" + props.group + "&session=" + props.session
    : "/community/groups?group=" + props.group;
  const owner = useOwner();
  return (
    <section aria-label="Group membership" className="mt-6">
      <div className="ga-surface rounded-2xl p-5 @lg:p-6">
        <h2 className="ga-display text-2xl text-[var(--cream)]">{study ? "Study with the group" : "Pray with the group"}</h2>
        {study && <p className="mt-2 text-sm leading-6 text-[var(--teal)]">All three sessions share this group’s conversation. Mention the passage when you reply.</p>}
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
          Any active member can join. Members who join later and moderators can read earlier messages.
          Leave out contact details, confidential requests and the names of people you’re praying for. You can listen without posting.
        </p>
        <Link href="/community-guidelines" className={minor}>Community guidelines</Link>
        {owner === undefined && <p role="status" className="mt-2 text-sm">Checking sign-in…</p>}
        {owner === null && <div className="mt-2">
          <Link className={action} href={{ pathname: "/login", query: { next: destination } }}>Sign in to join this group</Link>
          <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">You choose whether to join after signing in.</p>
        </div>}
        {owner && <Membership key={owner + props.group} owner={owner} kind={props.kind} room={props} />}
      </div>
    </section>
  );
}

export function MyGroups() {
  const owner = useOwner();
  return owner ? <Membership key={owner} owner={owner} /> : null;
}

export function MyStudyGroups() {
  const owner = useOwner();
  return owner ? <Membership key={owner} owner={owner} kind="study" /> : null;
}

const studyLinks = [
  { group: "mark", title: "Meeting Jesus in Mark" },
  { group: "psalms", title: "Praying the Psalms" },
  { group: "letters", title: "Life together in the letters" },
];

function Membership({ owner, room, kind = "prayer" }: { owner: string; room?: Room; kind?: GroupKind }) {
  const client = useMemo(() => createClient(), []);
  const [groups, setGroups] = useState<GroupChannel[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [notice, setNotice] = useState("");
  const requests = useRef({ sequence: 0, writing: false });
  const channel = room && groupChannel(room.group, kind);
  const joined = Boolean(channel && groups?.includes(channel));

  const refresh = useCallback(async () => {
    const request = requests.current;
    if (request.writing) return;
    const sequence = ++request.sequence;
    try {
      const result = await readGroups(client, owner, kind);
      if (sequence !== request.sequence) return;
      setGroups(result);
      setNotice("");
      if (channel && !result.includes(channel)) setLeaving(false);
      setError("");
    } catch {
      if (sequence !== request.sequence) return;
      setGroups(null);
      setError("We couldn’t verify your groups.");
    }
  }, [channel, client, kind, owner]);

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
      const result = await setGroup(client, owner, room.group, join, kind);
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
      <nav aria-label={kind === "study" ? "Your study groups" : "Your prayer groups"} className="mt-4 flex flex-wrap items-center gap-x-5 rounded-xl border border-[var(--teal)]/20 bg-[var(--teal-glow)] px-4 py-2 text-sm">
        <strong>Your groups</strong>
        {(kind === "prayer" ? prayerSchedule : studyLinks).map(({ group, title }) => {
          const key = groupChannel(group, kind);
          if (!key || !groups.includes(key)) return null;
          return <Link key={group} className={minor} href={{ pathname: kind === "study" ? "/community/studies" : "/community/groups", query: { group } }}>{title}</Link>;
        })}
      </nav>
    );
  }
  return (
    <div className="mt-2">
      <div role="status" className="text-sm font-semibold text-[var(--teal)]">{notice}</div>
      {!joined ? <button type="button" disabled={busy} className={action + " mt-2"} onClick={() => void change(true)}>
        {busy ? "Joining…" : kind === "study" ? "Join this study group" : "Join this prayer group"}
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
        <GroupChat {...room} kind={kind} />
      </>}
    </div>
  );
}
