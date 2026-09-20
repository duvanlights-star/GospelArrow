import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Posting Guide",
  description: "How to prepare a clear, respectful Talent or Testimony for the GospelArrow community.",
};

const checklist = [
  "My title clearly says what I am sharing.",
  "My description gives enough context for another person to understand it.",
  "The story, image, music, or video is mine to share, or I have permission.",
  "I removed private medical, financial, contact, or identifying details about other people.",
  "My words are respectful, truthful, and intended to encourage the community.",
];

export default function PostingGuidePage() {
  return <AppShell>
    <article className="mx-auto max-w-4xl">
      <header className="rounded-2xl border border-[var(--accent)]/20 bg-gradient-to-br from-[var(--accent-glow)] to-[var(--bg-secondary)] p-7 md:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Share with clarity and care</p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">GospelArrow posting guide</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-secondary)]">A good post helps people quickly understand your gift or testimony and respond with encouragement. You do not need perfect writing—just enough clear, honest context.</p>
        <Link href="/submit" className="mt-6 inline-flex rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black hover:bg-[var(--accent-hover)]">Create a post</Link>
      </header>

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Choose the right kind</p>
          <h2 className="mt-2 text-xl font-bold">Talent or Testimony?</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]"><strong className="text-white">Talent</strong> is work or a gift you want to share, such as worship music, preaching, teaching, writing, or creative media.</p>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]"><strong className="text-white">Testimony</strong> is a personal story about faith, hope, healing, restoration, provision, or answered prayer.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Make it understandable</p>
          <h2 className="mt-2 text-xl font-bold">Give readers useful context</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">Use a specific title, then explain what happened or what you created, why it matters to you, and how you hope it will encourage someone else.</p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
        <h2 className="text-2xl font-bold">Strong examples</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"><p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Clear talent post</p><p className="mt-3 font-semibold">A worship song I wrote during a difficult season</p><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Explain what inspired the song, what you learned, and what listeners can expect from the attached video.</p></div>
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"><p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Clear testimony post</p><p className="mt-3 font-semibold">How prayer gave me hope while searching for work</p><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Describe the situation without exposing private details, then share what changed and how your faith was strengthened.</p></div>
        </div>
        <p className="mt-5 text-sm leading-6 text-[var(--text-muted)]">Very short titles such as “Hi” or descriptions with no context may be returned for an update. A moderator will tell you what would make the post ready.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
        <h2 className="text-2xl font-bold">Privacy and media</h2>
        <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
          <li>• Share your own experience. Do not diagnose, accuse, or expose another person.</li>
          <li>• Leave out phone numbers, home addresses, financial information, and private medical details.</li>
          <li>• Only upload images or link videos that you own or have permission to share.</li>
          <li>• YouTube videos stay on YouTube; GospelArrow stores the video ID needed to display them.</li>
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border border-sky-400/20 bg-sky-400/5 p-6 md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">How review works</p>
        <h2 className="mt-2 text-2xl font-bold">You can improve a pending post</h2>
        <ol className="mt-4 space-y-3 text-sm leading-6 text-[var(--text-secondary)]">
          <li><strong className="text-white">1.</strong> Your new post enters the moderation queue.</li>
          <li><strong className="text-white">2.</strong> A moderator approves it, rejects it for a rules issue, or requests a specific improvement.</li>
          <li><strong className="text-white">3.</strong> If changes are requested, you receive a notification and see the feedback in <Link href="/my-submissions" className="font-semibold text-[var(--accent-hover)] hover:underline">My submissions</Link>.</li>
          <li><strong className="text-white">4.</strong> Edit the title or description and resubmit it. It returns to the moderation queue.</li>
        </ol>
        <p className="mt-5 rounded-lg border border-white/10 bg-black/10 p-4 text-sm leading-6 text-sky-50">An approved post is not sent back or hidden simply because it is brief or could be written better. Separate safety moderation still applies if published content is reported for breaking community rules.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent-glow)] p-6 md:p-8">
        <h2 className="text-2xl font-bold">Before you submit</h2>
        <ul className="mt-5 space-y-3">{checklist.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-[var(--text-secondary)]"><span aria-hidden="true" className="mt-0.5 text-[var(--accent-hover)]">✓</span><span>{item}</span></li>)}</ul>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/submit" className="rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black hover:bg-[var(--accent-hover)]">I am ready to post</Link><Link href="/community-guidelines" className="rounded-lg border border-white/10 px-5 py-3 font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white">Read community guidelines</Link></div>
      </section>
    </article>
  </AppShell>;
}
