import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PracticePreferences } from "@/components/learn/PracticeControls";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { OutreachArt } from "@/components/community/OutreachArt";
import { OutreachGuide } from "@/components/community/OutreachGuide";
import { OutreachStatus } from "@/components/community/OutreachLibrary";
import { outreachAction, outreachActions, type OutreachAction } from "@/lib/community/outreach";

type Props = { searchParams: Promise<{ action?: string | string[] }> };
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const settings = { nearby: "In your neighbourhood", online: "On GospelArrow" };

function pageTitle(action: OutreachAction | null) {
  return action ? action.title + " · Community outreach" : "Community outreach";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { action } = await searchParams;
  const guide = outreachAction(action);
  return {
    title: pageTitle(guide),
    description: guide?.idea ?? "Choose a simple way to put Scripture into practice in your neighbourhood or on GospelArrow.",
    robots: !guide && action !== undefined ? { index: false } : undefined,
  };
}

function ActionList({ setting }: { setting: OutreachAction["setting"] }) {
  const nearby = setting === "nearby";
  return (
    <section aria-labelledby={setting}>
      <h2 id={setting} className={"ga-display mb-4 flex scroll-mt-24 items-center gap-3 text-2xl @lg:text-[1.65rem] " +
        (nearby ? "text-[var(--accent-hover)]" : "text-[var(--teal)]")}>
        {settings[setting]}
        <span aria-hidden="true" className="h-px flex-1 bg-current opacity-30" />
      </h2>
      <ul className="space-y-3">
        {outreachActions.filter(action => action.setting === setting).map(action => (
          <li key={action.slug}>
            <Link prefetch={false} href={{ pathname: "/community/outreach", query: { action: action.slug } }}
              className={"ga-surface group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl p-4 transition-colors @sm:gap-x-4 @sm:p-5 " +
                (nearby ? "hover:border-[var(--accent)]/65" : "hover:border-[var(--teal)]/65")}>
              <span className="w-11 @sm:row-span-2 @sm:w-16 @5xl:w-[4.75rem]">
                <OutreachArt action={action} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-secondary)]">
                  {action.passage} <OutreachStatus slug={action.slug} />
                </div>
                <h3 className="ga-display mt-1 text-xl leading-tight text-[var(--cream)] group-hover:underline group-hover:underline-offset-4 @md:text-2xl">{action.title}</h3>
              </div>
              <span className="text-xl text-[var(--text-secondary)] group-hover:text-white @sm:row-span-2" aria-hidden="true">→</span>
              <p className="ga-reading-copy col-span-3 text-sm leading-6 text-[var(--text-secondary)] @sm:col-span-1 @sm:col-start-2">{action.idea}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Directory({ invalid }: { invalid: boolean }) {
  return (
    <>
      {invalid && <p role="status" className="mb-4 text-sm text-[var(--accent-hover)]">That action is unavailable. Choose a guide below.</p>}
      <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @lg:text-5xl">Community outreach</h1>
      <p className="ga-reading-copy mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
        Who could use a little kindness today? Choose an idea that fits your time and energy. Each guide includes Scripture and another way to help.
      </p>
      <p className="mt-4 max-w-2xl leading-7 text-[var(--text-secondary)]">
        Curious about Jesus together? Ask if a friend would like to read <Link href="/gospel" className="font-semibold text-[var(--accent-hover)] underline underline-offset-4">the Gospel in their language</Link> with you. Listen to their questions and respect their choice.
      </p>
      <nav aria-label="Jump to actions" className="mt-2 flex flex-wrap gap-x-5 @4xl:hidden">
        <a className={link} href="#nearby">Nearby <span aria-hidden="true">↓</span></a>
        <a className={link} href="#online">Online <span aria-hidden="true">↓</span></a>
      </nav>
      <div className="mt-4 grid gap-7 @4xl:mt-8 @4xl:grid-cols-2">
        <ActionList setting="nearby" />
        <ActionList setting="online" />
      </div>
      <p className="mt-6 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
        You can use every guide without signing in. Save one to My library if you like. You can also take part quietly, without posting or inviting anyone.
      </p>
    </>
  );
}

export default async function OutreachPage({ searchParams }: Props) {
  const { action } = await searchParams;
  const guide = outreachAction(action);
  return (
    <AppShell pageHeader={{ eyebrow: "Community", title: "Outreach", description: "Simple ways to love your neighbours." }}>
      <ReadingTitle title={pageTitle(guide)} />
      <div className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
          {guide ? <Link className={link} href={{ pathname: "/community/outreach" }}>← All actions</Link> :
            <Link className={link} href="/community">← Community</Link>}
          <PracticePreferences />
        </div>
        {guide ? <OutreachGuide key={guide.slug} action={guide} /> : <Directory invalid={action !== undefined} />}
        <div className="mt-6 flex flex-wrap gap-x-6 border-t border-white/10 pt-3">
          {guide && <Link className={link} href={{ pathname: "/community/outreach" }}>← Browse all actions</Link>}
          <Link className={link} href="/churches/support?role=help&need=practical" prefetch={false}>Offer practical help at church →</Link>
          <Link className={link} href="/community/groups">Prayer groups →</Link>
          <Link className={link} href="/community">Fellowship Chat →</Link>
        </div>
      </div>
    </AppShell>
  );
}
