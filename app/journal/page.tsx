import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PrayerJournal } from "@/components/journal/PrayerJournal";
import { BookIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Prayer journal",
  description: "A private space for prayer and reflection.",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default function JournalPage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Personal", title: "Prayer journal", description: "Space for quiet reflection" }}>
      <div className="@container mx-auto max-w-6xl">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <div>
            <h1 className="ga-display text-4xl text-[var(--cream)] sm:text-5xl">Prayer journal</h1>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)] sm:text-base">Bring a hope, a worry or a word of thanks to God.</p>
          </div>
          <Link href={{ pathname: "/learn/encouragement" }} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--teal)] hover:underline">
            <BookIcon /> Today’s encouragement <span aria-hidden="true">→</span>
          </Link>
        </header>
        <PrayerJournal />
      </div>
    </AppShell>
  );
}
