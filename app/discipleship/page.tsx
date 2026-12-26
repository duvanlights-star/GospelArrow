import Link from "next/link";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { StudyArt } from "@/components/discipleship/StudyArt";
import { StudyProgress } from "@/components/discipleship/StudyProgress";
import { Globe } from "@/components/ui/Icons";
import { sessions, sessionIds } from "@/lib/discipleship/sessions";
import { studyPath } from "@/lib/discipleship/paths";
import { studyLabels } from "@/lib/discipleship/labels";
import { languages, localeIds } from "@/lib/gospel/languages";
import { absoluteUrl } from "@/lib/seo";

const title = "Follow Jesus together";
const description = "Study the Bible in six languages. Explore following Jesus, prayer, mercy and hope in four sessions for individuals, friends and churches.";
const url = absoluteUrl("/discipleship");
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" }, twitter: { title, description, card: "summary" },
};

export default function DiscipleshipPage() {
  return <AppShell>
    <article className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
      <header className="flex items-center justify-between gap-5 pt-3 pb-5 @3xl:py-7">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-[var(--teal)]"><Globe /> Bible study in six languages</p>
          <h1 className="ga-display mt-4 text-4xl leading-[1.05] text-[var(--cream)] @xl:text-6xl">Follow Jesus together</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]">
            Start on your own or with a friend. In four sessions you’ll meet the first disciples, learn to pray, care for a neighbour and talk about hope.
          </p>
        </div>
        <StudyArt className="hidden w-1/3 shrink-0 @2xl:block" />
      </header>
      <nav className="my-5" aria-labelledby="study-language">
        <h2 className="text-xl font-bold" id="study-language">Start in your language</h2>
        <div className="mt-4 grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
          {localeIds.map(locale => <Link key={locale} href={studyPath(locale, "follow")} hrefLang={locale}
            lang={locale} dir={languages[locale].dir} prefetch={false}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 hover:border-[var(--accent-hover)] hover:bg-[var(--bg-tertiary)]">
            <span className="flex items-center justify-between gap-2 text-xl font-bold text-[var(--accent-hover)]">
              {languages[locale].name}<span aria-hidden="true" className="rtl:rotate-180">→</span>
            </span>
            <span className="mt-2 block text-[var(--text-secondary)]">{studyLabels[locale].course}</span>
          </Link>)}
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
          Switch languages in any session or read two side by side. The World English Bible is included here. Other editions open on Bible.com. You can save the four studies in one text file.
        </p>
      </nav>
      <div className="mt-8 grid gap-7 border-t border-[var(--border-subtle)] pt-7 @4xl:grid-cols-[1.35fr_1fr]">
        <section>
          <h2 className="ga-display text-3xl text-[var(--cream)]">The four sessions</h2>
          <ol className="mt-4 mb-5 divide-y divide-[var(--border-subtle)]">
            {sessionIds.map((id, index) => <li key={id}>
              <Link href={studyPath("en", id)} prefetch={false} className="group flex items-center gap-3 py-4">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--teal-glow)] font-bold text-[var(--teal)]">{index + 1}</span>
                <span>
                  <span className="block font-bold group-hover:underline">{sessions.en[id].title}</span>
                  <span className="text-sm text-[var(--text-secondary)]">{sessions.en[id].reference}</span>
                </span>
                <span aria-hidden="true" className="ms-auto text-[var(--teal)]">→</span>
              </Link>
            </li>)}
          </ol>
          <StudyProgress locale="en" />
        </section>
        <aside className="self-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--teal-glow)] p-6">
          <h2 className="ga-display text-2xl text-[var(--cream)]">Studying with another church?</h2>
          <p className="my-3 leading-7 text-[var(--text-secondary)]">Choose two languages and a session. Take a 45-minute meeting plan and a ready-to-share invitation to the other group.</p>
          <Link className="inline-flex min-h-11 items-center font-bold text-[var(--teal)] underline underline-offset-4" href="/churches" prefetch={false}>Plan a church partnership</Link>
        </aside>
      </div>
      <section className="mt-8 border-t border-[var(--border-subtle)] pt-6">
        <h2 className="ga-display text-2xl text-[var(--cream)]">After the four sessions</h2>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">Continue in English with twelve deeper readings from Genesis to the early church. Work at your own pace or invite a trusted adult to read with you.</p>
        <div className="mt-2 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)]">
          <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/courses" prefetch={false}>Deeper Bible courses</Link>
          <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/mentorship" prefetch={false}>Christian mentorship</Link>
        </div>
      </section>
    </article>
  </AppShell>;
}
