import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PrivateMessage } from "@/components/support/PrivateMessage";
import { SupportPlan } from "@/components/support/SupportPlan";
import { WelcomeTable } from "@/components/support/WelcomeTable";
import { absoluteUrl } from "@/lib/seo";
import { needs, roles, supportGuide, supportPath, type SupportQuery } from "@/lib/support/guides";

const title = "Church community support";
const description = "Ask for a meal, company, a listening ear, help with an errand or prayer. Find words for a private conversation and make an offline plan with trusted adults at your church.";
const url = absoluteUrl("/churches/support");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const body = "leading-7 text-[var(--text-secondary)]";
type Guide = ReturnType<typeof supportGuide>;

function Choices({ role, need }: Guide) {
  return (
    <div className="grid gap-3 border-y border-[var(--border-subtle)] py-4">
      <nav aria-label="Choose your role" className="grid gap-2 @lg:grid-cols-3">
        {roles.map(item => (
          <Link key={item.id} href={supportPath(item.id, need.id)} prefetch={false} scroll={false}
            aria-current={item === role ? "page" : undefined}
            className="flex min-h-12 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 font-semibold hover:border-[var(--accent)] aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)] @3xl:min-h-16 @3xl:px-5">
            <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-sm">{item === role && "✓"}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <nav aria-label="Choose a need" className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="me-2 w-full text-sm font-medium text-[var(--text-secondary)] @2xl:w-auto">What would help?</span>
        {needs.map(item => (
          <Link key={item.id} href={supportPath(role.id, item.id)} prefetch={false} scroll={false}
            aria-current={item === need ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-transparent px-3 py-1 text-sm font-semibold text-[var(--teal)] hover:underline hover:underline-offset-4 aria-[current=page]:border-[var(--teal)] aria-[current=page]:bg-[var(--teal-glow)]">
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Reading({ scripture, need }: Guide) {
  return (
    <section aria-labelledby="support-reading" className="grid items-start gap-6 @3xl:grid-cols-[1.25fr_1fr] @5xl:gap-10">
      <div className="border-s-2 border-[var(--accent)] ps-5">
        <h2 id="support-reading" className="font-bold text-[var(--accent-hover)]">{scripture.verse} <span className="text-sm font-normal">· World English Bible</span></h2>
        <blockquote className="mt-2 font-serif text-xl leading-8 text-[var(--cream)]">{scripture.text}</blockquote>
        <p className={body + " mt-2"}>{scripture.reflection}</p>
        <div className="mt-1 flex flex-wrap gap-x-6">
          <Link prefetch={false} className={link} href={scripture.explore}>Explore {scripture.passage} →</Link>
          <Link prefetch={false} className={link} href="/learn/path">Follow a learning path →</Link>
        </div>
      </div>
      <div>
        <h3 className="ga-display text-2xl text-[var(--cream)]">On GospelArrow</h3>
        <p className={body + " mt-2"}>Read a prayer guide on your own or sign in to join the conversation. Group chats are shared spaces. Leave out personal requests, names and contact details.</p>
        <div className="mt-1 flex flex-wrap gap-x-6">
          <Link prefetch={false} className={link} href={need.id === "prayer" ? "/community/groups?group=peace" : "/community/groups?group=neighbours"}>Prayer group →</Link>
          <Link prefetch={false} className={link} href={need.id === "prayer" ? "/community?starter=prayer" : "/community?starter=encouragement"}>Fellowship Chat →</Link>
        </div>
      </div>
    </section>
  );
}

export default async function SupportPage({ searchParams }: { searchParams: Promise<SupportQuery> }) {
  const guide = supportGuide(await searchParams);
  const { journey, role, need } = guide;
  const selection = supportPath(role.id, need.id);
  return (
    <AppShell pageHeader={{ eyebrow: "Churches", title, description: "A private conversation and a practical plan." }}>
      <article className="@container mx-auto max-w-6xl space-y-7 [overflow-wrap:anywhere] @3xl:space-y-9">
        <header className="flex items-center justify-between gap-5">
          <div className="min-w-0">
            <Link href="/churches" className={link} prefetch={false}>← Church partnerships</Link>
            <h1 className="ga-display mt-1 text-[clamp(2.15rem,6.1cqw,3.8rem)] leading-[1.07] text-balance text-[var(--cream)]">{title}</h1>
            <p className={body + " mt-3 max-w-2xl"}>Find words to ask for help or offer it to someone you know. This page helps you plan locally. It doesn’t alert a church or connect you to a live responder.</p>
          </div>
          <div className="hidden w-[30%] max-w-80 shrink-0 @lg:block"><WelcomeTable /></div>
        </header>
        <Choices {...guide} />
        {guide.invalid && <p role="status" className="text-sm text-[var(--accent-hover)]">We replaced an unavailable choice. Check the role and need above.</p>}
        <section aria-labelledby="first-step" className="grid items-start gap-5 @4xl:grid-cols-[1.3fr_1fr] @5xl:gap-10">
          <div className="min-w-0">
            <h2 id="first-step" aria-live="polite" className="ga-display text-3xl leading-tight text-[var(--cream)] @lg:text-4xl">{journey.title}</h2>
            <ol className="mt-4 space-y-3">
              {journey.steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--teal-glow)] text-sm font-bold text-[var(--teal)]">{index + 1}</span>
                  <p className={body}>{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-2 flex flex-wrap gap-x-6">
              <a className={link} href="#support-plan">Make a support plan ↓</a>
              <Link prefetch={false} className={link} href={journey.link}>{journey.label} →</Link>
            </div>
          </div>
          <PrivateMessage key={selection} message={journey.message} />
        </section>
        <SupportPlan key={selection} organiser={role.id === "organise"} brief={guide.plan} />
        <Reading {...guide} />
      </article>
    </AppShell>
  );
}
