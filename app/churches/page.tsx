import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { MeetingAgenda, MeetingInvitation, PrintMeeting } from "@/components/churches/MeetingTools";
import { PartnershipArt } from "@/components/churches/PartnershipArt";
import { meetingKit, meetingText, type MeetingKit, type MeetingQuery } from "@/lib/churches/meeting-kit";
import { sessionIds, sessions } from "@/lib/discipleship/sessions";
import { languages, localeIds } from "@/lib/gospel/languages";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import styles from "./meeting.module.css";

const title = "Church partnerships";
const description = "Plan a 45-minute Bible study with another church or small group. Choose a session and two languages, share an invitation and print the agenda.";
const url = absoluteUrl("/churches");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { title, description, card: "summary" },
};

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const heading = "ga-display text-2xl leading-tight text-[var(--cream)]";
const select = "ga-control mt-2 block min-h-12 w-full min-w-0 max-w-full px-3 py-2 text-[var(--text-primary)]";

function Builder({ kit }: { kit: MeetingKit }) {
  return (
    <section className="ga-surface mt-6 rounded-2xl p-4 @lg:p-6 print:hidden" aria-labelledby="builder-title">
      <h2 className={heading} id="builder-title">Choose a study and languages</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Both groups can use the same language. The meeting outline is in English.</p>
      {kit.invalid && <p role="status" className="mt-2 text-sm text-[var(--accent-hover)]">We replaced an unavailable choice. Check the selections below.</p>}
      <Form action="#meeting-plan" prefetch={false} key={kit.path}
        className="mt-4 grid min-w-0 items-end gap-4 @md:grid-cols-2 @4xl:grid-cols-[1.65fr_1fr_1fr_auto]">
        <label className="min-w-0 @md:col-span-2 @4xl:col-span-1">
          <span className="text-sm font-bold">Session</span>
          <select className={select} name="session" defaultValue={kit.session}>
            {sessionIds.map((id, index) => <option key={id} value={id}>{index + 1}. {sessions.en[id].title}</option>)}
          </select>
        </label>
        {(["host", "guest"] as const).map(role => (
          <label key={role} className="min-w-0">
            <span className="text-sm font-bold">{role === "host" ? "Host language" : "Guest language"}</span>
            <select className={select} name={role} defaultValue={kit[role]}>
              {localeIds.map(locale => (
                <option key={locale} value={locale} lang={locale} dir={languages[locale].dir}>{languages[locale].name}</option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit" className="min-h-12 rounded-xl bg-[var(--accent-hover)] px-4 py-2 text-[#251e0c] hover:bg-[var(--cream)] @md:col-span-2 @4xl:col-span-1">
          <strong>Build meeting kit</strong>
        </button>
      </Form>
    </section>
  );
}

function Guides({ kit }: { kit: MeetingKit }) {
  const { name, language, dir } = kit.readings[kit.readings.length - 1];
  return (
    <div className="ga-surface min-w-0 rounded-2xl p-4 @lg:p-5">
      <h3 className={heading}>Study guides</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Each guide includes the English passage and study notes in your language. Other Bible editions open on Bible.com.</p>
      <div className="mt-4 space-y-3">
        {kit.readings.map(guide => (
          <Link key={guide.language} href={{ pathname: guide.path }} hrefLang={guide.language} prefetch={false}
            className="group block rounded-xl border border-[var(--border-subtle)] p-4 hover:border-[var(--accent-hover)]">
            <span className="flex items-center justify-between gap-2 text-sm font-semibold text-[var(--teal)]">
              <span>{guide.role} · <bdi lang={guide.language}>{guide.name}</bdi></span>
              <span aria-hidden="true" className="print:hidden">→</span>
            </span>
            <span className="mt-2 block text-start" lang={guide.language} dir={guide.dir}>
              <strong className="block leading-6 text-[var(--cream)] group-hover:underline group-hover:underline-offset-4">{guide.title}</strong>
              <span className="mt-1 block text-sm text-[var(--text-secondary)]">{guide.reference}</span>
            </span>
            <span className="hidden print:block">{guide.url}</span>
          </Link>
        ))}
      </div>
      <MeetingInvitation guest={{ name, language, dir }} text={kit.invitation} />
    </div>
  );
}

function Plan({ kit }: { kit: MeetingKit }) {
  const file = "data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + meetingText(kit));
  const guides = kit.readings.map(({ language, name, dir, question, practice, prayer }) => ({ language, name, dir, question, practice, prayer }));
  return (
    <section id="meeting-plan" tabIndex={-1} aria-labelledby="plan-title" className="mt-9 scroll-mt-24 rounded-sm">
      <p className="text-xs font-bold tracking-widest text-[var(--teal)] uppercase">
        Session {sessionIds.indexOf(kit.session) + 1} · {kit.passage}
      </p>
      <h2 id="plan-title" className="ga-display mt-2 text-3xl leading-tight text-[var(--cream)] @lg:text-4xl">{kit.title}</h2>
      <p className="mt-3 max-w-3xl leading-7 text-[var(--text-secondary)]">{kit.summary}</p>
      <p className="hidden print:block">{kit.url}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 text-[var(--accent-hover)] print:hidden">
        <a download={kit.filename} href={file} className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">
            <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
          </svg>
          Download meeting plan <span className="text-xs text-[var(--text-secondary)]">TXT</span>
        </a>
        <PrintMeeting />
      </div>
      <div className="mt-6 grid items-start gap-7 @3xl:grid-cols-[1fr_1.35fr] @5xl:gap-10 print:block">
        <div className="min-w-0 space-y-6">
          <Guides kit={kit} />
          <section>
            <h3 className={heading}>Before you meet</h3>
            <ul className="mt-3 list-disc space-y-3 ps-5 text-sm leading-6 text-[var(--text-secondary)] marker:text-[var(--teal)]">
              {kit.preparation.map(item => <li key={item} className="ps-1">{item}</li>)}
            </ul>
          </section>
        </div>
        <MeetingAgenda steps={kit.agenda} guides={guides} />
      </div>
      <section className="mt-7 rounded-2xl bg-[var(--teal-glow)] p-5">
        <h3 className={heading}>After you meet</h3>
        <p className="mt-2 max-w-3xl leading-7 text-[var(--text-secondary)]">{kit.followUp}</p>
      </section>
    </section>
  );
}

export default async function ChurchesPage({ searchParams }: { searchParams: Promise<MeetingQuery> }) {
  const kit = meetingKit(await searchParams, siteUrl);
  return (
    <AppShell pageHeader={{ eyebrow: "Community", title, description: "Plan a Bible study with another group." }}>
      <article className={styles.hub + " @container mx-auto max-w-5xl [overflow-wrap:anywhere]"}>
        <nav aria-label="Related guides" className="mb-4 flex flex-wrap justify-between gap-x-4 print:hidden">
          <Link href="/discipleship" className={link}>← Discipleship guides</Link>
          <Link href="/churches/leaders" className={link} prefetch={false}>Church leader resources</Link>
          <Link href="/churches/support" className={link} prefetch={false}>Church community support</Link>
          <Link href="/churches/leadership" className={link} prefetch={false}>Church leadership development</Link>
          <Link href="/mentorship" className={link} prefetch={false}>Christian mentorship</Link>
          <Link href="/gospel" className={link}>Gospel in 6 languages →</Link>
        </nav>
        <header className="flex flex-col-reverse items-start gap-3 @2xl:flex-row @2xl:items-center @2xl:gap-5">
          <div className="min-w-0 flex-1">
            <h1 className="ga-display text-[clamp(2.15rem,6.6cqw,3.8rem)] leading-[1.08] text-[var(--cream)]">{title}</h1>
            <p className="mt-4 max-w-xl leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8 print:hidden">
              Invite a church or small group you know to spend 45 minutes reading Scripture, praying and choosing one thing to do together.
            </p>
          </div>
          <div className="w-44 shrink-0 @2xl:w-[35%] print:hidden"><PartnershipArt /></div>
        </header>
        <Builder kit={kit} />
        <Plan key={kit.path} kit={kit} />
        <nav aria-label="Plan another meeting" className="mt-5 flex flex-wrap gap-x-6 print:hidden">
          <a className={link} href="#builder-title">Choose another study ↑</a>
          <Link className={link} href="/community/outreach">Find ways to serve →</Link>
        </nav>
      </article>
    </AppShell>
  );
}
