import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { CaseExercise } from "@/components/leadership/CaseExercise";
import { GardenPath } from "@/components/leadership/GardenPath";
import { coachingNote, developmentPlan, leadershipModule, modules } from "@/lib/leadership/track";
import { absoluteUrl, siteUrl } from "@/lib/seo";

const title = "Church leadership development";
const description = "Practise servant leadership, listening, Bible study preparation and equipping others through four Scripture readings, case exercises and coaching plans.";
const path = "/churches/leadership";
const url = absoluteUrl(path);
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const heading = "ga-display text-2xl leading-tight text-[var(--cream)]";
const body = "leading-7 text-[var(--text-secondary)]";
type Resource = ReturnType<typeof leadershipModule>;

function ModuleLinks({ position }: { position: number }) {
  return (
    <nav id="modules" aria-label="Leadership modules" className="scroll-mt-24">
      <ol className="grid gap-2 @xs:grid-cols-2 @3xl:grid-cols-4">
        {modules.map((item, index) => (
          <li key={item.slug}>
            <Link prefetch={false} href={{ pathname: path, query: { module: item.slug } }}
              aria-current={index === position ? "page" : undefined}
              className="flex h-full min-h-12 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm font-bold text-[var(--text-secondary)] hover:border-[var(--accent)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--cream)] @lg:min-h-16">
              <span className="ga-display text-xl text-[var(--accent-hover)]">0{index + 1}</span>
              {item.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Reading({ resource }: { resource: Resource }) {
  const { passage, verses, selected, study } = resource;
  return (
    <>
      <details className="group ga-surface rounded-2xl">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 font-bold text-[var(--teal)] hover:underline hover:underline-offset-4 [&::-webkit-details-marker]:hidden">
          <span>Read {passage}<span className="mt-1 block text-xs font-medium text-[var(--text-secondary)]">World English Bible</span></span>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5 shrink-0 group-open:rotate-180">
            <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="space-y-3 px-4 pb-5 font-serif text-lg leading-8 text-[var(--cream)] @lg:px-6">
          {verses.map(verse => (
            <p key={verse.number}><sup className="me-1.5 font-sans text-xs font-bold text-[var(--accent-hover)]">{verse.number}</sup>{verse.text}</p>
          ))}
        </div>
      </details>
      <p className={body + " mt-4"}>{selected.reflection}</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <Link prefetch={false} className={link} href={study}>Full Bible lesson →</Link>
        <Link prefetch={false} className={link} href={resource.compare}>Compare passages in study tools →</Link>
      </div>
    </>
  );
}

function Fieldwork({ resource }: { resource: Resource }) {
  const { selected, leaders, mentor } = resource;
  return (
    <section aria-labelledby="fieldwork" className="ga-surface min-w-0 rounded-2xl p-4 @lg:p-6">
      <h3 id="fieldwork" className={heading}>Field practice</h3>
      <ol className="mt-4 space-y-4">
        {selected.practice.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--teal-glow)] text-sm font-bold text-[var(--teal)]">{index + 1}</span>
            <p className={body}>{step}</p>
          </li>
        ))}
      </ol>
      <Link prefetch={false} className={link + " mt-2"} href={leaders}>Open the leader guide →</Link>
      <h3 className={heading + " mt-3 border-t border-[var(--border-subtle)] pt-5"}>Coach debrief</h3>
      <p className={body + " mt-2"}>{coachingNote}</p>
      <ul className="mt-3 list-disc space-y-2 ps-5 leading-7 marker:text-[var(--teal)]">
        {selected.debrief.map(item => <li key={item} className="ps-1">{item}</li>)}
      </ul>
      <Link prefetch={false} className={link + " mt-2"} href={mentor}>Mentoring questions →</Link>
    </section>
  );
}

export default async function LeadershipPage({ searchParams }: { searchParams: Promise<{ module?: string | string[] }> }) {
  const resource = leadershipModule((await searchParams).module);
  const { selected, position, invalid } = resource;
  const next = modules[position + 1];
  const plan = "data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + developmentPlan(resource, siteUrl));
  return (
    <AppShell pageHeader={{ eyebrow: "Churches", title, description: "Practise a leadership skill with Scripture and a coach." }}>
      <article className="@container mx-auto max-w-6xl [overflow-wrap:anywhere]">
        <header className="mb-5 flex items-center justify-between gap-6">
          <div className="min-w-0">
            <Link className={link} prefetch={false} href="/churches">← Church partnerships</Link>
            <h1 className="ga-display mt-1 text-[clamp(2.15rem,6.2cqw,3.8rem)] leading-[1.07] text-[var(--cream)]">{title}</h1>
            <p className={body + " mt-3 max-w-2xl"}>Choose a skill, read the passage and try a real-life dilemma. Take one small step this week, then talk it over with a coach.</p>
          </div>
          <div className="hidden w-[28%] max-w-72 shrink-0 @lg:block"><GardenPath /></div>
        </header>
        {invalid && <p role="status" className="mb-3 text-sm text-[var(--accent-hover)]">That module is unavailable. Showing the first module.</p>}
        <ModuleLinks position={position} />
        <section id="module" tabIndex={-1} aria-labelledby="skill" className="mt-8 scroll-mt-24 rounded-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-auto basis-80">
              <p className="text-sm font-bold text-[var(--teal)]">Module {position + 1} of {modules.length} · {selected.title}</p>
              <h2 id="skill" className="ga-display mt-1 text-3xl leading-tight text-[var(--cream)] @lg:text-4xl">{selected.question}</h2>
            </div>
            <a href={plan} download={"gospelarrow-leadership-" + selected.slug + ".txt"}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-center text-sm font-bold text-[var(--bg-primary)] hover:bg-[var(--accent-hover)]">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5 shrink-0">
                <path d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Download development plan <span className="text-xs font-medium">(TXT)</span></span>
            </a>
          </div>
          <div className="grid items-start gap-6 @4xl:grid-cols-[1.4fr_1fr] @5xl:gap-10">
            <div className="min-w-0">
              <Reading resource={resource} />
              <section aria-labelledby="case" className="mt-4 border-t border-[var(--border-subtle)] pt-5">
                <h3 id="case" className={heading}>Consider this case</h3>
                <p className="mt-2 leading-7">{selected.scenario}</p>
                <CaseExercise key={selected.slug} options={selected.options} />
              </section>
            </div>
            <Fieldwork resource={resource} />
          </div>
          <section aria-labelledby="prayer" className="mt-7 border-s-2 border-[var(--accent)] ps-5">
            <h3 id="prayer" className="text-sm font-bold text-[var(--accent-hover)]">Prayer</h3>
            <p className="mt-1 max-w-3xl font-serif text-xl leading-8 text-[var(--cream)]">{selected.prayer}</p>
          </section>
        </section>
        <nav className="mt-6 flex flex-wrap items-center justify-between gap-x-6 border-t border-[var(--border-subtle)] pt-3" aria-label="Continue learning">
          <Link className={link} prefetch={false} href="/churches/support?role=organise">Plan church support →</Link>
          <Link className={link} prefetch={false} href={{ pathname: "/family" }}>Explore Bible study as a family →</Link>
          {next ? (
            <Link className={link} prefetch={false} href={{ pathname: path, query: { module: next.slug }, hash: "module" }}>Next module · {next.title} →</Link>
          ) : <a className={link} href="#modules">↑ Revisit a module</a>}
        </nav>
      </article>
    </AppShell>
  );
}
