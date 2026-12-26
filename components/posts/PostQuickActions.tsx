"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";
import { defaultSiteSettings } from "@/lib/site-settings";
import { SharePostButton } from "@/components/posts/SharePostButton";

type ReactionType = "like" | "pray";

function LikeIcon({ active }: { active: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 ${active ? "fill-current" : "fill-none"} stroke-current stroke-[1.8]`}><path d="M7 10v10H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h3Zm0 10h8.6a2 2 0 0 0 1.94-1.5l1.4-5.5A2 2 0 0 0 17 10h-4l.8-3.3A2.2 2.2 0 0 0 11.7 4L7 10v10Z" /></svg>;
}

function PrayIcon({ active }: { active: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 ${active ? "fill-[var(--accent)]" : "fill-none"} stroke-current stroke-[1.7]`}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="M12 8.5v5m-2.5-2.5h5" strokeLinecap="round" /></svg>;
}

function ReportIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current stroke-[1.8]"><path d="M5 21V4m0 1c3-2 5 2 8 0 2-1.3 3.5-.5 5 1v8c-1.5-1.5-3-2.3-5-1-3 2-5-2-8 0" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function PostQuickActions({ postId, type }: { postId: string; type: "talent" | "testimony" }) {
  const [guest, setGuest] = useState(false);
  const [counts, setCounts] = useState({ like: 0, pray: 0 });
  const [myReactions, setMyReactions] = useState({ like: false, pray: false });
  const [reactionsEnabled, setReactionsEnabled] = useState(defaultSiteSettings.reactions_enabled);
  const [reportingLocked, setReportingLocked] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [notice, setNotice] = useState("");
  const [reactionLoading, setReactionLoading] = useState<ReactionType | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const reportPanelRef = useRef<HTMLDivElement>(null);
  const reportButtonRef = useRef<HTMLButtonElement>(null);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      setGuest(!user);
      const [reactionResult, postResult, settingsResult] = await Promise.all([
        supabase.from("reactions").select("type,user_id").eq("post_id", postId).limit(2000),
        supabase.from("posts").select("reporting_locked").eq("id", postId).maybeSingle(),
        supabase.from("site_settings").select("reactions_enabled").eq("id", 1).maybeSingle(),
      ]);
      const rows = reactionResult.data ?? [];
      setCounts({ like: rows.filter((row) => row.type === "like").length, pray: rows.filter((row) => row.type === "pray").length });
      setMyReactions({ like: rows.some((row) => row.type === "like" && row.user_id === user?.id), pray: rows.some((row) => row.type === "pray" && row.user_id === user?.id) });
      setReportingLocked(postResult.data?.reporting_locked ?? false);
      if (settingsResult.data) setReactionsEnabled(settingsResult.data.reactions_enabled);
    }
    void load();
    // The post ID is the only value that changes the requested data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  useEffect(() => {
    if (!reportOpen) return;
    function closeOnOutsidePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (!reportPanelRef.current?.contains(target) && !reportButtonRef.current?.contains(target)) {
        setReportOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [reportOpen]);

  async function react(type: ReactionType) {
    setNotice("");
    if (!reactionsEnabled) {
      setNotice("Reactions are currently disabled.");
      return;
    }
    setReactionLoading(type);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setNotice("Please sign in to respond.");
      setReactionLoading(null);
      return;
    }
    const existing = await supabase.from("reactions").select("post_id").eq("post_id", postId).eq("user_id", user.id).eq("type", type).maybeSingle();
    if (existing.error) {
      setNotice("Your response could not be loaded. Please try again.");
      setReactionLoading(null);
      return;
    }
    const result = existing.data
      ? await supabase.from("reactions").delete().eq("post_id", postId).eq("user_id", user.id).eq("type", type)
      : await supabase.from("reactions").insert({ post_id: postId, user_id: user.id, type });
    if (result.error) setNotice("Your response could not be saved. Please try again.");
    else {
      setCounts((current) => ({ ...current, [type]: Math.max(0, current[type] + (existing.data ? -1 : 1)) }));
      setMyReactions((current) => ({ ...current, [type]: !existing.data }));
    }
    setReactionLoading(null);
  }

  async function submitReport() {
    setReportLoading(true);
    setNotice("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setNotice("Please sign in to report content.");
      setReportLoading(false);
      return;
    }
    const { error } = await supabase.from("reports").insert({ post_id: postId, reporter_id: user.id, reason: reportReason.trim() || "No reason provided" });
    if (error) {
      const message = error.message.toLowerCase();
      setNotice(message.includes("report_already_open") ? "This post already has an open report." : message.includes("report_duplicate") ? "You have already reported this post recently." : message.includes("report_rate_limit") ? "You have reached the report limit. Please try again later." : "Your report could not be submitted. Please try again.");
    } else {
      setReportOpen(false);
      setReportReason("");
      setNotice("Report submitted for review.");
    }
    setReportLoading(false);
  }

  const buttonClass = (active: boolean) => `inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-base transition disabled:opacity-60 ${active ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "border-white/10 text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-white"}`;

  return <div className="relative flex flex-wrap items-center justify-end gap-1">
    {reactionsEnabled && guest && <Link prefetch={false} href={{ pathname: "/login", query: { next: (type === "talent" ? "/talents/" : "/testimonies/") + postId + "#reactions" } }}
      className="mr-2 inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] hover:underline">Sign in to react</Link>}
    {reactionsEnabled && <>
      <button type="button" onClick={() => void react("like")} disabled={reactionLoading !== null} aria-label={`Like this post${counts.like ? `, ${counts.like} likes` : ""}`} title="Like" aria-pressed={myReactions.like} className={buttonClass(myReactions.like)}><LikeIcon active={myReactions.like} /><span className="text-sm">{reactionLoading === "like" ? <Spinner label="Saving like" /> : counts.like}</span></button>
      <button type="button" onClick={() => void react("pray")} disabled={reactionLoading !== null} aria-label={`Pray for this post${counts.pray ? `, ${counts.pray} prayers` : ""}`} title="Pray" aria-pressed={myReactions.pray} className={buttonClass(myReactions.pray)}><PrayIcon active={myReactions.pray} /><span className="text-sm">{reactionLoading === "pray" ? <Spinner label="Saving prayer" /> : counts.pray}</span></button>
      <SharePostButton />
    </>}
    {!reactionsEnabled && <SharePostButton />}
    {!reportingLocked && <span className="ml-1 border-l border-white/10 pl-2"><button ref={reportButtonRef} type="button" aria-label="Report this post" title="Report this post" aria-expanded={reportOpen} aria-controls="post-report-form" onClick={() => setReportOpen((value) => !value)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-red-300 transition hover:border-red-400/50 hover:bg-red-400/10"><ReportIcon /></button></span>}
    {reportOpen && <div ref={reportPanelRef} id="post-report-form" className="absolute right-0 top-[calc(100%+0.5rem)] z-30 w-[min(20rem,calc(100vw-3rem))] rounded-xl border border-red-400/30 bg-[var(--bg-secondary)] p-4 text-left shadow-2xl ring-1 ring-black/30">
      <h3 className="font-bold">Report this post</h3>
      <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">Private report for GospelArrow moderators.</p>
      <label className="mt-3 block text-xs font-semibold">Reason <span className="font-normal text-[var(--text-muted)]">(optional)</span><textarea value={reportReason} onChange={(event) => setReportReason(event.target.value)} maxLength={500} rows={3} placeholder="Briefly describe the concern..." className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-[var(--bg-tertiary)] p-3 text-sm font-normal text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]" /></label>
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => void submitReport()} disabled={reportLoading} className="inline-flex items-center gap-2 rounded-lg bg-red-400 px-3 py-2 text-xs font-bold text-black disabled:opacity-60">{reportLoading ? <><Spinner label="Submitting report" /> Submitting...</> : "Submit report"}</button><button type="button" onClick={() => { setReportOpen(false); setReportReason(""); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[var(--text-secondary)]">Cancel</button></div>
      {notice && <p role="alert" className="mt-3 text-xs text-red-300">{notice}</p>}
    </div>}
    {notice && !reportOpen && <span role="status" className="absolute right-0 top-[calc(100%+0.5rem)] z-30 whitespace-nowrap rounded-lg border border-white/10 bg-[var(--bg-secondary)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-lg">{notice}</span>}
  </div>;
}
