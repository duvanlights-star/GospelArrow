"use client";

import Link from "next/link";
import { PostTime } from "@/components/posts/PostTime";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";
import { defaultSiteSettings } from "@/lib/site-settings";
import { PencilIcon, ReportIcon, TrashIcon } from "@/components/ui/Icons";

type CommentProfile = { id: string; display_name: string | null; avatar_url: string | null; role: "member" | "moderator" | "admin" };
type Comment = {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
  reporting_locked?: boolean;
  profiles?: CommentProfile | CommentProfile[] | null;
};
const commentsPageSize = 50;

function profileName(profile: Comment["profiles"]) {
  const value = Array.isArray(profile) ? profile[0] : profile;
  return value?.display_name || "Community member";
}

function profileValue(profile: Comment["profiles"]) {
  return Array.isArray(profile) ? profile[0] : profile;
}

export function PostInteractions({ postId, returnPath }: { postId: string; returnPath: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [deletingComment, setDeletingComment] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [reportTarget, setReportTarget] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [canModerate, setCanModerate] = useState(false);
  const [commentsEnabled, setCommentsEnabled] = useState(defaultSiteSettings.comments_enabled);
  const [commentsOffset, setCommentsOffset] = useState(0);
  const [hasMoreComments, setHasMoreComments] = useState(false);
  const [loadingMoreComments, setLoadingMoreComments] = useState(false);
  const supabase = createClient();

  async function loadInteractions(offset = 0, append = false) {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id ?? null);
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      setCanModerate(profile?.role === "admin" || profile?.role === "moderator");
    } else {
      setCanModerate(false);
    }

    const [commentResult, settingsResult] = await Promise.all([
      supabase.from("comments").select("id,author_id,body,created_at,reporting_locked").eq("post_id", postId).order("created_at", { ascending: true }).range(offset, offset + commentsPageSize),
      supabase.from("site_settings").select("comments_enabled,reactions_enabled").eq("id", 1).maybeSingle(),
    ]);
    if (commentResult.error) setNotice("Comments are temporarily unavailable. Please refresh shortly.");
    if (settingsResult.data) {
      setCommentsEnabled(settingsResult.data.comments_enabled);
    }
    const fetchedComments = (commentResult.data as Omit<Comment, "profiles">[] | null) ?? [];
    const commentRows = fetchedComments.slice(0, commentsPageSize);
    const commentAuthorIds = [...new Set(commentRows.map((item) => item.author_id))];
    let commentProfiles: CommentProfile[] = [];
    if (commentAuthorIds.length > 0) {
      const { data: profileRows, error: profileError } = await supabase.from("public_profiles").select("id,display_name,avatar_url,role").in("id", commentAuthorIds);
      if (profileError) setNotice("Comment authors could not be loaded. Please refresh shortly.");
      commentProfiles = (profileRows as (CommentProfile & { id: string })[] | null) ?? [];
    }
    const commentProfileById = new Map(commentProfiles.map((profile) => [profile.id, profile]));
    const nextComments = commentRows.map((item) => ({ ...item, profiles: commentProfileById.get(item.author_id) ?? null }));
    setComments((current) => append ? [...current, ...nextComments.filter((item) => !current.some((existing) => existing.id === item.id))] : nextComments);
    setCommentsOffset(offset + nextComments.length);
    setHasMoreComments(fetchedComments.length > commentsPageSize);
  }

  useEffect(() => {
    void loadInteractions();
    // The post ID is the only value that changes the requested data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  async function addComment() {
    setNotice("");
    if (!commentsEnabled) {
      setNotice("Comments are currently disabled.");
      return;
    }
    const text = comment.trim();
    if (!text) {
      setNotice("Write a comment before posting.");
      return;
    }

    setCommentLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setNotice("Please sign in to comment.");
      setCommentLoading(false);
      return;
    }

    if (user.id !== currentUserId) {
      setCommentLoading(false);
      setNotice("Your account changed. Reload the page before commenting.");
      return;
    }
    const { error } = await supabase.from("comments").insert({ post_id: postId, author_id: user.id, body: text });
    if (error) {
      const message = error.message.toLowerCase();
      setNotice(message.includes("duplicate_comment") ? "You have already posted this comment." : message.includes("comment_post_rate_limit") ? "You have reached the comment limit for this post. Please try again later." : message.includes("comment_rate_limit") ? "You have reached the comment limit. Please try again later." : "Your comment could not be posted. Please try again.");
    } else {
      setComment("");
      setNotice("Comment posted.");
      await loadInteractions();
    }
    setCommentLoading(false);
  }

  async function loadMoreComments() {
    if (loadingMoreComments || !hasMoreComments) return;
    setLoadingMoreComments(true);
    await loadInteractions(commentsOffset, true);
    setLoadingMoreComments(false);
  }

  function startEdit(item: Comment) {
    setEditingComment(item.id);
    setEditText(item.body);
    setNotice("");
  }

  async function saveEdit() {
    const text = editText.trim();
    if (!editingComment || !currentUserId || !text) {
      setNotice("Write something before saving.");
      return;
    }
    setEditLoading(true);
    setNotice("");
    const { data, error } = await supabase.from("comments").update({ body: text }).eq("id", editingComment).eq("author_id", currentUserId).select("id").maybeSingle();
    if (error) {
      setNotice("Your comment could not be updated. Please try again.");
    } else if (!data) {
      setNotice("We could not update this comment. Please refresh and try again.");
    } else {
      setComments((current) => current.map((item) => item.id === editingComment ? { ...item, body: text } : item));
      setEditingComment(null);
      setEditText("");
      setNotice("Comment updated.");
    }
    setEditLoading(false);
  }

  async function deleteComment(commentId: string) {
    if (!window.confirm("Delete this comment? This cannot be undone.")) return;
    setNotice("");
    setDeletingComment(commentId);
    const { data, error } = await supabase.from("comments").delete().eq("id", commentId).select("id").maybeSingle();
    if (error) {
      setNotice("Your comment could not be deleted. Please try again.");
    } else if (!data) {
      setNotice("We could not delete this comment. Please refresh and try again.");
    } else {
      setComments((current) => current.filter((item) => item.id !== commentId));
      setNotice("Comment deleted.");
    }
    setDeletingComment(null);
  }

  async function submitReport(target: "post" | string) {
    const reason = reportReason.trim();
    setReportLoading(true);
    setNotice("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setNotice("Please sign in to report content.");
      setReportLoading(false);
      return;
    }
    const { error } = await supabase.from("reports").insert({
      post_id: target === "post" ? postId : null,
      comment_id: target === "post" ? null : target,
      reporter_id: user.id,
      // Older versions of the reports table required a three-character reason.
      // The UI still allows an empty reason, while this fallback keeps those
      // existing projects compatible until report-moderation.sql is applied.
      reason: reason || "No reason provided",
    });
    if (error) {
      const message = error.message.toLowerCase();
      setNotice(message.includes("report_already_open") ? "This content already has an open report." : message.includes("report_duplicate") ? "You have already reported this content recently." : message.includes("report_rate_limit") ? "You have reached the report limit. Please try again later." : "Your report could not be submitted. Please try again.");
    }
    else {
      setReportTarget(null);
      setReportReason("");
      setNotice("Report submitted for review.");
    }
    setReportLoading(false);
  }

  return <section className="mt-4 pt-2">
    <div className="mt-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Encouragement <span className="text-sm font-normal text-[var(--text-muted)]">({comments.length})</span></h2>
      </div>
      {comments.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-white/15 p-5 text-sm text-[var(--text-muted)]">Be the first to leave an encouraging word.</p> : <div className="mt-3 space-y-3">{comments.map((item) => {
        const canEdit = item.author_id === currentUserId;
        const canDelete = canEdit || canModerate;
        const isEditing = editingComment === item.id;
        return <article key={item.id} className="rounded-xl border border-white/10 bg-black/10 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2"><Link href={`/members/${item.author_id}`} className="text-sm font-semibold transition hover:text-[var(--accent-hover)]">{profileName(item.profiles)}</Link>{profileValue(item.profiles)?.role && <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${profileValue(item.profiles)?.role === "admin" ? "bg-red-400/10 text-red-300" : profileValue(item.profiles)?.role === "moderator" ? "bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "bg-white/5 text-[var(--text-muted)]"}`}>{profileValue(item.profiles)?.role}</span>}</div>
            <div className="flex items-center gap-3">
              <PostTime className="text-xs text-[var(--text-muted)]" value={item.created_at} />
              {canEdit && <button type="button" aria-label="Edit comment" title="Edit comment" onClick={() => startEdit(item)} disabled={isEditing || deletingComment !== null} className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--accent-glow)] hover:text-[var(--accent-hover)] disabled:opacity-50"><PencilIcon /></button>}
              {!item.reporting_locked && <button type="button" aria-label="Report comment" title="Report comment" onClick={() => setReportTarget(item.id)} disabled={isEditing} className="rounded-md p-1 text-[var(--text-muted)] transition hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"><ReportIcon /></button>}
              {canDelete && <button type="button" aria-label="Delete comment" title="Delete comment" onClick={() => deleteComment(item.id)} disabled={deletingComment !== null || isEditing} className="rounded-md p-1 text-[var(--text-muted)] hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"><TrashIcon /></button>}
            </div>
          </div>
          {isEditing ? <div className="mt-3"><textarea value={editText} onChange={(event) => setEditText(event.target.value)} maxLength={2000} rows={4} className="w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm text-white" /><div className="mt-3 flex gap-2"><button type="button" aria-label="Submit edited comment" title="Submit edited comment" onClick={saveEdit} disabled={editLoading} className="inline-flex min-w-24 items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black disabled:opacity-60">{editLoading ? <><Spinner label="Submitting edit" /> Submitting...</> : "Submit"}</button><button type="button" aria-label="Cancel editing" title="Cancel editing" onClick={() => { setEditingComment(null); setEditText(""); }} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-[var(--text-secondary)]">Cancel</button></div></div> : <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[var(--text-secondary)]">{item.body}</p>}
          {reportTarget === item.id && <div className="mt-4 rounded-xl border border-white/15 bg-[var(--bg-secondary)] p-4 shadow-sm"><div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-400/10 text-red-300"><ReportIcon className="h-4 w-4" /></span><div><h3 className="font-bold">Report this comment</h3><p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Your private report will be sent to GospelArrow moderators.</p></div></div><label className="mt-3 block text-sm font-semibold">Reason <span className="font-normal text-[var(--text-muted)]">(optional)</span><textarea value={reportReason} onChange={(event) => setReportReason(event.target.value)} maxLength={500} rows={3} placeholder="Briefly describe the concern, or submit without a reason..." className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]" /></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => submitReport(item.id)} disabled={reportLoading} className="inline-flex items-center gap-2 rounded-lg bg-red-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-red-300 disabled:opacity-60">{reportLoading ? <><Spinner label="Submitting report" /> Submitting...</> : "Submit report"}</button><button type="button" onClick={() => { setReportTarget(null); setReportReason(""); }} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-white">Cancel</button></div></div>}
        </article>;
      })}{hasMoreComments && <button type="button" onClick={() => void loadMoreComments()} disabled={loadingMoreComments} className="mx-auto flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-[var(--accent-hover)] hover:border-[var(--accent)] disabled:opacity-60">{loadingMoreComments && <Spinner label="Loading older comments" />}{loadingMoreComments ? "Loading..." : "Load older comments"}</button>}</div>}
    </div>

    {commentsEnabled ? <><label id="encouragement" className="mt-7 block scroll-mt-24 text-sm font-semibold">Leave encouragement
      <span className="mt-1 block text-xs font-normal leading-5 text-[var(--text-secondary)]">Comments are public. Leave out personal details.</span>
      <textarea aria-label="Leave encouragement" value={comment} onChange={(event) => { setComment(event.target.value); event.currentTarget.style.height = "auto"; event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 288)}px`; }} maxLength={2000} rows={4} disabled={!currentUserId} placeholder={currentUserId ? "Share an encouraging comment…" : "Sign in before writing your comment."} className="mt-2 min-h-28 max-h-72 w-full resize-none overflow-y-auto rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
    </label>
    <div className="flex items-center gap-4">
      {!currentUserId ? (
        <Link prefetch={false} href={{ pathname: "/login", query: { next: returnPath + "#encouragement" } }}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-black hover:bg-[var(--accent-hover)]">
          Sign in to comment
        </Link>
      ) : <button type="button" onClick={addComment} disabled={commentLoading} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-black disabled:cursor-wait disabled:opacity-60">{commentLoading ? <><Spinner label="Posting comment" /> Posting...</> : "Post comment"}</button>}
      {notice && <p role="alert" className="mt-3 text-sm text-[var(--text-secondary)]">{notice}</p>}
    </div></> : <p id="encouragement" className="mt-7 scroll-mt-24 rounded-xl border border-dashed border-white/15 p-4 text-sm text-[var(--text-muted)]">Comments are currently disabled by the site administrator.</p>}
  </section>;
}
