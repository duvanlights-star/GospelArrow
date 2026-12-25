import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { PublicInfoForm, type FeatureChoice } from "@/components/admin/PublicInfoForm";
import { createClient } from "@/lib/supabase/server";
import { loadSitePublicInfo } from "@/lib/site-public-info-server";

export const metadata: Metadata = { title: "Admin Settings", description: "Configure GospelArrow content, interaction, image, news, and Discord announcement settings.", robots: { index: false, follow: false } };

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/settings");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    return (
      <AppShell>
        <section className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-8 text-center md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Restricted area</p>
          <h1 className="mt-2 text-3xl font-bold">Admin settings are unavailable</h1>
          <p className="mx-auto mt-4 max-w-lg leading-7 text-[var(--text-secondary)]">These settings are available only to active site administrators. If you believe you should have access, contact the site operator.</p>
          <Link href="/" className="mt-8 inline-flex rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black hover:bg-[var(--accent-hover)]">Return home</Link>
        </section>
      </AppShell>
    );
  }

  const { info, available } = await loadSitePublicInfo(supabase);
  const featuredResult = info.featured_post_id
    ? await supabase.from("posts").select("id,title,type,status").eq("id", info.featured_post_id).maybeSingle()
    : { data: null };

  return (
    <AppShell>
      <div className="mb-8">
        <Link href="/admin" className="text-sm font-semibold text-[var(--accent-hover)]">← Admin dashboard</Link>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Control the platform</p>
        <h1 className="mt-2 text-3xl font-bold">Admin settings</h1>
        <p className="mt-2 text-[var(--text-secondary)]">Manage publishing, community interactions, and external service behavior.</p>
      </div>
      <AdminSettingsForm />
      <PublicInfoForm initialInfo={info} available={available} initialFeaturedPost={featuredResult.data as FeatureChoice | null} />
    </AppShell>
  );
}
