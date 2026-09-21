import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const adminRoles = ["admin", "moderator"];

export const metadata: Metadata = { title: "Admin Dashboard", description: "Manage GospelArrow submissions, moderation, members, and community safety.", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !adminRoles.includes(profile.role)) {
    return (
      <AppShell>
        <section className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-8 text-center md:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-glow)] text-2xl text-[var(--accent-hover)]">⚙</div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Restricted area</p>
          <h1 className="mt-2 text-3xl font-bold">Admin access is not enabled</h1>
          <p className="mx-auto mt-4 max-w-lg leading-7 text-[var(--text-secondary)]">
            {profileError ? "GospelArrow could not read your profile role. This usually means the profiles read policy has not been added yet." : "No profile row exists for this signed-in account yet. Create the profile row, then set its role to admin."}
          </p>
          <p className="mt-5 break-all rounded-lg bg-black/20 px-4 py-3 text-sm text-[var(--text-muted)]">Signed in as: <span className="text-[var(--text-secondary)]">{user.email ?? "email unavailable"}</span></p>
          <p className="mt-2 break-all text-xs text-[var(--text-muted)]">User ID: {user.id}</p>
          {profileError && <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-left text-xs leading-5 text-red-300">Database response: {profileError.message}. Run <span className="font-semibold">supabase/access.sql</span> in the Supabase SQL Editor, then refresh.</p>}
          {!profileError && !profile && <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-left text-xs leading-5 text-amber-200">The account ID above has no matching row in <span className="font-semibold">public.profiles</span>.</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black hover:bg-[var(--accent-hover)]">Return home</Link>
            <Link href="/login?next=/admin" className="rounded-lg border border-white/10 px-5 py-3 font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white">Switch account</Link>
          </div>
        </section>
      </AppShell>
    );
  }

  const [reviewPermissionResult, learnPermissionResult, newsPermissionResult] = await Promise.all([
    supabase.rpc("has_staff_permission", { requested_permission: "review_submissions" }),
    supabase.rpc("has_staff_permission", { requested_permission: "manage_learn" }),
    supabase.rpc("has_staff_permission", { requested_permission: "manage_news" }),
  ]);
  const canReviewSubmissions = profile.role === "admin" || (!reviewPermissionResult.error && reviewPermissionResult.data === true);
  const canManageLearn = profile.role === "admin" || (!learnPermissionResult.error && learnPermissionResult.data === true);
  const canManageNews = profile.role === "admin" || (!newsPermissionResult.error && newsPermissionResult.data === true);

  const [pendingResult, reportedResult, approvedResult, commentsResult, reactionsResult, openReportsResult, chatMessagesResult, chatReportsResult] = await Promise.all([
    canReviewSubmissions ? supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "pending").neq("revision_state", "requested") : Promise.resolve({ count: 0, error: null }),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "reported"),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("comments").select("id", { count: "exact", head: true }),
    supabase.from("reactions").select("post_id", { count: "exact", head: true }),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("community_messages").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("community_message_reports").select("id", { count: "exact", head: true }).eq("status", "open"),
  ]);

  const stats = [
    { label: "Pending review", value: pendingResult.count ?? 0, tone: "text-amber-300", detail: "Posts waiting for a decision" },
    { label: "Open reports", value: (openReportsResult.count ?? reportedResult.count ?? 0) + (chatReportsResult.count ?? 0), tone: "text-red-300", detail: "Posts, comments, and chat needing attention" },
    { label: "Published posts", value: approvedResult.count ?? 0, tone: "text-emerald-300", detail: "Visible to the community" },
    { label: "Community activity", value: (commentsResult.count ?? 0) + (reactionsResult.count ?? 0) + (chatMessagesResult.count ?? 0), tone: "text-[var(--accent-hover)]", detail: "Comments, chat, and Like/Pray responses" },
  ];

  return (
    <AppShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">GospelArrow control center</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Admin dashboard</h1>
          <p className="mt-2 max-w-2xl text-[var(--text-secondary)]">Review community content, monitor activity, and keep the platform welcoming.</p>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-300">{profile.role} access</span>
      </div>

      <AdminWorkspace stats={stats} isAdmin={profile.role === "admin"} currentUserId={user.id} canReviewSubmissions={canReviewSubmissions} canManageLearn={canManageLearn} canManageNews={canManageNews} />
    </AppShell>
  );
}
