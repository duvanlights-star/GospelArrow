import Link from "next/link";
import { eventTime, upcomingEvents } from "@/lib/community/events";

export function GatherTogether({ compact = false }: { compact?: boolean }) {
  const next = upcomingEvents()[0];
  const when = eventTime(next);
  const links = [
    { href: "/community/groups", label: "Prayer groups", note: "Choose a group to pray with", icon: "M9 10a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM2 20v-1a7 6 0 0 1 14 0v1M16 4a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6v1" },
    { href: "/learn/journeys", label: "Growth journeys", note: "Follow a five-stage Bible journey", icon: "M12 21v-7C12 6 16 3 22 3c0 7-3 11-10 11Zm0 3C6 17 2 14 2 8c6 0 10 3 10 9Z" },
    { href: "/community/events", label: "Prayer calendar", note: when.date.replace(/,? \d{4}$/, "") + " · " + next.startsAt.slice(11, 16) + " UTC", icon: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 11h18M8 16h2" },
    { href: "/community/studies", label: "Bible study groups", note: "Read a passage and explore it together", icon: "M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14M6 9l2 .5M6 13l2 .5m8-4 2-.5m-2 4.5 2-.5" },
    { href: "/community/outreach", label: "Community outreach", note: "Find a way to serve nearby or online", icon: "M12 21 3.8 12.7a5.6 5.6 0 0 1 7.9-8l.3.4.3-.4a5.6 5.6 0 0 1 7.9 8Z M8 12l3 3 5-6" },
    { href: "/journal", label: "Prayer journal", note: "Write a prayer or revisit an answer", icon: "M5 3h13a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-1 16q0-2 2-2h14M9 3v14m4-9h3m-3 4h2" },
  ] as const;
  return (
    <nav aria-label="Pray and grow together" className={compact ? "@container mb-5" : "@container mt-6"}>
      <div className={compact ? "grid grid-cols-3 gap-1.5 @lg:gap-3" :
        "grid overflow-hidden rounded-2xl border border-[var(--teal)]/20 bg-gradient-to-r from-[var(--teal-glow)] to-white/[0.025] divide-y divide-white/10 @3xl:grid-cols-3 @3xl:divide-y-0 @3xl:[&>a:nth-child(n+4)]:border-t @3xl:[&>a:not(:nth-child(3n))]:border-r @3xl:[&>a]:border-white/10"}>
        {links.map(({ href, label, icon, note }) =>
          <Link key={href} href={href} prefetch={false} className={compact
            ? "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.025] px-1 py-2 text-center text-xs font-semibold text-balance hover:bg-white/10 @xl:flex-row @xl:gap-2 @xl:text-sm"
            : "group flex items-center gap-4 px-5 py-4 hover:bg-white/5 focus-visible:-outline-offset-2 @4xl:py-5"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              className={compact ? "size-5 shrink-0 text-[var(--teal)]" : "size-7 shrink-0 text-[var(--teal)]"}><path d={icon} /></svg>
            {compact ? label : <>
              <span className="flex-1"><strong className="block leading-6 text-[var(--cream)]">{label}</strong>
                <span className="mt-1 block text-sm leading-5 text-[var(--text-secondary)]">{note}</span>
              </span>
              <span aria-hidden="true" className="text-[var(--teal)] transition-transform group-hover:translate-x-1">→</span>
            </>}
          </Link>
        )}
      </div>
      <div className={compact ? "mt-2 grid grid-cols-2 gap-x-4 text-sm @3xl:grid-cols-4" : "mt-4 grid grid-cols-2 items-center gap-x-5 @3xl:grid-cols-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-3 text-sm"}>
        <Link href="/learn/path" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">My learning path</Link>
        <Link href="/explore" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Scripture explorer</Link>
        <Link href="/learn/memorise" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Memorise Scripture</Link>
        <Link href="/churches/support" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Church community support</Link>
        <Link href="/discipleship" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Bible study in six languages</Link>
        <Link href="/courses" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Deeper Bible courses</Link>
        <Link href="/study-tools" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Bible study tools</Link>
        <Link href="/family" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Family Bible time</Link>
        <Link href="/mentorship" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4 hover:text-white">Christian mentorship</Link>
        <Link href="/churches" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">Church partnerships</Link>
        <Link href="/churches/leaders" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">Church leader resources</Link>
        <Link href="/churches/leadership" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">Church leadership development</Link>
      </div>
    </nav>
  );
}
