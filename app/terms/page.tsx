import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = { title: "Terms of Use", description: "Read the GospelArrow terms for community content, moderation, external services, and account restrictions." };

const sections = [
  ["Eligibility and accounts", "You are responsible for the identity-provider account you use to sign in and for activity performed through it. Do not share access to your account or attempt to access another person’s profile."],
  ["Your content", "You are responsible for the stories, images, links, and videos you submit. You must have the rights and permissions needed to share them, and you must not submit private information about another person without permission."],
  ["Moderation", "New content may be held for review, and a moderator may request improvements before publication. Published content may be hidden, removed, or restricted when it violates the community guidelines, creates a safety concern, or appears to be spam. Not being chosen for a homepage spotlight does not change a post’s approval or visibility. Moderation decisions may be recorded for accountability and abuse prevention."],
  ["External services", "GospelArrow links to and embeds services including YouTube and Discord. Their availability, content, terms, and privacy practices are outside GospelArrow’s control. You remain responsible for following their rules."],
  ["Account restrictions and appeals", "Temporary suspensions may expire automatically when shown in your account status. Muted accounts may browse but cannot use selected participation features. Disabled accounts may appeal through the profile page where that feature is available."],
  ["Service availability", "GospelArrow may change, pause, or discontinue features, including news feeds, embeds, and announcements. We aim to protect submitted content, but no online service can guarantee uninterrupted availability or permanent preservation."],
] as const;

export default function TermsPage() {
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Using GospelArrow</p>
    <h1 className="mt-2 text-3xl font-bold">Terms of use</h1>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">By using GospelArrow, you agree to use the service respectfully, follow the community guidelines, and comply with applicable law.</p>
    <div className="mt-8 space-y-6 text-sm leading-7 text-[var(--text-secondary)]">{sections.map(([title, body]) => <section key={title}><h2 className="text-lg font-bold text-white">{title}</h2><p>{body}</p></section>)}</div>
    <nav aria-label="Related information" className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--accent-hover)]"><Link href="/community-guidelines" className="underline underline-offset-4">Community guidelines</Link><Link href="/privacy" className="underline underline-offset-4">Privacy notice</Link><Link href="/contact" className="underline underline-offset-4">Contact the site operator</Link></nav>
  </article></AppShell>;
}
