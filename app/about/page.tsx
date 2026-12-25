import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "About GospelArrow",
  description: "A place to discover gifts, share testimonies, learn Scripture, and encourage one another in faith.",
};

const places = [
  { title: "Discover", href: "/discover", description: "Explore the talent showcase, personal testimonies, and Christian News Feed." },
  { title: "Learn", href: "/learn", description: "Read a daily devotional, follow a Bible reading plan or explore the lives of Biblical Figures and Kingdom Messengers." },
  { title: "Community", href: "/community", description: "Join Fellowship Chat for prayer, conversation, and encouragement." },
] as const;

export default function AboutPage() {
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Faith in everyday life</p>
    <h1 className="mt-2 text-3xl font-bold">About GospelArrow</h1>
    <p className="mt-5 text-lg leading-8 text-[var(--text-secondary)]">Discover gifts. Share faith. Grow together.</p>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">GospelArrow brings creativity, testimony, biblical learning, and fellowship into one welcoming place. You can explore before signing in, then use your account to participate in the community.</p>
    <section className="ga-light-panel mt-8 rounded-2xl border border-[#f8e9bd] p-6 sm:p-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#6c602e]">Our purpose</p>
      <h2 className="ga-display mt-3 text-2xl leading-tight sm:text-3xl">A place for faith to become visible in everyday life.</h2>
      <p className="mt-4 text-sm leading-7 text-[#586153]">GospelArrow brings learning, creativity, testimony, and fellowship into one thoughtful community—so people can grow, contribute, and encourage one another.</p>
      <dl className="mt-6 space-y-4 text-sm leading-6"><div><dt className="font-extrabold text-[#334438]">Learn with depth</dt><dd className="mt-1 text-[#586153]">Clear biblical teaching that invites reflection.</dd></div><div><dt className="font-extrabold text-[#334438]">Share with purpose</dt><dd className="mt-1 text-[#586153]">Gifts and stories that point people toward hope.</dd></div><div><dt className="font-extrabold text-[#334438]">Belong with confidence</dt><dd className="mt-1 text-[#586153]">A moderated community designed for encouragement.</dd></div></dl>
    </section>
    <h2 className="mt-9 text-xl font-bold">Find your place</h2>
    <div className="mt-4 grid gap-4">{places.map((place) => <Link key={place.href} href={place.href} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5 transition hover:border-[var(--accent)]/40"><h3 className="font-bold text-[var(--accent-hover)]">{place.title} <span aria-hidden="true">→</span></h3><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{place.description}</p></Link>)}</div>
    <section className="mt-8 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-5"><h2 className="text-lg font-bold">What is Talent Rise?</h2><p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Talent Rise is a separate creative-community preview linked from GospelArrow. It explores a simpler way to share videos and encourage one another. Its current activity is saved only in your browser, not shared with other members, and it does not use your GospelArrow account.</p><a href="/talent" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)] underline underline-offset-4">Explore the Talent Rise preview</a></section>
    <section className="mt-8 text-sm leading-7 text-[var(--text-secondary)]"><h2 className="text-lg font-bold text-white">A community built on encouragement</h2><p className="mt-2">Share work you have permission to publish, respect others, and keep personal information safe. Submissions may be reviewed before publication. Moderators can request improvements to pending posts; approved posts are not removed just because they are not selected for a spotlight.</p><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2"><Link href="/posting-guide" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">Posting guide</Link><Link href="/community-guidelines" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">Community guidelines</Link><Link href="/contact" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">Contact GospelArrow</Link></div></section>
    <p className="mt-8 text-sm leading-7 text-[var(--text-secondary)]">New here? Find quick answers about sign-in, posting, and chat in the <Link href="/faq" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">frequently asked questions</Link>.</p>
  </article></AppShell>;
}
