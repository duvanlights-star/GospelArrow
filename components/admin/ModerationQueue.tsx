"use client";

import { useEffect, useState } from "react";
import { categoryLabel } from "@/lib/data/categories";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type Post = { id: string; title: string; type: string; category: string; status: string; created_at: string; description: string; revision_state: "none" | "requested" | "resubmitted"; revision_request: string | null; revision_submitted_at: string | null };
type ReportTarget = { title?: string; type?: string; description?: string; body?: string; status?: string; reporting_locked?: boolean };
type Report = {
  id: string;
  post_id: string | null;
  comment_id: string | null;
  reason: string | null;
  moderator_reason: string | null;
  status: string;
  created_at: string;
  reviewed_at: string | null;
  posts?: ReportTarget | ReportTarget[];
  comments?: ReportTarget | ReportTarget[];
};
type QueueTab = "submissions" | "post-reports" | "comment-reports" | "all-reports" | "resolved-reports";
type ReportAction = "reviewed" | "dismissed" | "hide-post" | "delete-post" | "delete-comment" | "unlock-reporting" | "reopen-report" | "restore-post" | "clear-outcome";
const queuePageSize = 10;

function QueuePager({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (nextPage: number) => void }) {
  if (pageCount <= 1) return null;
  return <nav aria-label="Moderation queue pages" className="mt-6 flex items-center justify-center gap-3"><button type="button" onClick={() => onChange(page - 1)} disabled={page === 0} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-40">Previous</button><span className="text-xs text-[var(--text-muted)]">Page {page + 1} of {pageCount}</span><button type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount - 1} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-40">Next</button></nav>;
}

function first<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function ModerationQueue({ canReviewSubmissions }: { canReviewSubmissions: boolean }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [resolvedReports, setResolvedReports] = useState<Report[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [postActionId, setPostActionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<QueueTab>(canReviewSubmissions ? "submissions" : "post-reports");
  const [queuePage, setQueuePage] = useState(0);
  const [actionReasons, setActionReasons] = useState<Record<string, string>>({});
  const [revisionReasons, setRevisionReasons] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    const supabase = createClient();
    const [postResult, reportResult, resolvedResult] = await Promise.all([
      supabase.from("posts").select("id,title,type,category,status,created_at,description,revision_state,revision_request,revision_submitted_at").eq("status", "pending").order("created_at", { ascending: false }).limit(100),
      supabase.from("reports").select("id,post_id,comment_id,reason,moderator_reason,status,created_at,reviewed_at,posts(title,type,description,status,reporting_locked),comments(body,status,reporting_locked)").eq("status", "open").order("created_at", { ascending: false }).limit(100),
      supabase.from("reports").select("id,post_id,comment_id,reason,moderator_reason,status,created_at,reviewed_at,posts(title,type,description,status,reporting_locked),comments(body,status,reporting_locked)").in("status", ["reviewed", "dismissed"]).order("reviewed_at", { ascending: false }).limit(100),
    ]);
    if (postResult.error) setMessage(`Could not load submissions: ${postResult.error.message}`);
    if (reportResult.error || resolvedResult.error) setMessage(`Could not load reports: ${(reportResult.error ?? resolvedResult.error)?.message}`);
    setPosts(((postResult.data as Post[] | null) ?? []).filter((post) => post.status !== "pending" || post.revision_state !== "requested"));
    setReports((reportResult.data as Report[] | null) ?? []);
    setResolvedReports((resolvedResult.data as Report[] | null) ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function updatePost(id: string, status: "approved" | "rejected") {
    setPostActionId(id);
    if (status === "approved") {
      const response = await fetch(`/api/admin/posts/${id}/approve`, { method: "POST" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) setMessage(result.error ?? "The post could not be approved.");
      else {
        setMessage(result.warning ?? "Post approved.");
        setPosts((current) => current.filter((post) => post.id !== id));
      }
    } else {
      const { error } = await createClient().from("posts").update({ status, revision_state: "none" }).eq("id", id);
      if (error) setMessage(error.message);
      else {
        setMessage(`Post ${status}.`);
        setPosts((current) => current.filter((post) => post.id !== id));
      }
    }
    setPostActionId(null);
  }

  async function requestChanges(post: Post) {
    const reason = revisionReasons[post.id]?.trim() ?? "";
    if (reason.length < 10) {
      setMessage("Please explain the requested change in at least 10 characters.");
      return;
    }
    setPostActionId(post.id);
    const { error } = await createClient().rpc("request_post_revision", { target_post_id: post.id, request_text: reason });
    if (error) setMessage(error.message);
    else {
      setMessage("Changes requested. The author was notified and can revise the pending post from My submissions.");
      setPosts((current) => current.filter((item) => item.id !== post.id));
      setRevisionReasons((current) => { const next = { ...current }; delete next[post.id]; return next; });
    }
    setPostActionId(null);
  }

  function reasonFor(report: Report) {
    return actionReasons[report.id]?.trim() || null;
  }

  function setReportReason(reportId: string, value: string) {
    setActionReasons((current) => ({ ...current, [reportId]: value }));
  }

  async function reviewReport(report: Report, action: ReportAction) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const reason = reasonFor(report);
    if ((action === "delete-post" || action === "delete-comment") && !window.confirm(action === "delete-post" ? "Delete this post permanently? Its comments, reactions, and reports will also be removed." : "Delete this comment permanently?")) return;
    if (action === "clear-outcome" && !window.confirm("Clear the current report outcome? The audit log will retain the previous action.")) return;
    setActionLoading(true);
    try {
      if (action === "reviewed") {
        if (report.post_id) {
          const { data, error } = await supabase.from("posts").update({ reporting_locked: true }).eq("id", report.post_id).select("id").maybeSingle();
          if (error) { setMessage("Could not update reporting for this post. Please refresh and try again."); return; }
          if (!data) { setMessage("Could not update reporting for this post. Please refresh and try again."); return; }
        }
        if (report.comment_id) {
          const { data, error } = await supabase.from("comments").update({ reporting_locked: true }).eq("id", report.comment_id).select("id").maybeSingle();
          if (error) { setMessage("Could not update reporting for this comment. Please refresh and try again."); return; }
          if (!data) { setMessage("Could not update reporting for this comment. Please refresh and try again."); return; }
        }
      }
      if (action === "unlock-reporting" || action === "reopen-report") {
        if (report.post_id) {
          const { error } = await supabase.from("posts").update({ reporting_locked: false }).eq("id", report.post_id);
          if (error) { setMessage(`Could not unlock reporting for this post: ${error.message}`); return; }
        }
        if (report.comment_id) {
          const { error } = await supabase.from("comments").update({ reporting_locked: false }).eq("id", report.comment_id);
          if (error) { setMessage(`Could not unlock reporting for this comment: ${error.message}`); return; }
        }
      }
      if (action === "hide-post" && report.post_id) {
        const { error } = await supabase.from("posts").update({ status: "hidden" }).eq("id", report.post_id);
        if (error) { setMessage(error.message); return; }
      }
      if (action === "restore-post" && report.post_id) {
        const { error } = await supabase.from("posts").update({ status: "approved" }).eq("id", report.post_id);
        if (error) { setMessage(`Could not restore the post: ${error.message}`); return; }
      }
      if (action === "delete-post" && report.post_id) {
        const { data, error } = await supabase.from("posts").delete().eq("id", report.post_id).select("id").maybeSingle();
        if (error) { setMessage(error.message); return; }
        if (!data) { setMessage("The post could not be deleted. Please refresh and try again."); return; }
      }
      if (action === "delete-comment" && report.comment_id) {
        const { data, error } = await supabase.from("comments").delete().eq("id", report.comment_id).select("id").maybeSingle();
        if (error) { setMessage(error.message); return; }
        if (!data) { setMessage("The comment could not be deleted. Please refresh and try again."); return; }
      }

      const isReopening = action === "reopen-report";
      const isClearingOutcome = action === "clear-outcome";
      const nextStatus = isReopening || isClearingOutcome ? (isClearingOutcome ? report.status : "open") : action === "dismissed" ? "dismissed" : "reviewed";
      const reportUpdate = isClearingOutcome
        ? { reviewed_by: null, reviewed_at: null, moderator_reason: null }
        : isReopening
          ? { status: nextStatus, reviewed_by: null, reviewed_at: null, moderator_reason: reason }
          : { status: nextStatus, reviewed_by: user?.id ?? null, reviewed_at: new Date().toISOString(), moderator_reason: reason };
      const { error } = await supabase.from("reports").update(reportUpdate).eq("id", report.id);
      if (error) { setMessage("Could not save the moderation outcome. Please refresh and try again."); return; }

      const actionMessage = action === "dismissed" ? "Report dismissed." : action === "delete-post" ? "Post deleted permanently." : action === "delete-comment" ? "Comment deleted and report closed." : action === "unlock-reporting" ? "Reporting unlocked." : action === "reopen-report" ? "Report reopened and reporting unlocked." : action === "restore-post" ? "Hidden post restored." : action === "clear-outcome" ? "Current outcome cleared; audit history retained." : "Report reviewed.";
      setMessage(actionMessage);
      setActionReasons((current) => { const next = { ...current }; delete next[report.id]; return next; });
      if (isReopening) {
        setReports((current) => [...current, { ...report, status: "open", reviewed_at: null, moderator_reason: reason }]);
        setResolvedReports((current) => current.filter((item) => item.id !== report.id));
      } else if (isClearingOutcome) {
        setResolvedReports((current) => current.map((item) => item.id === report.id ? { ...item, reviewed_at: null, moderator_reason: null } : item));
      } else if (action === "unlock-reporting") {
        setResolvedReports((current) => current.map((item) => item.id === report.id ? { ...item, moderator_reason: reason, posts: item.posts && { ...first(item.posts), reporting_locked: false }, comments: item.comments && { ...first(item.comments), reporting_locked: false } } : item));
      } else {
        setReports((current) => current.filter((item) => item.id !== report.id));
        setResolvedReports((current) => [...current, { ...report, status: nextStatus, reviewed_at: new Date().toISOString(), moderator_reason: reason }]);
      }
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-[var(--text-secondary)]"><Spinner label="Loading moderation queue" /> Loading moderation queue...</div>;

  const postReports = reports.filter((report) => report.post_id !== null);
  const commentReports = reports.filter((report) => report.comment_id !== null);
  const visibleReports = activeTab === "post-reports" ? postReports : activeTab === "comment-reports" ? commentReports : reports;
  const tabs: { id: QueueTab; label: string; count: number }[] = [
    ...(canReviewSubmissions ? [{ id: "submissions" as const, label: "Pending submissions", count: posts.length }] : []),
    { id: "post-reports", label: "Post reports", count: postReports.length },
    { id: "comment-reports", label: "Comment reports", count: commentReports.length },
    { id: "all-reports", label: "All reports", count: reports.length },
    { id: "resolved-reports", label: "Resolved reports", count: resolvedReports.length },
  ];
  const activeQueueLength = activeTab === "submissions" ? posts.length : activeTab === "resolved-reports" ? resolvedReports.length : visibleReports.length;
  const queuePageCount = Math.max(1, Math.ceil(activeQueueLength / queuePageSize));
  const safeQueuePage = Math.min(queuePage, queuePageCount - 1);
  const pagePosts = posts.slice(safeQueuePage * queuePageSize, (safeQueuePage + 1) * queuePageSize);
  const pageResolvedReports = resolvedReports.slice(safeQueuePage * queuePageSize, (safeQueuePage + 1) * queuePageSize);
  const pageVisibleReports = visibleReports.slice(safeQueuePage * queuePageSize, (safeQueuePage + 1) * queuePageSize);

  function renderReasonField(report: Report) {
    return <label className="mt-4 block text-xs font-semibold text-[var(--text-secondary)]">Moderator action reason <span className="font-normal text-[var(--text-muted)]">(optional)</span><textarea value={actionReasons[report.id] ?? ""} onChange={(event) => setReportReason(report.id, event.target.value)} maxLength={1000} rows={2} placeholder="Add context for this moderation decision..." className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm font-normal text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]" /></label>;
  }

  function renderOpenReport(report: Report) {
    const post = first(report.posts);
    const comment = first(report.comments);
    const targetName = post && "title" in post ? post.title : "Reported comment";
    return <article key={report.id} className="rounded-xl border border-red-400/20 bg-red-400/5 p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-red-300">{report.post_id ? "Post report" : "Comment report"}</p><h2 className="mt-2 text-lg font-bold">{targetName}</h2>{post && "description" in post && <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{post.description}</p>}{comment && "body" in comment && <p className="mt-2 rounded-lg bg-black/20 p-3 text-sm leading-6 text-[var(--text-secondary)]">{comment.body}</p>}</div><time className="text-xs text-[var(--text-muted)]">{new Date(report.created_at).toLocaleDateString()}</time></div><p className="mt-4 border-l-2 border-red-300/60 pl-3 text-sm text-red-100">Reason: {report.reason || "No reason provided."}</p>{renderReasonField(report)}<div className="mt-5 flex flex-wrap gap-2"><button type="button" title="Keep the content visible and stop future reports for it" onClick={() => reviewReport(report, "reviewed")} className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black">Mark reviewed</button>{report.post_id && <><button type="button" title="Remove this post from public view" onClick={() => reviewReport(report, "hide-post")} className="rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300">Hide post</button><button type="button" title="Permanently remove this post and its related content" onClick={() => reviewReport(report, "delete-post")} className="rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300">Delete post</button></>}{report.comment_id && <button type="button" title="Permanently remove this comment" onClick={() => reviewReport(report, "delete-comment")} className="rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300">Delete comment</button>}<button type="button" title="Close this report without changing the content" onClick={() => reviewReport(report, "dismissed")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">Dismiss</button></div></article>;
  }

  function renderResolvedReport(report: Report) {
    const post = first(report.posts);
    const comment = first(report.comments);
    const targetName = post && "title" in post ? post.title : "Reported comment";
    const reportingLocked = Boolean((post ?? comment)?.reporting_locked);
    return <article key={report.id} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5"><div className="flex flex-wrap justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">{report.post_id ? "Post report" : "Comment report"}</p><span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{report.status}</span></div><h2 className="mt-2 text-lg font-bold">{targetName}</h2>{post && "description" in post && <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{post.description}</p>}{comment && "body" in comment && <p className="mt-2 rounded-lg bg-black/20 p-3 text-sm leading-6 text-[var(--text-secondary)]">{comment.body}</p>}</div><time className="text-xs text-[var(--text-muted)]">{report.reviewed_at ? `Reviewed ${new Date(report.reviewed_at).toLocaleDateString()}` : "Outcome cleared"}</time></div><p className="mt-4 border-l-2 border-white/20 pl-3 text-sm text-[var(--text-secondary)]">Original report: {report.reason || "No reason provided."}</p>{report.moderator_reason && <p className="mt-3 border-l-2 border-[var(--accent)] pl-3 text-sm text-[var(--text-secondary)]">Moderator reason: {report.moderator_reason}</p>}{renderReasonField(report)}<div className="mt-5 flex flex-wrap gap-2"><button type="button" title="Reopen this report for review and allow future reports" onClick={() => reviewReport(report, "reopen-report")} className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black">Reopen report</button>{reportingLocked && <button type="button" title="Allow new reports without reopening this report" onClick={() => reviewReport(report, "unlock-reporting")} className="rounded-lg border border-[var(--accent)] px-3 py-2 text-xs font-bold text-[var(--accent-hover)]">Unlock reporting</button>}{report.post_id && post?.status === "hidden" && <button type="button" title="Restore this hidden post to the approved community feed" onClick={() => reviewReport(report, "restore-post")} className="rounded-lg border border-emerald-400/40 px-3 py-2 text-xs font-bold text-emerald-300">Restore post</button>}<button type="button" title="Remove the current outcome fields while retaining the audit log" onClick={() => reviewReport(report, "clear-outcome")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">Clear outcome history</button></div></article>;
  }

  return <div className="space-y-8">
    {message && <p role="status" className="rounded-lg border border-white/10 bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-secondary)]">{message}</p>}
    {actionLoading && <p role="status" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><Spinner label="Updating moderation" /> Updating moderation...</p>}
    <div role="tablist" aria-label="Moderation queues" className="flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
      {tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => { setActiveTab(tab.id); setQueuePage(0); }} className={`whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition ${activeTab === tab.id ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "border-white/10 text-[var(--text-secondary)] hover:border-white/25 hover:text-white"}`}>{tab.label} <span className="ml-1 opacity-70">{tab.count}</span></button>)}
      <button type="button" onClick={load} disabled={loading || actionLoading} className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white disabled:opacity-60">↻ Refresh</button>
    </div>

    {activeTab === "submissions" && <section><div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Member submissions</p><h3 className="mt-1 text-xl font-bold">Pending content</h3><p className="mt-2 text-sm text-[var(--text-muted)]">Approve strong submissions, request a specific improvement, or reject content that should not be published. Approved posts are not part of this quality-review queue.</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-muted)]">{posts.length}</span></div>{posts.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-secondary)]">No submissions are waiting for review.</div> : <div className="space-y-4">{pagePosts.map((post) => <article key={post.id} className={`rounded-xl border bg-[var(--bg-secondary)] p-5 ${post.revision_state === "resubmitted" ? "border-sky-400/30" : "border-white/10"}`}><div className="flex flex-wrap justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-[var(--accent)]"><span>{post.type} · {categoryLabel(post.category)} · {post.status}</span>{post.revision_state === "resubmitted" && <span className="rounded-full bg-sky-400/10 px-2 py-1 font-bold text-sky-200">Resubmitted</span>}</div><h2 className="mt-2 text-xl font-bold">{post.title}</h2><p className="mt-2 whitespace-pre-line text-sm leading-6 text-[var(--text-secondary)]">{post.description}</p>{post.revision_state === "resubmitted" && post.revision_request && <p className="mt-4 border-l-2 border-sky-300/40 pl-3 text-sm text-[var(--text-secondary)]">Previous request: {post.revision_request}</p>}</div><time className="text-xs text-[var(--text-muted)]">{post.revision_submitted_at ? `Resubmitted ${new Date(post.revision_submitted_at).toLocaleDateString()}` : new Date(post.created_at).toLocaleDateString()}</time></div><label className="mt-5 block text-xs font-semibold text-[var(--text-secondary)]">Request changes <span className="font-normal text-[var(--text-muted)]">(tell the author exactly what to improve)</span><textarea value={revisionReasons[post.id] ?? ""} onChange={(event) => setRevisionReasons((current) => ({ ...current, [post.id]: event.target.value }))} minLength={10} maxLength={1000} rows={2} placeholder="For example: Please explain when this happened and how it encouraged your faith." className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm font-normal text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]" /></label><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => updatePost(post.id, "approved")} disabled={postActionId !== null} className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">{postActionId === post.id && <Spinner label="Updating post" />}Approve</button><button type="button" onClick={() => void requestChanges(post)} disabled={postActionId !== null} className="inline-flex items-center gap-2 rounded-lg border border-amber-400/40 px-3 py-2 text-xs font-bold text-amber-200 disabled:opacity-60">{postActionId === post.id && <Spinner label="Requesting changes" />}Request changes</button><button type="button" onClick={() => updatePost(post.id, "rejected")} disabled={postActionId !== null} className="inline-flex items-center gap-2 rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300 disabled:opacity-60">{postActionId === post.id && <Spinner label="Rejecting post" />}Reject</button></div></article>)}</div>}</section>}

    {activeTab === "resolved-reports" && <section><div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Reversible moderation</p><h3 className="mt-1 text-xl font-bold">Resolved reports</h3><p className="mt-2 text-sm text-[var(--text-muted)]">Reopen reports, unlock reporting, restore hidden posts, or clear the current outcome. Audit history is retained.</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-muted)]">{resolvedReports.length}</span></div>{resolvedReports.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-secondary)]">No resolved reports.</div> : <div className="space-y-4">{pageResolvedReports.map(renderResolvedReport)}</div>}</section>}

    {activeTab !== "submissions" && activeTab !== "resolved-reports" && <section><div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">Community safety</p><h3 className="mt-1 text-xl font-bold">{activeTab === "post-reports" ? "Post reports" : activeTab === "comment-reports" ? "Comment reports" : "All open reports"}</h3></div><span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1 text-xs text-red-300">{visibleReports.length}</span></div>{visibleReports.length === 0 ? <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-secondary)]">No open reports in this queue.</div> : <div className="space-y-4">{pageVisibleReports.map(renderOpenReport)}</div>}</section>}
    <QueuePager page={safeQueuePage} pageCount={queuePageCount} onChange={setQueuePage} />
  </div>;
}
