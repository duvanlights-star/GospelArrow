"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { categoryLabel } from "@/lib/data/categories";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type RevisionState = "none" | "requested" | "resubmitted";
type Submission = {
  id: string;
  title: string;
  description: string;
  type: string;
  category: string;
  status: string;
  created_at: string;
  youtube_video_id: string | null;
  revision_state: RevisionState;
  revision_request: string | null;
  revision_requested_at: string | null;
  revision_submitted_at: string | null;
};

const pageSize = 24;
const statusStyles: Record<string, string> = { pending: "bg-yellow-400/10 text-yellow-300", approved: "bg-green-400/10 text-green-300", rejected: "bg-red-400/10 text-red-300", hidden: "bg-white/10 text-[var(--text-secondary)]", reported: "bg-orange-400/10 text-orange-300" };

function submissionStatus(item: Submission) {
  if (item.status === "pending" && item.revision_state === "requested") return { label: "Changes requested", style: "bg-amber-400/10 text-amber-200" };
  if (item.status === "pending" && item.revision_state === "resubmitted") return { label: "Resubmitted", style: "bg-sky-400/10 text-sky-200" };
  return { label: item.status === "pending" ? "Pending review" : item.status, style: statusStyles[item.status] ?? statusStyles.hidden };
}

export function MySubmissions() {
  const [items, setItems] = useState<Submission[]>([]);
  const [authorId, setAuthorId] = useState("");
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, { title: string; description: string }>>({});

  async function loadPage(userId: string, offset: number, append: boolean) {
    const supabase = createClient();
    const { data, error } = await supabase.from("posts").select("id,title,description,type,category,status,created_at,youtube_video_id,revision_state,revision_request,revision_requested_at,revision_submitted_at").eq("author_id", userId).order("created_at", { ascending: false }).range(offset, offset + pageSize);
    if (error) {
      setMessage(error.message);
      return;
    }

    const rows = (data ?? []) as Submission[];
    const page = rows.slice(0, pageSize);
    setItems((current) => append ? [...current, ...page] : page);
    setHasMore(rows.length > pageSize);
    setNextOffset(offset + page.length);
    setEditValues((current) => {
      const next = { ...current };
      for (const item of page) next[item.id] ??= { title: item.title, description: item.description };
      return next;
    });
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setMessage("Please sign in to view your submissions.");
        setLoading(false);
        return;
      }
      setAuthorId(user.id);
      await loadPage(user.id, 0, false);
      if (!cancelled) setLoading(false);
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  async function loadMore() {
    if (!authorId || loadingMore) return;
    setLoadingMore(true);
    await loadPage(authorId, nextOffset, true);
    setLoadingMore(false);
  }

  function setEditValue(id: string, field: "title" | "description", value: string) {
    setEditValues((current) => ({ ...current, [id]: { ...(current[id] ?? { title: "", description: "" }), [field]: value } }));
  }

  async function resubmit(event: FormEvent<HTMLFormElement>, item: Submission) {
    event.preventDefault();
    const values = editValues[item.id] ?? { title: item.title, description: item.description };
    const title = values.title.trim();
    const description = values.description.trim();
    setMessage("");
    if (title.length < 8 || title.length > 100) {
      setMessage("The revised title must contain between 8 and 100 characters.");
      return;
    }
    if (description.length < 40 || description.length > 5000) {
      setMessage("The revised description must contain between 40 and 5000 characters.");
      return;
    }

    setSavingId(item.id);
    const { error } = await createClient().rpc("resubmit_post_revision", { target_post_id: item.id, next_title: title, next_description: description });
    if (error) setMessage(error.message);
    else {
      setItems((current) => current.map((submission) => submission.id === item.id ? { ...submission, title, description, revision_state: "resubmitted", revision_submitted_at: new Date().toISOString() } : submission));
      setMessage("Your changes were saved and the post is back in the moderation queue.");
    }
    setSavingId(null);
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-[var(--text-secondary)]"><Spinner label="Loading your submissions" /> Loading your submissions...</div>;
  if (message && items.length === 0) return <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-6 text-sm text-red-300">{message}</div>;
  if (items.length === 0) return <div className="rounded-xl border border-dashed border-white/15 bg-[var(--bg-secondary)] p-10 text-center"><p className="font-semibold">You have not submitted anything yet.</p><p className="mt-2 text-sm text-[var(--text-secondary)]">Use the + button to share a talent or testimony.</p></div>;

  return <>
    {message && <p role="status" className="mb-4 rounded-lg border border-white/10 bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-secondary)]">{message}</p>}
    <div className="space-y-4">{items.map((item) => {
      const status = submissionStatus(item);
      const values = editValues[item.id] ?? { title: item.title, description: item.description };
      const needsRevision = item.status === "pending" && item.revision_state === "requested";
      return <article id={`submission-${item.id}`} key={item.id} className={`scroll-mt-24 rounded-xl border bg-[var(--bg-secondary)] p-5 ${needsRevision ? "border-amber-400/35" : "border-white/10"}`}>
        <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide text-[var(--accent)]"><span>{item.type}</span><span>·</span><span>{categoryLabel(item.category)}</span></div><h2 className="mt-1 text-lg font-bold">{item.title}</h2><p className="mt-1 text-xs text-[var(--text-muted)]">Submitted {new Date(item.created_at).toLocaleDateString()} {item.youtube_video_id ? "· YouTube video attached" : "· Written story"}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${status.style}`}>{status.label}</span></div>
        {item.status === "pending" && item.revision_state === "resubmitted" && <div className="mt-4 rounded-lg border border-sky-400/20 bg-sky-400/5 p-4 text-sm text-sky-100"><p className="font-semibold">Back in the review queue</p><p className="mt-1 text-sky-100/75">Your revised post is waiting for a moderator. No further action is needed right now.</p>{item.revision_request && <p className="mt-3 border-l-2 border-sky-300/40 pl-3 text-[var(--text-secondary)]">Previous request: {item.revision_request}</p>}</div>}
        {needsRevision && <form onSubmit={(event) => void resubmit(event, item)} className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 md:p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-200">Moderator requested an update</p>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-amber-50">{item.revision_request}</p>
          <p className="mt-2 text-xs text-amber-100/70">Requested {item.revision_requested_at ? new Date(item.revision_requested_at).toLocaleDateString() : "recently"}. Update the post below, then send it back for review.</p>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">Revised title<input required minLength={8} maxLength={100} value={values.title} onChange={(event) => setEditValue(item.id, "title", event.target.value)} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white" /><span className="text-right text-xs font-normal text-[var(--text-muted)]">{values.title.length}/100</span></label>
            <label className="grid gap-2 text-sm font-semibold">Revised description<textarea required minLength={40} maxLength={5000} rows={7} value={values.description} onChange={(event) => setEditValue(item.id, "description", event.target.value)} className="resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white" /><span className="flex justify-between text-xs font-normal text-[var(--text-muted)]"><Link href="/posting-guide" className="text-[var(--accent-hover)] hover:underline">Review the posting guide</Link><span>{values.description.length}/5000</span></span></label>
            <button type="submit" disabled={savingId !== null} className="inline-flex w-fit items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black disabled:cursor-wait disabled:opacity-60">{savingId === item.id && <Spinner label="Resubmitting post" />}{savingId === item.id ? "Resubmitting..." : "Save and resubmit"}</button>
          </div>
        </form>}
      </article>;
    })}</div>
    {hasMore && <div className="mt-6 flex justify-center"><button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-hover)] transition hover:bg-[var(--accent-glow)] disabled:cursor-wait disabled:opacity-60">{loadingMore && <Spinner label="Loading more submissions" />} {loadingMore ? "Loading..." : "Load more submissions"}</button></div>}
  </>;
}
