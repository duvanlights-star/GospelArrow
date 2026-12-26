"use client";

import type { Route } from "next";
import Link from "next/link";
import { ReadingStatus } from "@/components/learn/ReadingControls";
import { useReading } from "@/components/learn/ReadingProvider";
import type { AchievementCatalogue } from "@/lib/learn/achievement-catalogue";
import { achievements } from "@/lib/learn/achievements";
import { pathProgress } from "@/lib/learn/practice-progress";

const icons = {
  book: "M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14M6 9l2 .5M6 13l2 .5m8-4 2-.5m-2 4.5 2-.5",
  sun: "M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M3 9l2 2m16-2-2 2M8 21h8",
  lamp: "m5 21 2-13h10l2 13H5Zm-1-13h16M9 8V6a3 3 0 0 1 6 0v2m-3 4c-6 7 6 7 0 0Z",
  leaf: "M12 21v-7C12 6 16 3 22 3c0 7-3 11-10 11Zm0 3C6 17 2 14 2 8c6 0 10 3 10 9Z",
  mountain: "M1 20 9 6l8 14H1Zm12-7 3-5 7 12h-6M6 11l3 2 3-2M9 6V2h5l-1 1 1 1H9",
  scroll: "M7 3h12a3 3 0 0 1 3 3v2h-4V5a2 2 0 0 1 2-2M18 8v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-2h10v2a3 3 0 0 0 3 3M5 16V5a2 2 0 0 1 2-2m2 5h5m-5 4h3",
  heart: "M12 21 3.8 12.7a5.6 5.6 0 0 1 7.9-8l.3.4.3-.4a5.6 5.6 0 0 1 7.9 8Z M8 12l3 3 5-6",
  world: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
};

function Badge({ icon, earned }: { icon: keyof typeof icons; earned: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={earned ? "size-16 shrink-0 text-[var(--accent-hover)]" : "size-16 shrink-0 text-[var(--teal)]"} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="30" fill="currentColor" fillOpacity={earned ? "0.15" : "0.04"} strokeOpacity=".35" />
      <circle cx="32" cy="32" r="25" strokeDasharray={earned ? undefined : "2 5"} />
      <path d={icons[icon]} transform="translate(15.2 15.2) scale(1.4)" strokeWidth="1.6" />
      {earned && <g><circle cx="52" cy="52" r="10" fill="currentColor" /><path d="m47 52 3 3 6-7" stroke="#1b2c24" strokeWidth="2.5" /></g>}
    </svg>
  );
}

type Props = { catalogue: AchievementCatalogue };
const note = "text-sm leading-6 text-[var(--text-secondary)]";
const link = "text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline";

export function Achievements({ catalogue }: Props) {
  const { ready, state, scope } = useReading();
  const { items, earned } = achievements(catalogue, state.completed);
  return (
    <>
      <ReadingStatus announce errorsOnly={ready} />
      {ready && <>
        <div className="my-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-white/10 py-4">
          <p role="status" className="text-lg font-bold text-[var(--accent-hover)]">{earned} of {items.length} earned</p>
          <p className={note + " min-w-[min(100%,18rem)] flex-1"}>
            {scope === "account" ? "Only you see your account achievements on GospelArrow." :
              scope === "session" ? "Storage unavailable. Progress lasts only for this visit." :
              "Guest achievements are visible to anyone using this browser while signed out."}
            {" "}Badges update when you mark or undo a completion. Your prayers and messages never count.
          </p>
        </div>
        <ul className="grid gap-4 @2xl:grid-cols-2">
          {items.map(item => (
            <li key={item.icon} className={"flex flex-col rounded-2xl border p-5 @lg:p-6 " + (item.earned ? "border-[var(--accent)]/35 bg-gradient-to-br from-[var(--accent)]/10 to-transparent" : "border-white/10 bg-white/[0.025]")}>
              <div className="mb-4 flex items-center gap-4">
                <Badge icon={item.icon} earned={item.earned} />
                <div>
                  <p className="text-xs font-bold tracking-widest text-[var(--teal)] uppercase">{item.earned ? "Earned" : item.count ? "In progress" : "To explore"}</p>
                  <h2 className="ga-display mt-1 text-2xl leading-tight text-[var(--cream)]">{item.name}</h2>
                </div>
              </div>
              <p className={note + " mb-3"}>{item.detail}</p>
              <div className="mt-auto flex items-center gap-3 text-xs font-semibold">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className={item.earned ? "h-full bg-[var(--accent)]" : "h-full bg-[var(--teal)]"} style={{ width: item.count / item.goal * 100 + "%" }} />
                </div>
                {item.count} of {item.goal}
              </div>
              <Link prefetch={false} href={item.href as Route} className={link + " mt-1 inline-flex min-h-11 items-center gap-2 self-start"}>
                {item.link} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </>}
    </>
  );
}

export function AchievementSummary({ catalogue }: Props) {
  const { state } = useReading();
  const { earned, items } = achievements(catalogue, state.completed);
  return (
    <nav aria-label="Personal reflection" className="mt-5 grid gap-3 @xl:grid-cols-2">
      <Link prefetch={false} href="/learn/achievements" className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 hover:border-[var(--accent)]">
        <Badge icon="leaf" earned={earned > 0} />
        <span><strong className="block text-[var(--cream)]">My achievements</strong><span className={link}>{earned} of {items.length} earned →</span></span>
      </Link>
      <Link prefetch={false} href="/journal" className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-4 hover:border-[var(--accent)]">
        <strong className="text-[var(--cream)]">Prayer journal</strong>
        <span className={link}>Take a moment to pray →</span>
      </Link>
    </nav>
  );
}

export function StudyLibrary({ catalogue }: Props) {
  const { state } = useReading();
  const paths = catalogue.studies.filter(path => path.ids.some(id => state.completed.includes(id)));
  return (
    <section>
      <h2 className="ga-display text-2xl text-[var(--cream)]">Bible study groups</h2>
      <ul className="divide-y divide-white/10">
        {paths.map(path => {
          const { next, count } = pathProgress(path, state.completed);
          return <li key={path.slug}>
            <Link prefetch={false} className="group flex flex-wrap items-center justify-between gap-2 py-3" href={{ pathname: "/community/studies", query: { group: path.slug, session: next || 1 }, hash: "study-session" }}>
              <span><strong className="block">{path.title}</strong><span className={note}>{count} of {path.ids.length} sessions complete</span></span>
              <span className={link}>{next ? "Resume at session " + next : "Revisit study"} →</span>
            </Link>
          </li>;
        })}
      </ul>
      <Link prefetch={false} className={link + " inline-flex min-h-11 items-center"} href="/community/studies">Explore all Bible studies →</Link>
    </section>
  );
}
