"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type Role = "member" | "moderator" | "admin";
type AccountStatus = "active" | "muted" | "suspended" | "disabled";
type RoleFilter = Role | "all";
type ProfileRow = { id: string; display_name: string | null; username: string | null; role: Role; account_status: AccountStatus; suspended_until: string | null };
type ModeratorPermissions = { review_submissions: boolean; manage_learn: boolean; manage_news: boolean };

const statusLabels: Record<AccountStatus, string> = { active: "Active", muted: "Muted", suspended: "Suspended", disabled: "Disabled permanently" };
const roleOrder: Record<Role, number> = { admin: 0, moderator: 1, member: 2 };
const pageSize = 20;

export function RoleManager({ isAdmin, currentUserId }: { isAdmin: boolean; currentUserId: string }) {
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [permissions, setPermissions] = useState<Record<string, ModeratorPermissions>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isAdmin) return;
    async function loadProfiles() {
      const supabase = createClient();
      await supabase.rpc("release_expired_suspensions");
      async function loadPermissions() {
        const result = await supabase.from("moderator_permissions").select("profile_id,review_submissions,manage_learn,manage_news");
        if (result.error) {
          if (!result.error.message.toLowerCase().includes("moderator_permissions")) setMessage(result.error.message);
          return;
        }
        setPermissions(Object.fromEntries((result.data ?? []).map((item) => [item.profile_id, { review_submissions: item.review_submissions, manage_learn: item.manage_learn, manage_news: item.manage_news }])));
      }
      const result = await supabase.from("profiles").select("id,display_name,username,role,account_status,suspended_until").limit(500);
      if (!result.error) {
        setProfiles((result.data as ProfileRow[] | null) ?? []);
        await loadPermissions();
        setLoading(false);
        return;
      }
      // Keep role management usable on projects that have not run safety.sql yet.
      if (result.error.message.toLowerCase().includes("account_status") || result.error.message.toLowerCase().includes("suspended_until")) {
        const fallback = await supabase.from("profiles").select("id,display_name,username,role").limit(500);
        if (fallback.error) setMessage(fallback.error.message);
        setProfiles(((fallback.data as Omit<ProfileRow, "account_status" | "suspended_until">[] | null) ?? []).map((profile) => ({ ...profile, account_status: "active", suspended_until: null })));
      } else {
        setMessage(result.error.message);
      }
      await loadPermissions();
      setLoading(false);
    }
    loadProfiles();
  }, [isAdmin]);

  const filteredProfiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return profiles
      .filter((profile) => roleFilter === "all" || profile.role === roleFilter)
      .filter((profile) => !query || `${profile.display_name ?? ""} ${profile.username ?? ""}`.toLowerCase().includes(query))
      .sort((left, right) => {
        const roleDifference = roleOrder[left.role] - roleOrder[right.role];
        if (roleDifference !== 0) return roleDifference;
        return (left.display_name || left.username || "").localeCompare(right.display_name || right.username || "");
      });
  }, [profiles, roleFilter, search]);

  const pageCount = Math.max(1, Math.ceil(filteredProfiles.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleProfiles = filteredProfiles.slice((safePage - 1) * pageSize, safePage * pageSize);

  async function changeRole(id: string, role: Role) {
    setSavingId(id);
    setMessage("");
    try {
      const { data, error } = await createClient().from("profiles").update({ role }).eq("id", id).select("id,role").maybeSingle();
      if (error) throw new Error(error.message);
      if (!data || data.role !== role) throw new Error("The role change was not confirmed. Refresh and check your administrator access.");
      setProfiles((current) => current.map((profile) => profile.id === id ? { ...profile, role: data.role } : profile));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The role change could not be confirmed. Please refresh.");
    } finally { setSavingId(null); }
  }

  async function changeStatus(id: string, account_status: AccountStatus, durationDays?: number) {
    setSavingId(id);
    setMessage("");
    const suspended_until = account_status === "suspended" && durationDays ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString() : null;
    try {
      const { data, error } = await createClient().from("profiles").update({ account_status, suspended_until }).eq("id", id).select("id,account_status,suspended_until").maybeSingle();
      if (error) throw new Error(error.message);
      if (!data || data.account_status !== account_status) throw new Error("The account change was not confirmed. Refresh and check your administrator access.");
      setProfiles((current) => current.map((profile) => profile.id === id ? { ...profile, account_status: data.account_status, suspended_until: data.suspended_until } : profile));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The account change could not be confirmed. Please refresh.");
    } finally { setSavingId(null); }
  }

  async function changePermission(id: string, permission: keyof ModeratorPermissions, enabled: boolean) {
    setSavingId(id);
    setMessage("");
    const current = permissions[id] ?? { review_submissions: false, manage_learn: false, manage_news: false };
    const next = { ...current, [permission]: enabled };
    try {
      const { data, error } = await createClient().from("moderator_permissions").upsert({ profile_id: id, ...next, updated_by: currentUserId }, { onConflict: "profile_id" }).select("review_submissions,manage_learn,manage_news").single();
      if (error) throw new Error(error.message);
      setPermissions((values) => ({ ...values, [id]: data as ModeratorPermissions }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The moderator permission could not be saved.");
    } finally {
      setSavingId(null);
    }
  }

  if (!isAdmin) return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5"><h2 className="text-xl font-bold">Role management</h2><p className="mt-2 text-sm text-[var(--text-secondary)]">Only an Admin can assign Member, Moderator, or Admin roles.</p></section>;
  if (loading) return <section className="mt-10 flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 text-sm text-[var(--text-secondary)]"><Spinner label="Loading members" /> Loading members...</section>;

  return <section className="mt-10 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Access control</p><h2 className="mt-1 text-2xl font-bold">Member roles</h2><p className="mt-2 text-sm text-[var(--text-secondary)]">Admins first, moderators next, and members after that. Search or filter the list to find someone quickly.</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-muted)]">{profiles.length} profiles</span></div>
    {message && <p role="alert" className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">{message}</p>}
    <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or username..." aria-label="Search profiles" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)]" /><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as RoleFilter)} aria-label="Filter profiles by role" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white"><option value="all">All roles</option><option value="admin">Admins</option><option value="moderator">Moderators</option><option value="member">Members</option></select></div>
    <p className="mt-3 text-xs text-[var(--text-muted)]">Showing {visibleProfiles.length} of {filteredProfiles.length} matching profiles · Page {safePage} of {pageCount}</p>
    {visibleProfiles.length === 0 ? <div className="mt-4 rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-secondary)]">No profiles match your search.</div> : <div className="mt-4 divide-y divide-white/10">
      {visibleProfiles.map((profile) => {
        const assigned = permissions[profile.id] ?? { review_submissions: false, manage_learn: false, manage_news: false };
        const profileName = profile.display_name || profile.username || "GospelArrow member";
        return <div key={profile.id} className="py-4 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-semibold">{profileName}</p>{profile.username && <p className="text-xs text-[var(--text-muted)]">@{profile.username}</p>}<span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${profile.account_status === "disabled" ? "bg-red-400/10 text-red-300" : profile.account_status === "suspended" ? "bg-orange-400/10 text-orange-300" : profile.account_status === "muted" ? "bg-amber-400/10 text-amber-300" : "bg-emerald-400/10 text-emerald-300"}`}>{statusLabels[profile.account_status]}</span>{profile.account_status === "suspended" && profile.suspended_until && <p className="mt-1 text-xs text-[var(--text-muted)]">Until {new Date(profile.suspended_until).toLocaleString()}</p>}</div>
            <div className="flex flex-wrap items-center justify-end gap-2"><select value={profile.role} onChange={(event) => changeRole(profile.id, event.target.value as Role)} disabled={savingId !== null || profile.id === currentUserId} aria-label={`Role for ${profileName}`} title={profile.id === currentUserId ? "Your Admin role cannot be changed here" : undefined} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2 text-sm text-white disabled:opacity-60"><option value="member">Member</option><option value="moderator">Moderator</option><option value="admin">Admin</option></select><select value={profile.account_status} onChange={(event) => { const next = event.target.value as AccountStatus; if (next === "suspended") { const value = window.prompt("Suspend for how many days? Enter 1, 7, or 30.", "7"); const days = Number(value); if ([1, 7, 30].includes(days)) changeStatus(profile.id, next, days); } else changeStatus(profile.id, next); }} disabled={savingId !== null || profile.id === currentUserId} aria-label={`Account status for ${profileName}`} title={profile.id === currentUserId ? "Your account status cannot be changed here" : undefined} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2 text-sm text-white disabled:opacity-60"><option value="active">Active</option><option value="muted">Muted</option><option value="suspended">Temporary suspension</option><option value="disabled">Disable permanently</option></select>{savingId === profile.id && <Spinner label="Saving account access" />}</div>
          </div>
          {profile.role === "moderator" && <fieldset className="mt-3 rounded-xl border border-white/[0.07] bg-black/10 p-3"><legend className="px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">Assigned work</legend><div className="flex flex-wrap gap-x-6 gap-y-3"><label className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={assigned.review_submissions} onChange={(event) => void changePermission(profile.id, "review_submissions", event.target.checked)} disabled={savingId !== null} className="mt-1 accent-[var(--accent)]" /><span><strong className="block text-white">Review submissions</strong><span className="text-xs text-[var(--text-muted)]">Approve, reject, or request changes.</span></span></label><label className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={assigned.manage_learn} onChange={(event) => void changePermission(profile.id, "manage_learn", event.target.checked)} disabled={savingId !== null} className="mt-1 accent-[var(--accent)]" /><span><strong className="block text-white">Manage Learn</strong><span className="text-xs text-[var(--text-muted)]">Draft, edit, publish, order, or archive lessons and people.</span></span></label><label className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={assigned.manage_news} onChange={(event) => void changePermission(profile.id, "manage_news", event.target.checked)} disabled={savingId !== null} className="mt-1 accent-[var(--accent)]" /><span><strong className="block text-white">Manage News</strong><span className="text-xs text-[var(--text-muted)]">Draft, edit, publish, feature, or archive story briefings.</span></span></label></div></fieldset>}
        </div>;
      })}
    </div>}
    <div className="mt-5 flex items-center justify-between gap-3"><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={safePage === 1} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-[var(--text-secondary)] disabled:opacity-40">Previous</button><button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={safePage === pageCount} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-[var(--text-secondary)] disabled:opacity-40">Next</button></div>
  </section>;
}
