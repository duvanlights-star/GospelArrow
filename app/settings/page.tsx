import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import Link from "next/link";

export const metadata: Metadata = { title: "Settings", description: "Manage your GospelArrow profile and community connections.", robots: { index: false, follow: false } };

export default function SettingsPage() {
  return <AppShell><div className="mb-8"><h1 className="text-3xl font-bold">Settings</h1><p className="mt-2 text-[var(--text-secondary)]">Manage your profile, reading preferences and community connections.</p></div><div className="grid max-w-2xl gap-4"><Link href="/profile" className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-glow)] p-5 transition hover:border-[var(--accent)]"><p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Your public identity</p><h2 className="mt-2 font-bold">My Profile</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">Build your profile, set a growth goal, view it publicly, and manage your submissions.</p></Link><Link href="/learn?section=library" className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 transition hover:border-[var(--accent)]"><h2 className="font-bold">My library</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">Continue a plan, revisit saved readings, choose a focus or change the text size.</p></Link><Link href="/community" className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 transition hover:border-[var(--accent)]"><h2 className="font-bold">Community Forum</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">Use your Google sign-in for Fellowship Chat, with Discord available separately for voice rooms and events.</p></Link></div></AppShell>;
}
