import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { Passage } from "@/components/learn/Scripture";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { GroupRoom, MyGroups } from "@/components/community/GroupRoom";
import { eventTime, upcomingEvents, prayerSchedule, type PrayerEvent } from "@/lib/community/events";
import { journeys } from "@/lib/learn/journeys";

const groups = {
  peace: {
    art: "daniel",
    description: "Pray alongside people facing uncertainty, loss or a difficult week.",
    prayer: "Shepherd, stay with us in the valley. Help us to sit beside those who are hurting, even when we have no words.",
    prompt: "What small gesture could help someone feel less alone this week?",
  },
  gratitude: {
    art: "ruth",
    description: "Notice the grace of God in ordinary moments and give thanks together.",
    prayer: "Father, thank you for the kindness we receive without earning it. Help us share it freely today.",
    prompt: "What ordinary kindness have you noticed lately?",
  },
  neighbours: {
    art: "lydia",
    description: "Pray for your neighbourhood and find practical ways to welcome someone.",
    prayer: "Jesus, open our eyes to the people we pass by. Make space in our day for a conversation or a shared meal.",
    prompt: "What helps a newcomer feel welcome at a shared table?",
  },
} as const;

type Props = { searchParams: Promise<{ group?: string | string[] }> };
type Slot = (typeof prayerSchedule)[number];
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const heading = "ga-display text-[2rem] leading-tight text-balance text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl";
const eyebrow = "text-xs font-bold tracking-[0.12em] text-[var(--teal)] uppercase";

function selection(value: string | string[] | undefined) {
  return prayerSchedule.find(item => item.group === value);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { group } = await searchParams;
  const slot = selection(group);
  return {
    title: slot ? slot.title + " · Prayer group" : "Prayer groups",
    description: slot ? groups[slot.group].description : "Find a GospelArrow prayer group, follow a Scripture guide and meet for a weekly time of prayer.",
    robots: !slot && group !== undefined ? { index: false } : undefined,
  };
}

function NextPrayer({ event }: { event: PrayerEvent }) {
  const when = eventTime(event);
  return (
    <Link href={event.path} prefetch={false} className="group flex min-h-12 flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--teal)]">
      <span>
        <span className="block text-xs font-medium text-[var(--text-secondary)]">Weekly prayer · 15 minutes</span>
        <time dateTime={event.startsAt} className="mt-1 block group-hover:underline">{when.date} · {when.time} UTC</time>
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

function Directory({ invalid, events }: { invalid: boolean; events: PrayerEvent[] }) {
  return (
    <>
      {invalid && <p role="status" className="mb-3 text-sm text-[var(--accent-hover)]">That prayer group is unavailable. Choose a group below.</p>}
      <h1 className={heading}>Prayer groups</h1>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
        Choose a group to pray with. Read a prayer on your own, join the conversation, or set aside a few minutes at the same time each week.
      </p>
      <MyGroups />
      <div className="mt-6 grid items-stretch gap-5 @3xl:grid-cols-3">
        {prayerSchedule.map(({ group, title, passage }) => (
          <article key={group} className="ga-surface flex min-w-0 flex-col overflow-hidden rounded-2xl">
            <Link href={{ pathname: "/community/groups", query: { group } }} className="group flex flex-1 flex-col focus-visible:-outline-offset-2">
              <div className="relative aspect-[2/1] overflow-hidden">
                <StoryArtwork slug={groups[group].art} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className={eyebrow}>{passage}</p>
                <h2 className="ga-display mt-2 text-2xl leading-tight text-[var(--cream)] @5xl:text-3xl">{title}</h2>
                <p className="mt-3 mb-4 text-sm leading-6 text-[var(--text-secondary)]">{groups[group].description}</p>
                <span className="mt-auto text-sm font-bold text-[var(--accent-hover)] group-hover:underline">Visit group <span aria-hidden="true">→</span></span>
              </div>
            </Link>
            <div className="mx-5 border-t border-white/10 py-4">
              <NextPrayer event={events.find(item => item.group === group)!} />
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">Each group has its own conversation. Sign in and choose Join to read or reply. There’s no public membership list.</p>
    </>
  );
}

function Group({ slot, event }: { slot: Slot; event: PrayerEvent }) {
  const { group, title, passage } = slot;
  const { description, prompt, prayer, art } = groups[group];
  const journey = journeys.find(item => item.slug === group)!;
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <p className="mt-2 leading-7 text-[var(--text-secondary)]">{description}</p>
      <div className="mt-6 grid items-start gap-5 @3xl:grid-cols-[minmax(0,1.4fr)_minmax(16rem,1fr)]">
        <article className="relative isolate self-stretch overflow-hidden rounded-2xl bg-[#141f17] p-5 @lg:p-7">
          <div className="absolute inset-0 -z-10 overflow-hidden opacity-20 [container-type:size]">
            <div className="absolute top-0 left-1/2 h-full w-[max(100%,200cqh)] -translate-x-1/2">
              <StoryArtwork slug={art} />
            </div>
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101d12] to-[#101d12]/30" />
          <h2 className={eyebrow}>A prayer for today</h2>
          <p className="my-4 max-w-xl font-serif text-2xl leading-snug text-[var(--cream)] @lg:text-[1.65rem]">{prayer}</p>
          <Passage reference={passage} primary />
        </article>
        <aside className="ga-surface flex flex-col justify-center gap-3 rounded-2xl p-5">
          <NextPrayer event={event} />
          <div className="border-y border-white/10 py-3">
            <h2 className="text-xs text-[var(--text-secondary)]">Five-stage journey</h2>
            <Link href={{ pathname: "/learn/journeys", query: { journey: group } }} className={link}>{journey.title} →</Link>
          </div>
          <CopyInvitation path={`/community/groups?group=${group}`} label="Copy group link" />
        </aside>
      </div>
      <GroupRoom key={group} group={group} title={title} prompt={prompt} />
    </>
  );
}

export default async function GroupsPage({ searchParams }: Props) {
  const { group } = await searchParams;
  const slot = selection(group);
  const events = upcomingEvents();
  return (
    <AppShell pageHeader={{ eyebrow: "Community", title: "Prayer groups", description: "Find a group and pray together." }}>
      <ReadingTitle title={slot ? slot.title + " · Prayer group" : "Prayer groups"} />
      <div className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-5">
          {slot ? <Link className={link} href="/community/groups">← All prayer groups</Link> : <Link className={link} href="/community">← Community</Link>}
          <Link className={link} href="/community/events">Prayer calendar →</Link>
        </div>
        {slot ? <Group slot={slot} event={events.find(item => item.group === slot.group)!} /> :
          <Directory invalid={group !== undefined} events={events} />}
        <div className="mt-6 flex flex-wrap gap-x-6 border-t border-white/10 pt-3">
          <Link href="/churches/support?role=seek&need=prayer" prefetch={false} className={link}>Prepare a private prayer request →</Link>
          <Link href="/learn/journeys" className={link}>Spiritual growth journeys →</Link>
          <Link href="/community" className={link}>Fellowship Chat →</Link>
        </div>
      </div>
    </AppShell>
  );
}
