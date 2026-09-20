import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { AccountAppealForm } from "@/components/profile/AccountAppealForm";
import { createClient } from "@/lib/supabase/server";
import { effectiveAccountStatus } from "@/lib/account/status";

export const metadata: Metadata = { title: "My Profile", description: "Manage the profile and growth information you share with the GospelArrow community.", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");
  const { data: status } = await supabase.from("profiles").select("account_status,suspended_until").eq("id", user.id).maybeSingle();
  const restricted = effectiveAccountStatus(status?.account_status, status?.suspended_until) !== "active";
  return <AppShell><div className="mb-8"><Link href={`/members/${user.id}`} className="text-sm font-semibold text-[var(--accent-hover)]">← Back to My Profile</Link><p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Manage your presence</p><h1 className="mt-2 text-3xl font-bold">{restricted ? "My Profile" : "Edit My Profile"}</h1><p className="mt-2 max-w-2xl text-[var(--text-secondary)]">{restricted ? "Profile editing is unavailable while your account access is restricted." : "Update the information people see when they discover your gifts and testimonies."}</p><Link href="/my-submissions" className="mt-5 inline-flex rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-glow)] px-4 py-3 text-sm font-bold text-[var(--accent-hover)] hover:border-[var(--accent)]">View submission reviews and requested changes →</Link></div><AccountAppealForm />{restricted ? <section className="max-w-3xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-sm leading-6 text-[var(--text-secondary)]"><p className="font-semibold text-white">Editing is locked</p><p className="mt-2">You can continue viewing GospelArrow while your account restriction is active. Use the appeal section above if you believe this decision should be reviewed.</p></section> : <ProfileForm />}</AppShell>;
}
