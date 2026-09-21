"use client";

import { useState } from "react";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { HiddenPosts } from "@/components/admin/HiddenPosts";
import { ModerationQueue } from "@/components/admin/ModerationQueue";
import { RoleManager } from "@/components/admin/RoleManager";
import { MySubmissions } from "@/components/posts/MySubmissions";
import { AppealsQueue } from "@/components/admin/AppealsQueue";
import { AuditLog } from "@/components/admin/AuditLog";
import { SpamAttempts } from "@/components/admin/SpamAttempts";
import { ErrorMonitor } from "@/components/admin/ErrorMonitor";
import { CommunityChatModeration } from "@/components/admin/CommunityChatModeration";
import { LearnContentManager } from "@/components/admin/LearnContentManager";
import { NewsFeedManager } from "@/components/admin/NewsFeedManager";

type AdminTab = "overview" | "learn" | "news" | "settings" | "submissions";
type Stat = { label: string; value: number; tone: string; detail: string };

export function AdminWorkspace({ stats, isAdmin, currentUserId, canReviewSubmissions, canManageLearn, canManageNews }: { stats: Stat[]; isAdmin: boolean; currentUserId: string; canReviewSubmissions: boolean; canManageLearn: boolean; canManageNews: boolean }) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const tabs: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview & moderation" },
    ...(canManageLearn ? [{ id: "learn" as const, label: "Learn content" }] : []),
    ...(canManageNews ? [{ id: "news" as const, label: "News Feed" }] : []),
    ...(isAdmin ? [{ id: "settings" as const, label: "Site settings" }] : []),
    { id: "submissions", label: "My submissions" },
  ];

  return <>
    <nav aria-label="Admin sections" role="tablist" className="mb-8 flex gap-2 overflow-x-auto border-b border-white/10 pb-4">
      {tabs.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={`whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold transition ${tab === item.id ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white"}`}>{item.label}</button>)}
    </nav>

    {tab === "overview" && <>
      <section aria-label="Platform overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => <article key={stat.label} className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5"><p className="text-sm text-[var(--text-secondary)]">{stat.label}</p><p className={`mt-3 text-3xl font-bold ${stat.tone}`}>{stat.value}</p><p className="mt-2 text-xs text-[var(--text-muted)]">{stat.detail}</p></article>)}
      </section>
      <section className="mt-10"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Content safety</p><h2 className="mt-1 text-2xl font-bold">Moderation queue</h2></div><p className="text-sm text-[var(--text-muted)]">Review reports{canReviewSubmissions ? ", approve submissions, or request improvements" : " and protect the community"}.</p></div><ModerationQueue canReviewSubmissions={canReviewSubmissions} /><CommunityChatModeration /><HiddenPosts /><RoleManager isAdmin={isAdmin} currentUserId={currentUserId} /><AppealsQueue /><AuditLog /><SpamAttempts /><ErrorMonitor /></section>
    </>}

    {tab === "learn" && <section><div className="mb-5"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Teaching library</p><h2 className="mt-1 text-2xl font-bold">Learn content</h2><p className="mt-2 text-[var(--text-secondary)]">Create, preview, save, publish, and archive Biblical figures, Kingdom messengers, and Good News lessons.</p></div><LearnContentManager /></section>}

    {tab === "news" && <section><div className="mb-5"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Editorial controls</p><h2 className="mt-1 text-2xl font-bold">Christian News Feed</h2><p className="mt-2 text-[var(--text-secondary)]">Manage trusted automatic sources and publish short, attributed manual briefings.</p></div><NewsFeedManager isAdmin={isAdmin} currentUserId={currentUserId} /></section>}

    {tab === "settings" && <section><div className="mb-5"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Configuration</p><h2 className="mt-1 text-2xl font-bold">Site settings</h2><p className="mt-2 text-[var(--text-secondary)]">Control comments, reactions, uploads, news, and announcements without leaving the dashboard.</p></div><AdminSettingsForm /></section>}

    {tab === "submissions" && <section><div className="mb-5"><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Your GospelArrow activity</p><h2 className="mt-1 text-2xl font-bold">My submissions</h2><p className="mt-2 text-[var(--text-secondary)]">Track the review status of your talents and testimonies.</p></div><MySubmissions /></section>}
  </>;
}
