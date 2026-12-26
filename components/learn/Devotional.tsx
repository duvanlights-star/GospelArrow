import Link from "next/link";
import { PlanLink, ReadingCheck, ReadingCompletion, ReadingControls, ReadingProgress, ReadingStatus } from "@/components/learn/ReadingControls";
import { ReadingDiscussion } from "@/components/learn/ReadingDiscussion";
import { FaithInAction } from "@/components/learning/FaithInAction";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { FeaturedScripture } from "@/components/learn/Scripture";
import { readingPlans, type Devotion } from "@/lib/learn/devotions";
import { dailyReading, planHref, planReading, type ReadingPlan } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";

const eyebrow = "text-xs font-bold tracking-[0.14em] text-[var(--accent-hover)] uppercase";
const pageTitle = "ga-display mt-3 text-[2rem] leading-[1.12] text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl";
const linkStyle = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] hover:underline underline-offset-4";
const columns = "grid items-start gap-8 [overflow-wrap:anywhere] @4xl:grid-cols-[minmax(0,1fr)_17rem] @4xl:gap-10 @5xl:gap-16";

function devotionId(devotion: Devotion) {
  return `devotion:${devotion.slug}`;
}

function Reflection({ devotion }: { devotion: Devotion }) {
  const { title, passage, reflection, action, prayer } = devotion;
  const id = devotionId(devotion);
  return (
    <>
      <h1 className={pageTitle}>{title}</h1>
      <ReadingControls id={id} />
      <div className="mt-6"><FeaturedScripture reference={passage} excerpt={devotionVerse(devotion)} /></div>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Reflection</h2>
        <p className="ga-reading-copy mt-3 leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{reflection}</p>
      </section>
      <section className="mt-7 rounded-2xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] p-5">
        <h2 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">Put it into practice</h2>
        <p className="ga-reading-copy mt-2 leading-7">{action}</p>
        <FaithInAction reading={devotion.slug} />
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold">A prayer</h2>
        <p className="ga-reading-copy mt-3 font-serif text-xl leading-8 text-[var(--cream)] @lg:text-2xl">{prayer}</p>
      </section>
      <div className="mt-8"><ReadingCompletion id={id} /></div>
      <a href={"/learn/offline?reading=" + devotion.slug} download={"gospelarrow-" + devotion.slug + ".txt"} className={linkStyle}>Download this Bible study (TXT) ↓</a>
      <ReadingDiscussion id={id} />
    </>
  );
}

export function DailyDevotional() {
  const { devotion, date, dateLabel } = dailyReading();
  return (
    <div className={columns}>
      <article key={date} className="min-w-0">
        <p className={eyebrow}>Daily devotional <span aria-hidden="true">·</span> <time dateTime={date}>{dateLabel}</time></p>
        <Reflection devotion={devotion} />
        <Link prefetch={false} href={{ pathname: "/learn/encouragement", query: { reading: devotion.slug } }} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] hover:underline">
          Daily encouragement <span aria-hidden="true">→</span>
        </Link>
        <Link prefetch={false} href="/learn/week" className="ml-0 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--teal)] hover:underline @lg:ml-6">
          This week’s guide <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-3 border-t border-white/10 pt-5 text-sm leading-6 text-[var(--text-secondary)]">
          A new reading appears each day at midnight UTC in a 30-day cycle.
        </p>
      </article>
      <aside className="ga-surface overflow-hidden rounded-2xl @4xl:sticky @4xl:top-24" aria-labelledby="more-reading">
        <div className="relative aspect-[2/1]"><StoryArtwork slug="peter" /></div>
        <div className="px-5 py-5">
          <h2 className="ga-display text-2xl text-[var(--cream)]" id="more-reading">Read at your pace</h2>
          <p className="mt-2 mb-3 text-sm leading-6 text-[var(--text-secondary)]">When you mark a reading complete, it counts towards every plan that includes it.</p>
          {readingPlans.map(plan => (
            <PlanLink key={plan.slug} title={plan.title} ids={plan.days.map(devotionId)} start={planHref(plan, 1)} compact />
          ))}
        </div>
      </aside>
    </div>
  );
}

function PlanOverview({ invalid }: { invalid: boolean }) {
  return (
    <section>
      <p className={eyebrow}>Read at your pace</p>
      <h1 className={pageTitle}>Bible reading plans</h1>
      {invalid && <p role="status" className="mt-5 text-sm text-[var(--accent-hover)]">That reading is unavailable. Choose a plan below.</p>}
      <p className="mt-4 max-w-2xl leading-7 text-[var(--text-secondary)]">Each day includes a reading, a reflection, one practical step and a prayer. Mark any of the first seven days complete and it counts towards both plans.</p>
      <ReadingStatus announce errorsOnly />
      <div className="mt-7 grid gap-6 @2xl:grid-cols-2">
        {readingPlans.map(plan => (
          <article key={plan.slug} className="ga-surface flex min-w-0 flex-col overflow-hidden rounded-2xl">
            <div className="relative aspect-[2/1]">
              <StoryArtwork slug={plan.slug === "meet-jesus" ? "mary-magdalene" : "lydia"} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 text-sm font-semibold text-white">{plan.days.length} days</p>
            </div>
            <div className="flex flex-1 flex-col items-start p-5 sm:p-6">
              <h2 className="ga-display text-3xl text-[var(--cream)]">{plan.title}</h2>
              <p className="mt-3 mb-5 flex-1 leading-7 text-[var(--text-secondary)]">{plan.description}</p>
              <PlanLink title={plan.title} ids={plan.days.map(devotionId)} start={planHref(plan, 1)} />
              <DayPicker plan={plan} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function DayPicker({ plan, current }: { plan: ReadingPlan; current?: number }) {
  return (
    <details className="group/days mt-4 w-full border-t border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--accent-hover)] hover:text-white [&::-webkit-details-marker]:hidden">
        <span>Choose a day<span className="sr-only"> in {plan.title}</span></span>
        <span aria-hidden="true" className="text-lg group-open/days:rotate-180">⌄</span>
      </summary>
      <nav aria-label={`Days in ${plan.title}`} className="max-h-[min(50dvh,26rem)] overflow-y-auto overscroll-contain pb-2">
        <ol>
          {plan.days.map((reading, index) => (
            <li key={reading.slug}>
              <Link
                href={planHref(plan, index + 1)}
                prefetch={false}
                aria-current={current === index + 1 ? "page" : undefined}
                className="flex min-h-11 items-start gap-3 rounded-lg px-2 py-2 text-sm leading-5 text-[var(--text-secondary)] hover:bg-white/5 hover:text-white aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--cream)]"
              >
                <span className="shrink-0 font-semibold text-[var(--accent-hover)] tabular-nums"><span className="sr-only">Day </span>{String(index + 1).padStart(2, "0")}</span>
                <span className="flex-1">{reading.title}<span className="mt-0.5 block text-xs text-[var(--text-secondary)]">{reading.passage}</span></span>
                <ReadingCheck id={devotionId(reading)} />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}

function PlanNavigation({ plan, day }: { plan: ReadingPlan; day: number }) {
  const atEnd = day === plan.days.length;
  const longerPlan = readingPlans.find(item => item.slug === "follow-jesus");
  return (
    <nav aria-label="Previous and next readings" className="mt-8 flex flex-wrap items-center justify-between gap-x-4 border-t border-white/15 pt-4">
      {day > 1 && <Link className={linkStyle} rel="prev" href={planHref(plan, day - 1)}>← Day {day - 1}</Link>}
      {!atEnd ? (
        <Link className={`${linkStyle} ml-auto`} rel="next" href={planHref(plan, day + 1)}>Day {day + 1} · {plan.days[day].title} →</Link>
      ) : plan.slug === "meet-jesus" && longerPlan ? (
        <Link className={linkStyle} href={planHref(longerPlan, day + 1)}>Continue with Follow Jesus · Day {day + 1} →</Link>
      ) : (
        <Link className={linkStyle} href="/learn?section=daily">Today’s devotional →</Link>
      )}
    </nav>
  );
}

export function ReadingPlans({ plan: slug, day }: { plan?: string | string[]; day?: string | string[] }) {
  const reading = planReading(slug, day);
  if (!reading) return <PlanOverview invalid={slug !== undefined || day !== undefined} />;
  const { plan, number, devotion } = reading;
  return (
    <div key={plan.slug + number} className={columns}>
      <aside aria-label="Reading plan" className="ga-surface min-w-0 rounded-2xl px-5 pt-2 pb-1 @4xl:sticky @4xl:top-24 @4xl:col-start-2 @4xl:row-start-1">
        <Link className={linkStyle} href="/learn?section=plans">← All plans</Link>
        <p className="flex flex-wrap items-baseline justify-between gap-2 font-semibold">{plan.title}<span className="text-sm text-[var(--text-secondary)]">Day {number} of {plan.days.length}</span></p>
        <div className="mt-3">
          <ReadingProgress ids={plan.days.map(devotionId)} label={plan.title} unit="day" />
        </div>
        <DayPicker plan={plan} current={number} />
      </aside>
      <article className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
        <p className={`hidden @4xl:block ${eyebrow}`}>{plan.title} · Day {number}</p>
        <Reflection devotion={devotion} />
        <PlanNavigation plan={plan} day={number} />
      </article>
    </div>
  );
}
