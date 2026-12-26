"use client";

import Link from "next/link";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { DiscussionPrompt } from "@/components/community/DiscussionPrompt";
import { conversationPrompt, starterDraft, type Starter } from "@/lib/community/conversation";
import { chatError, chatInsert, groupChannel, replyTarget, roomMessages, watchRoom,
  type ChatChannel, type ChatMessage, type ChatProfile, type GroupChannel, type GroupKind } from "@/lib/community/chat";
import type { ReadingDiscussion } from "@/lib/learn/discussion";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ReportIcon, TrashIcon } from "@/components/ui/Icons";
import { Spinner } from "@/components/ui/Spinner";
import { effectiveAccountStatus } from "@/lib/account/status";
import { createClient } from "@/lib/supabase/client";

type Room =
  | { channel: "fellowship"; title: string; discussion: ReadingDiscussion; choice: Starter; onChoice: (choice: Starter) => void }
  | { channel: GroupChannel; title: string; prompt: string };

type AccountProfile = {
  role: "member" | "moderator" | "admin";
  account_status: string | null;
  suspended_until: string | null;
};

type PendingMessageAction = { messageId: string; kind: "delete" | "hide" } | null;

function memberName(profile: ChatProfile | null) {
  return profile?.display_name || profile?.username || "Community member";
}

const messageTime = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

function messageDay(value: string) {
  return new Date(value).toDateString();
}

function messageDayLabel(value: string) {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: date.getFullYear() === today.getFullYear() ? undefined : "numeric" });
}

export function CommunityChat({ discussion, initialStarter }: { discussion: ReadingDiscussion; initialStarter: Starter }) {
  const [picked, setPicked] = useState<{ source: string; choice: Starter } | null>(null);
  const source = discussion.context + ":" + discussion.id + ":" + initialStarter;
  const choice = picked?.source === source ? picked.choice : initialStarter;
  return <RoomChat room={{
    channel: "fellowship", title: "Fellowship Chat", discussion, choice,
    onChoice: value => setPicked({ source, choice: value }),
  }} />;
}

export function GroupChat({ group, title, prompt, kind }: { group: string; title: string; prompt: string; kind: GroupKind }) {
  const channel = groupChannel(group, kind);
  if (!channel) return <p role="status">This group is unavailable.</p>;
  return <RoomChat room={{ channel, title, prompt }} />;
}

function RoomChat({ room }: { room: Room }) {
  const supabase = useMemo(() => createClient(), []);
  const [owner, setOwner] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setOwner(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  // A new question keeps the draft. Changing room or account clears all
  // private state, including replies, message history and moderation controls.
  return <ChatSession key={room.channel + ":" + (owner ?? "guest")} owner={owner} supabase={supabase} room={room} />;
}

function ChatSession({ owner, supabase, room }: {
  owner: string | null | undefined;
  supabase: ReturnType<typeof createClient>;
  room: Room;
}) {
  const { channel, title } = room;
  const instance = useId();
  const inputId = channel + "-message";
  const headingId = channel + "-chat-heading";
  const helpId = channel + "-keyboard-help";
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<AccountProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [live, setLive] = useState(false);
  const [readError, setReadError] = useState(false);
  const [replies, setReplies] = useState(false);
  const [replyId, setReplyId] = useState<string | null>(null);
  const pendingRead = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);
  const mounted = useRef(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const messageViewportRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const atBottomRef = useRef(true);

  const status = effectiveAccountStatus(account?.account_status, account?.suspended_until);
  const canModerate = status === "active" && (account?.role === "admin" || account?.role === "moderator");
  const canPost = Boolean(user && account && status === "active" && !setupRequired && !loading && !readError);
  const starter = room.channel === "fellowship" ? conversationPrompt(room.discussion, room.choice) : null;
  const questionDraft = "prompt" in room ? room.prompt : starter?.draft ?? "";
  const target = user && replyId && replies ? replyTarget(messages, channel, user.id, replyId) : null;
  const missingTarget = Boolean(replyId && !target);
  const enterSends = channel === "fellowship" && !replyId;

  const restriction: { text: string; href: "/profile" | "/profile#account-appeal"; label: string } | null = !account
    ? { text: "Your member profile is still being prepared, so posting is not available yet.", href: "/profile", label: "Open profile" }
    : status === "muted"
      ? { text: "Your account is muted. You cannot send messages right now.", href: "/profile", label: "View account status" }
      : status === "suspended"
        ? { text: "Your account is suspended. You cannot post until the restriction ends or an appeal is approved.", href: "/profile#account-appeal", label: "View or submit an appeal" }
        : status === "disabled"
          ? { text: "Your account is disabled. Chat remains read-only while your account is reviewed.", href: "/profile#account-appeal", label: "View account review" }
          : null;

  const loadMessages = useCallback(async () => {
    if (!mounted.current) return;
    pendingRead.current?.abort();
    const controller = new AbortController();
    pendingRead.current = controller;
    const result = await roomMessages(supabase, channel, controller.signal).catch(() => null);
    if (controller.signal.aborted) return;

    setReplies(result?.replies ?? false);
    setReadError(!result || Boolean(result.error));
    setSetupRequired(result?.error === "setup");
    const nextMessages = result?.messages ?? [];
    const previousMessages = messagesRef.current;
    if (previousMessages.length > 0 && !atBottomRef.current) {
      const previousIds = new Set(previousMessages.map((item) => item.id));
      const added = nextMessages.filter((item) => !previousIds.has(item.id)).length;
      if (added > 0) setNewMessageCount((current) => current + added);
    }
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
  }, [channel, supabase]);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    let stopWatching: (() => void) | undefined;
    function refreshVisible() {
      if (active && document.visibilityState === "visible") void loadMessages();
    }
    async function start() {
      if (owner === undefined) return;
      if (owner) {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (!active) return;
        if (!currentUser || currentUser.id !== owner) {
          setLoading(false);
          return;
        }
        setUser(currentUser);
        const { data: profile } = await supabase
          .from("profiles")
          .select("role,account_status,suspended_until")
          .eq("id", currentUser.id)
          .maybeSingle();
        if (!active) return;
        setAccount((profile as AccountProfile | null) ?? null);
        await loadMessages();
        if (!active) return;
        document.addEventListener("visibilitychange", refreshVisible);
        stopWatching = watchRoom(supabase, channel, instance, loadMessages, setLive);
      }
      if (active) setLoading(false);
    }
    void start().catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      mounted.current = false;
      pendingRead.current?.abort();
      document.removeEventListener("visibilitychange", refreshVisible);
      stopWatching?.();
    };
  }, [owner, supabase, channel, instance, loadMessages]);

  const latestId = messages.at(-1)?.id;
  useEffect(() => {
    // Keep the new reading invitation in view while the conversation loads.
    const viewport = messageViewportRef.current;
    if (viewport && atBottomRef.current) viewport.scrollTop = viewport.scrollHeight;
  }, [loading, latestId]);

  function handleMessageScroll() {
    const viewport = messageViewportRef.current;
    if (!viewport) return;
    const nearBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 80;
    atBottomRef.current = nearBottom;
    if (nearBottom) setNewMessageCount(0);
  }

  function jumpToLatest() {
    atBottomRef.current = true;
    setNewMessageCount(0);
    const viewport = messageViewportRef.current;
    viewport?.scrollTo({ top: viewport.scrollHeight, behavior: document.documentElement.hasAttribute("data-ga-motion") ? "instant" : "smooth" });
  }

  const startReply = useCallback((id: string) => {
    const input = messageInputRef.current;
    if (!input || !user || !canPost || !replies || sendingRef.current) return;
    if (!replyTarget(messagesRef.current, channel, user.id, id)) return;
    setReplyId(id);
    setNotice("");
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: "center" });
  }, [canPost, channel, replies, user]);

  function insertQuestion() {
    const input = messageInputRef.current;
    if (!input || replyId) return;
    const text = starterDraft(questionDraft, { input: input.value, draft, canPost, sending });
    if (!text) return;
    setDraft(current => current || text);
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: "center" });
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    setNotice("");
    const body = draft.trim();
    if (!user) {
      setNotice("Sign in with Google to join the chat.");
      return;
    }
    if (!canPost) {
      setNotice(status === "muted" ? "Your account is muted, so chat is unavailable." : "Your account cannot post in chat right now.");
      return;
    }
    if (!body) {
      setNotice("Write a message before sending.");
      return;
    }

    const message = chatInsert(channel, user.id, body, messagesRef.current, replyId);
    if (!message || missingTarget) {
      setNotice("Please check your draft and the message you are replying to.");
      return;
    }
    sendingRef.current = true;
    setSending(true);
    try {
      const { error } = await supabase.from("community_messages").insert(message);
      if (error) {
        const friendly = chatError(error);
        if (friendly === "setup") setSetupRequired(true);
        else setNotice(friendly);
        if (replyId || error.code === "42501") await loadMessages();
      } else {
        setDraft("");
        setReplyId(null);
        atBottomRef.current = true;
        setNewMessageCount(0);
        await loadMessages();
      }
    } catch {
      setNotice("We couldn’t confirm delivery. Check the conversation before trying again.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  const removeMessage = useCallback((messageId: string) => {
    pendingRead.current?.abort();
    pendingRead.current = null;
    const next = messagesRef.current.filter(item => item.id !== messageId);
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const canUseQuestion = canPost && !replyId && questionDraft.trim().length > 0 && questionDraft.length <= 500;
  const prompt = room.channel === "fellowship" && starter ? (
    <DiscussionPrompt
      discussion={room.discussion}
      choice={room.choice}
      onChoice={room.onChoice}
      question={starter.question}
      invitation={starter.invitation}
      hasDraft={draft.length > 0}
      sending={sending}
      onUse={canUseQuestion ? insertQuestion : undefined}
    />
  ) : null;
  const login = !starter || starter.returnPath === "/community"
    ? "/login?next=/community" : { pathname: "/login", query: { next: starter.returnPath } };

  if (loading) return <>{prompt}<section aria-label={title} className="flex min-h-60 items-center justify-center rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">
    <span className="flex items-center gap-3 text-sm text-[var(--text-secondary)]"><Spinner label={"Loading " + title} /> Loading {title}…</span>
  </section></>;

  if (!user && channel !== "fellowship") return <p role="status">Sign in and join this group to read its conversation.</p>;

  if (!user) return <>{prompt}
    <section aria-labelledby={headingId} className="flex min-h-60 flex-col justify-center rounded-2xl border border-[var(--teal)]/20 bg-gradient-to-br from-[#263328] via-[var(--bg-secondary)] to-[#1d302f] px-5 py-6 sm:px-7">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-lg flex-[1_1_18rem]">
          <h2 id={headingId} className="flex items-center gap-3 text-2xl font-bold tracking-tight">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--teal)]/25 bg-[var(--teal-glow)] text-[var(--teal)]">#</span>
            Fellowship Chat
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">Sign in with Google to read members’ messages. You can follow along quietly or add the question above to an editable draft.</p>
          <p className="mt-2 text-sm leading-6 text-[var(--teal)]">Choosing a question or copying its link shares nothing in chat.</p>
        </div>
        <Link href={login} className="rounded-xl bg-[var(--accent)] px-5 py-3 text-center text-sm font-bold text-[#201b0c] transition hover:bg-[var(--accent-hover)]">Sign in to join the conversation</Link>
      </div>
    </section>
  </>;

  if (setupRequired) return <>{prompt}<section aria-labelledby={headingId} className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[var(--bg-secondary)] px-6 text-center">
    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-glow)] text-2xl text-[var(--accent-hover)]">#</span>
    <h2 id={headingId} className="mt-5 text-2xl font-bold">{title} is temporarily unavailable</h2>
    <p className="mt-3 max-w-md text-sm leading-6 text-[var(--text-secondary)]">Please check back later. In the meantime, you can <Link href="/testimonies" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">read testimonies from the community</Link>.</p>
  </section></>;

  const compact = channel !== "fellowship" && !messages.length;
  return <>{prompt}<section aria-labelledby={headingId} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)] shadow-[0_20px_60px_rgba(0,0,0,0.16)]">
    <div className="border-b border-white/[0.07] bg-gradient-to-r from-[var(--teal-glow)] to-transparent px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">{channel === "fellowship" ? "Community conversation" : channel.startsWith("study-") ? "Bible study conversation" : "Prayer group conversation"}</p>
          <h2 id={headingId} className="mt-1 text-xl font-bold tracking-tight">{title}</h2>
        </div>
        {live && !readError ? <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Live updates</span>
          : <button type="button" className="min-h-11 text-sm font-semibold text-[var(--teal)] hover:underline" onClick={() => void loadMessages()}>Refresh messages</button>}
      </div>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{channel === "fellowship" ? "Share encouragement or pray together." : "Group members and moderators can read this chat."} Leave names and private details out of prayer requests.</p>
      {room.channel !== "fellowship" && (
        <aside aria-label={channel.startsWith("study-") ? "Bible study question" : "Prayer group question"} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.055] p-4">
          <p id={channel + "-question"} className="min-w-0 flex-[1_1_18rem] font-serif text-lg leading-7 text-[var(--cream)]">{room.prompt}</p>
          {canUseQuestion && <div>
            <button type="button" aria-controls={inputId} aria-describedby={channel + "-question " + channel + "-draft-help"}
              disabled={Boolean(draft) || sending} onClick={insertQuestion}
              className="min-h-11 rounded-lg border border-[var(--teal)]/40 px-3 py-2 text-sm font-semibold text-[var(--teal)] hover:border-[var(--teal)] disabled:opacity-60">
              Use question
            </button>
            <p className="mt-1 text-xs text-[var(--text-secondary)]" id={channel + "-draft-help"}>{draft ? "Available with an empty draft." : "Edit it before sending."}</p>
          </div>}
        </aside>
      )}
    </div>

    <div className="relative">
      <div ref={messageViewportRef} onScroll={handleMessageScroll} className={`overflow-y-auto bg-black/[0.08] px-3 py-4 sm:px-5 ${compact ? "" : "h-[380px] sm:h-[430px]"}`} aria-live="polite">
      {channel === "fellowship" && <aside className="mb-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--text-muted)]">Pinned</span><h3 className="text-sm font-semibold text-white">Welcome to Fellowship Chat</h3></div><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Start with an encouraging hello, keep sensitive details private, and make room for everyone.</p><Link href="/community-guidelines" className="mt-2 inline-block text-xs font-semibold text-[var(--text-secondary)] underline decoration-white/15 underline-offset-2 hover:text-white">Read the community guidelines</Link></aside>}
      {readError ? <p role="status" className="p-5 text-sm text-[var(--text-secondary)]">We couldn’t load the conversation. Refresh messages to try again.</p>
        : <MessageHistory userId={user.id} channel={channel} canModerate={canModerate} messages={messages} supabase={supabase}
          onRemove={removeMessage} setNotice={setNotice} onReply={canPost && replies && !sending ? startReply : undefined} />}
      </div>
      {newMessageCount > 0 && <button type="button" onClick={jumpToLatest} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[var(--accent)]/30 bg-[var(--bg-primary)] px-4 py-2 text-xs font-bold text-[var(--accent-hover)] shadow-xl">{newMessageCount} new {newMessageCount === 1 ? "message" : "messages"} ↓</button>}
    </div>

    <form onSubmit={sendMessage} className="sticky bottom-0 z-10 mt-auto border-t border-white/[0.07] bg-[var(--bg-secondary)] p-4 sm:p-5">
      {restriction && <div className="mb-3 rounded-lg border border-amber-400/25 bg-amber-400/10 p-3 text-sm leading-6 text-amber-100"><p>{restriction.text}</p><Link href={restriction.href} className="mt-1 inline-block font-semibold text-amber-200 underline decoration-amber-200/40 underline-offset-2">{restriction.label}</Link></div>}
      {replyId && <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-l-2 border-[var(--teal)] bg-[var(--teal-glow)] px-3 py-1.5">
        <div role="status" id={channel + "-reply"} className="text-sm text-[var(--text-secondary)]">
          {target ? <OriginalMessage message={target} composing /> : "That message is no longer visible. Cancel the reply to keep editing your draft."}
        </div>
        <button type="button" disabled={sending} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4" onClick={() => {
          setReplyId(null);
          setNotice("");
          messageInputRef.current?.focus();
        }}>Cancel reply</button>
      </div>}
      <label htmlFor={inputId} className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">Message for {title}</label>
      <p role="status" className="sr-only">{draft && draft === questionDraft && "Question added to your draft. You can edit it before sending."}</p>
      <div className="flex items-end gap-2">
        <textarea ref={messageInputRef} id={inputId} aria-label={"Message for " + title} aria-describedby={replyId ? channel + "-reply " + helpId : helpId}
          value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => {
            if (enterSends && event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!event.repeat) event.currentTarget.form?.requestSubmit();
            }
          }}
          disabled={!canPost || sending} maxLength={500} rows={2}
          placeholder={!canPost ? "Chat is unavailable right now" : channel.startsWith("study-") ? "What did you notice in the passage?" : "Ask a question or share a thought…"}
          className="min-h-12 min-w-0 flex-1 resize-none scroll-mb-28 rounded-xl border border-white/[0.07] bg-black/15 px-4 py-3 text-[15px] leading-6 text-white transition-colors placeholder:text-[var(--text-muted)] hover:border-white/10 disabled:opacity-60 md:scroll-mb-5" />
        <button type="submit" disabled={!canPost || sending || !draft.trim() || missingTarget}
          className="inline-flex min-h-12 min-w-20 items-center justify-center rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50">
          {sending ? <Spinner label="Sending message" /> : "Send"}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span id={helpId}>{enterSends ? "Enter to send · Shift+Enter for a new line" : "Enter for a new line · Choose Send to post"}</span><span>{draft.length}/500</span>
      </div>
      {notice && <p role="status" className="mt-3 text-sm text-[var(--text-secondary)]">{notice}</p>}
    </form>
  </section></>;
}

function OriginalMessage({ message, composing = false }: { message: ChatMessage; composing?: boolean }) {
  const targetId = message.channel + "-message-" + message.id;
  function showOriginal() {
    const element = document.getElementById(targetId);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "center" });
  }
  return (
    <button type="button" aria-controls={targetId} onClick={showOriginal}
      className="inline-flex min-h-9 items-center gap-1 text-left text-xs font-semibold text-[var(--teal)] hover:underline">
      <span aria-hidden="true">↩</span>
      <span>{composing ? "Replying to" : "In reply to"} the message from {messageDayLabel(message.created_at)} at {messageTime.format(new Date(message.created_at))} · View original</span>
    </button>
  );
}

type MessageHistoryProps = {
  channel: ChatChannel;
  onReply?: (id: string) => void;
  userId: string;
  canModerate: boolean;
  messages: ChatMessage[];
  supabase: ReturnType<typeof createClient>;
  onRemove: (id: string) => void;
  setNotice: (text: string) => void;
};

// Keep typing in the composer independent of the message list, its timestamps
// and the per-message moderation UI.
const MessageHistory = memo(function MessageHistory({ channel, onReply, userId, canModerate, messages, supabase, onRemove, setNotice }: MessageHistoryProps) {
  const visible = new Map(messages.map(message => [message.id, message]));
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);
  const [pendingMessageAction, setPendingMessageAction] = useState<PendingMessageAction>(null);
  const [messageActionId, setMessageActionId] = useState<string | null>(null);

  async function deleteMessage(messageId: string) {
    setNotice("");
    setMessageActionId(messageId);
    const { error } = await supabase.from("community_messages").delete().eq("channel", channel).eq("id", messageId);
    if (error) setNotice("The message could not be deleted.");
    else onRemove(messageId);
    setPendingMessageAction(null);
    setMessageActionId(null);
  }

  async function hideMessage(messageId: string) {
    setNotice("");
    setMessageActionId(messageId);
    const { error } = await supabase.from("community_messages").update({ status: "hidden", updated_at: new Date().toISOString() }).eq("channel", channel).eq("id", messageId);
    if (error) setNotice("The message could not be hidden.");
    else onRemove(messageId);
    setPendingMessageAction(null);
    setMessageActionId(null);
  }

  async function submitReport(messageId: string) {
    setReporting(true);
    setNotice("");
    const reason = reportReason.trim();
    if (reason && reason.length < 3) {
      setNotice("Please use at least 3 characters for a report reason, or leave it blank.");
      setReporting(false);
      return;
    }
    const { error } = await supabase.from("community_message_reports").insert({
      message_id: messageId,
      reporter_id: userId,
      reason: reason || "No reason provided",
    });
    if (error) {
      setNotice(error.code === "23505" ? "You have already reported this message." : "The report could not be submitted.");
    } else {
      setNotice("Report submitted privately to the moderation team.");
      setReportTarget(null);
      setReportReason("");
    }
    setReporting(false);
  }

  return (
    <>
      {messages.length === 0 ? <div className="flex min-h-20 items-center justify-center"><p className="rounded-xl border border-dashed border-white/15 px-5 py-4 text-center text-sm text-[var(--text-muted)]">It’s quiet here. You’re welcome to check back later.</p></div> : messages.map((message, index) => {
        const name = memberName(message.profile);
        const original = message.reply_to ? visible.get(message.reply_to) : undefined;
        const ownMessage = message.author_id === userId;
        const showDay = index === 0 || messageDay(messages[index - 1].created_at) !== messageDay(message.created_at);
        return <div key={message.id}>{showDay && <div className="my-5 flex items-center gap-3" role="separator" aria-label={messageDayLabel(message.created_at)}><span className="h-px flex-1 bg-white/[0.07]" /><span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--text-muted)]">{messageDayLabel(message.created_at)}</span><span className="h-px flex-1 bg-white/[0.07]" /></div>}<article id={channel + "-message-" + message.id} tabIndex={-1} className="group flex gap-3 border-b border-white/[0.045] px-2 py-3.5 transition-colors last:border-b-0 hover:bg-white/[0.025]">
          <Link prefetch={false} href={`/members/${message.author_id}`} className="mt-0.5 shrink-0"><ProfileAvatar src={message.profile?.avatar_url} name={name} size="sm" /></Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><Link prefetch={false} href={`/members/${message.author_id}`} className="text-sm font-semibold text-white hover:underline">{name}</Link>{message.profile && message.profile.role !== "member" && <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${message.profile?.role === "admin" ? "bg-red-400/10 text-red-300" : "border border-white/10 text-[var(--text-secondary)]"}`}>{message.profile?.role}</span>}<time dateTime={message.created_at} className="text-[11px] text-[var(--text-muted)]">{messageTime.format(new Date(message.created_at))}</time></div>
            {original && <OriginalMessage message={original} />}
            <p className="mt-1.5 max-w-[72ch] whitespace-pre-wrap break-words text-[15px] leading-6 text-[var(--text-primary)]">{message.body}</p>
            {!ownMessage && onReply && <button type="button" aria-controls={channel + "-message"}
              aria-label={"Reply to the message from " + messageDayLabel(message.created_at) + " at " + messageTime.format(new Date(message.created_at))}
              onClick={() => onReply(message.id)} className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-[var(--teal)] hover:underline">
              <span aria-hidden="true">↩</span> Reply
            </button>}
            {pendingMessageAction?.messageId === message.id && <div role="alertdialog" aria-labelledby={`message-action-title-${message.id}`} aria-describedby={`message-action-description-${message.id}`} className="mt-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3"><p id={`message-action-title-${message.id}`} className="text-sm font-semibold text-white">{pendingMessageAction.kind === "delete" ? "Delete this message?" : "Hide this message?"}</p><p id={`message-action-description-${message.id}`} className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">{pendingMessageAction.kind === "delete" ? "This permanently removes your message and cannot be undone." : "The message will be removed from this chat. Moderation history is retained."}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void (pendingMessageAction.kind === "delete" ? deleteMessage(message.id) : hideMessage(message.id))} disabled={messageActionId !== null} className="inline-flex items-center gap-2 rounded-lg bg-red-400 px-3 py-2 text-xs font-bold text-black disabled:cursor-wait disabled:opacity-60">{messageActionId === message.id && <Spinner label="Updating message" />}{pendingMessageAction.kind === "delete" ? "Confirm delete" : "Confirm hide"}</button><button type="button" onClick={() => setPendingMessageAction(null)} disabled={messageActionId !== null} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/20 hover:text-white disabled:opacity-60">Cancel</button></div></div>}
            {reportTarget === message.id && <div className="mt-3 rounded-xl border border-red-400/20 bg-red-400/5 p-3"><label className="text-xs font-semibold">Report reason <span className="font-normal text-[var(--text-muted)]">(optional)</span><textarea value={reportReason} onChange={(event) => setReportReason(event.target.value)} maxLength={500} rows={2} placeholder="Briefly describe the concern..." className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm font-normal text-white" /></label><div className="mt-2 flex gap-2"><button type="button" onClick={() => void submitReport(message.id)} disabled={reporting} className="rounded-lg bg-red-400 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">{reporting ? "Submitting..." : "Submit report"}</button><button type="button" onClick={() => { setReportTarget(null); setReportReason(""); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">Cancel</button></div></div>}
          </div>
          <div className="flex shrink-0 items-start gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            {!ownMessage && <button type="button" aria-label="Report message" title="Report message" onClick={() => { setPendingMessageAction(null); setReportTarget(message.id); setReportReason(""); }} className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-red-400/10 hover:text-red-300"><ReportIcon className="h-4 w-4" /></button>}
            {ownMessage && <button type="button" aria-label="Delete message" title="Delete message" onClick={() => { setReportTarget(null); setPendingMessageAction({ messageId: message.id, kind: "delete" }); }} className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-red-400/10 hover:text-red-300"><TrashIcon /></button>}
            {canModerate && !ownMessage && <button type="button" aria-label="Hide message" title="Hide message" onClick={() => { setReportTarget(null); setPendingMessageAction({ messageId: message.id, kind: "hide" }); }} className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-red-400/10 hover:text-red-300"><TrashIcon /></button>}
          </div>
        </article></div>;
      })}
    </>
  );
});
