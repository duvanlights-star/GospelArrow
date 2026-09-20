import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { PostForm } from "@/components/posts/PostForm";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Share a Talent or Testimony", description: "Submit a ministry talent or personal testimony for review by the GospelArrow community.", robots: { index: false, follow: false } };

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) { const params = await searchParams; const initialType = params.type === "testimony" ? "testimony" : "talent"; const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect(`/login?next=${encodeURIComponent(`/submit?type=${initialType}`)}`); return <AppShell><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Share with the community</p><h1 className="mt-2 text-3xl font-bold">Share your story or gift</h1><p className="mt-2 max-w-2xl text-[var(--text-secondary)]">Offer an encouraging ministry gift or tell a story of how God has been at work in your life. Every submission is reviewed before appearing publicly.</p></div><PostForm initialType={initialType} /></AppShell>; }
