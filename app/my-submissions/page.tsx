import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { MySubmissions } from "@/components/posts/MySubmissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My Submissions", description: "Track the review status of your GospelArrow talents and testimonies.", robots: { index: false, follow: false } };

export default async function MySubmissionsPage() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) redirect("/login?next=/my-submissions");

  return <AppShell><div className="mb-8"><Link href={`/members/${user.id}`} className="text-sm font-semibold text-[var(--accent-hover)]">← Back to My Profile</Link><p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Your GospelArrow activity</p><h1 className="mt-2 text-3xl font-bold">My submissions</h1><p className="mt-2 text-[var(--text-secondary)]">Track reviews, respond to moderator feedback, and resubmit pending posts.</p><Link href="/posting-guide" className="mt-3 inline-flex text-sm font-semibold text-[var(--accent-hover)] hover:underline">Open the posting guide →</Link></div><MySubmissions /></AppShell>;
}
