import type { Metadata } from "next";
import Link from "next/link";
import { EventCalendar } from "@/components/community/EventCalendar";
import { AppShell } from "@/components/layout/AppShell";
import { Passage } from "@/components/learn/Scripture";
import { eventOccurrence, prayerSchedule } from "@/lib/community/events";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Community prayer calendar",
  description: "Join a weekly prayer time, read Scripture and follow a 15-minute guide on your own or with a GospelArrow prayer group.",
  alternates: { canonical: "/community/events" },
};

type EventQuery = { event?: string | string[]; date?: string | string[] };

export default async function EventsPage({ searchParams }: { searchParams: Promise<EventQuery> }) {
  const { event, date } = await searchParams;
  const invitation = eventOccurrence(event, date);
  const invalid = !invitation && (event !== undefined || date !== undefined);
  // Keep the Scripture collection on the server. Only these three passages
  // travel with the calendar, including when a guest opens an older invite.
  const passages = Object.fromEntries(prayerSchedule.map(slot => [
    slot.group, <Passage key={slot.group} reference={slot.passage} primary />,
  ]));

  return (
    <AppShell pageHeader={{ eyebrow: "Community", title: "Prayer calendar", description: "Weekly prayer with GospelArrow groups." }}>
      <div className="@container mx-auto max-w-4xl [overflow-wrap:anywhere]">
        <Link href="/community" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] hover:underline">
          <span aria-hidden="true">←</span> Community
        </Link>
        <h1 className="ga-display mt-1 text-4xl text-[var(--cream)] @lg:text-5xl">Prayer calendar</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
          Set aside 15 minutes for prayer. Each group has a weekly time and a self-guided reading.
          Pray quietly on your own or sign in to join the group chat.
        </p>
        {invalid && (
          <p role="status" className="mt-5 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/5 p-4 text-sm leading-6 text-[var(--accent-hover)]">
            That invitation doesn’t match a scheduled prayer time. The next times for all three groups are below.
          </p>
        )}
        <EventCalendar
          key={invitation?.path ?? "upcoming"}
          initialTime={new Date().toISOString()}
          invitation={invitation}
          origin={siteUrl}
          passages={passages}
        />
      </div>
    </AppShell>
  );
}
