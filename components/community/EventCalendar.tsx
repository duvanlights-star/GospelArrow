"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { EventSave } from "@/components/community/GroupPreferences";
import { BookIcon } from "@/components/ui/Icons";
import { eventCalendar, eventStatus, eventTime, upcomingEvents, type PrayerEvent } from "@/lib/community/events";

type Props = {
  initialTime: string;
  origin: string;
  invitation: PrayerEvent | null;
  passages: Record<string, ReactNode>;
};

const colours = {
  peace: "bg-[var(--teal)]",
  gratitude: "bg-[var(--accent-hover)]",
  neighbours: "bg-[var(--sky)]",
};

function PrayerGuide({ event, passage, expanded }: { event: PrayerEvent; passage: ReactNode; expanded: boolean }) {
  const steps = [
    { title: "Read", minutes: 3, text: event.read },
    { title: "Pray", minutes: 7, text: event.pray },
    { title: "Respond", minutes: 5, text: event.respond },
  ];

  return (
    <details open={expanded} className="group/guide mt-5 border-y border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 py-2 text-sm font-bold text-[var(--accent-hover)] hover:text-white [&::-webkit-details-marker]:hidden">
        <BookIcon className="size-4 shrink-0" />
        <span>Prayer guide <span aria-hidden="true">·</span> {event.passage}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="ml-auto size-5 shrink-0 transition-transform group-open/guide:rotate-180">
          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ol className="max-w-3xl space-y-5 pt-3 pb-6">
        {steps.map(step => (
          <li key={step.title} className="grid gap-1 @lg:grid-cols-[7rem_1fr] @lg:gap-4">
            <h3 className="flex items-baseline gap-2 font-bold @lg:block">
              {step.title} <span className="text-xs font-medium text-[var(--teal)] @lg:block">{step.minutes} min</span>
            </h3>
            <div className="min-w-0">
              <p className="ga-reading-copy leading-7 text-[var(--text-secondary)]">{step.text}</p>
              {step.title === "Read" && passage}
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}

function EventCard({ event, zone, now, initialTime, origin, passage, invited, first }: {
  event: PrayerEvent; zone: string; now: Date; initialTime: string; origin: string;
  passage: ReactNode; invited: boolean; first: boolean;
}) {
  const status = eventStatus(event, now);
  const ended = status === "ended";
  const active = status === "in-progress";
  const { date, day, month, time } = eventTime(event, zone);
  const titleId = `prayer-${event.group}-${event.date}`;

  return (
    <article aria-labelledby={titleId} className={`ga-surface min-w-0 rounded-2xl p-4 @lg:p-6 ${active || invited ? "ring-1 ring-[var(--accent)]/50" : ""}`}>
      <div className="flex flex-wrap items-center gap-3 @lg:gap-5">
        <div aria-hidden="true" className="w-14 shrink-0 self-start overflow-hidden rounded-xl bg-[var(--cream)] text-center text-[#203629] @lg:w-[4.5rem]">
          <div className={`py-1 text-[11px] font-extrabold tracking-widest uppercase ${colours[event.group]}`}>{month}</div>
          <div className="ga-display py-1 text-3xl @lg:py-2 @lg:text-4xl">{day}</div>
        </div>
        <div className="min-w-0 flex-[1_1_10rem]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tracking-wider uppercase">
            {invited && <span className="text-[var(--accent-hover)]">Your invitation</span>}
            {active ? <span className="text-[var(--teal)]">In progress</span> :
              ended ? <span className="text-[var(--coral)]">Ended</span> :
              first && !invited && <span className="text-[var(--teal)]">Next up</span>}
          </div>
          <h2 id={titleId} className="ga-display mt-0.5 text-2xl leading-tight text-[var(--cream)] @lg:text-3xl">
            <Link href={{ pathname: "/community/events", query: { event: event.group, date: event.date } }}
              prefetch={false} aria-current={invited ? "page" : undefined} className="hover:text-[var(--accent-hover)]">
              {event.title}
            </Link>
          </h2>
          <time dateTime={event.startsAt} className="mt-1 flex flex-wrap gap-x-2 text-sm leading-6 text-[var(--text-secondary)]">
            <span>{date}</span>
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">{time} {zone === "UTC" ? "UTC" : "local"}</span>
          </time>
        </div>
        {!ended && <EventSave group={event.group} date={event.date} />}
      </div>
      {ended && (
        <p role="status" className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
          This prayer time has ended. You can still follow the guide or <a href="#upcoming" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">see upcoming times</a>.
        </p>
      )}
      <PrayerGuide event={event} passage={passage} expanded={invited || active} />
      <div className="mt-4 grid grid-cols-2 items-start gap-2 text-sm font-semibold @min-[33rem]:flex @min-[33rem]:flex-wrap @max-[33rem]:[&_button]:w-full @max-[33rem]:[&_button]:justify-center @max-[23rem]:[&_svg]:hidden">
        <Link href={{ pathname: "/community/groups", query: { group: event.group } }} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent-hover)] px-4 py-2 font-bold text-[#201e0e] hover:bg-[var(--cream)] @min-[33rem]:mr-auto">
          Join the group<span className="sr-only"> for {event.title}</span> <span aria-hidden="true">→</span>
        </Link>
        {!ended && (
          <>
            <a
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(eventCalendar(event, origin, new Date(initialTime)))}`}
              download={`gospelarrow-${event.group}-${event.date}.ics`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 px-2 py-2 text-[var(--text-secondary)] hover:border-current @min-[33rem]:px-3"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <path d="M10 2v10m-4-4 4 4 4-4M3 13v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" />
              </svg>
              Download .ics<span className="sr-only"> calendar file for {event.title}, {date}</span>
            </a>
            <CopyInvitation path={event.path} label="Copy invite" />
          </>
        )}
      </div>
    </article>
  );
}

export function EventCalendar({ initialTime, origin, invitation, passages }: Props) {
  const [stamp, setStamp] = useState(initialTime);
  const [localZone, setLocalZone] = useState("UTC");
  const [showUTC, setShowUTC] = useState(false);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const current = new Date();
      setStamp(current.toISOString());
      setLocalZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
      // Wake at the next start or finish rather than polling every minute.
      const [next] = upcomingEvents(current);
      const boundary = eventStatus(next, current) === "in-progress" ? next.endsAt : next.startsAt;
      timer = window.setTimeout(sync, Date.parse(boundary) - current.getTime() + 50);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  const now = new Date(stamp);
  const zone = showUTC ? "UTC" : localZone;
  const upcoming = upcomingEvents(now).filter(event => event.path !== invitation?.path);

  function card(event: PrayerEvent, first = false) {
    return (
      <EventCard key={event.path} event={event} now={now} zone={zone} initialTime={initialTime} origin={origin}
        passage={passages[event.group]} invited={event.path === invitation?.path} first={first} />
    );
  }

  return (
    <>
      <div className="my-4 flex min-h-11 flex-wrap items-center gap-x-5 text-sm font-semibold">
        <span className="text-[var(--text-secondary)]">{zone === "UTC" ? "Times in UTC" : `Your local time · ${zone.replaceAll("_", " ")}`}</span>
        {localZone !== "UTC" && (
          <button type="button" className="min-h-11 text-[var(--teal)] underline-offset-4 hover:underline" onClick={() => setShowUTC(value => !value)}>
            {showUTC ? "Show local time" : "Show UTC"}
          </button>
        )}
      </div>
      {invitation && card(invitation)}
      <section id="upcoming" aria-labelledby="upcoming-heading" className="scroll-mt-24 space-y-4">
        <h2 id="upcoming-heading" className={invitation ? "ga-display mt-8 text-2xl text-[var(--cream)]" : "sr-only"}>
          {invitation ? "Other prayer times" : "Upcoming prayer times"}
        </h2>
        {upcoming.map(event => card(event, !invitation && event === upcoming[0]))}
      </section>
    </>
  );
}
