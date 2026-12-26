import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Dawn } from "@/components/gospel/Dawn";
import { Globe } from "@/components/ui/Icons";
import { guides } from "@/lib/gospel/guides";
import { guidePath, languages, localeIds } from "@/lib/gospel/languages";
import { guideMetadata } from "@/lib/gospel/publication";

export const metadata = guideMetadata();

export default function GospelPage() {
  return <AppShell>
    <article className="@container mx-auto max-w-5xl">
      <header className="flex items-center justify-between gap-6 py-3 @2xl:py-7">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-[var(--teal)]"><Globe /> The Gospel in six languages</p>
          <h1 className="ga-display mt-4 text-4xl leading-[1.05] text-[var(--cream)] @xl:text-6xl">Who is Jesus?</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]">
            Start with five short readings about Jesus, what he did and what it means to follow him. Bring your questions. No account needed.
          </p>
        </div>
        <Dawn className="hidden w-1/3 shrink-0 @2xl:block" />
      </header>
      <nav className="mt-6" aria-labelledby="language-choice">
        <h2 id="language-choice" className="mb-4 text-lg font-semibold">Choose a language</h2>
        <div className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
          {localeIds.map(id => <Link key={id} href={guidePath(id)} hrefLang={id} lang={id} dir={languages[id].dir} prefetch={false}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 hover:border-[var(--accent-hover)] hover:bg-[var(--bg-tertiary)] focus-visible:border-[var(--accent-hover)]">
            <span className="flex items-center justify-between gap-3 text-2xl font-bold text-[var(--accent-hover)]">
              {languages[id].name}
              <span className="text-xl rtl:rotate-180" aria-hidden="true">→</span>
            </span>
            <span className="mt-2 block text-base text-[var(--text-secondary)]">{guides[id].title}</span>
          </Link>)}
        </div>
      </nav>
      <div className="mt-6 flex flex-wrap gap-x-6 text-[var(--teal)]">
        <Link className="inline-flex min-h-11 items-center font-bold underline underline-offset-4" href="/discipleship" prefetch={false}>Continue with four Bible studies in six languages</Link>
        <Link className="inline-flex min-h-11 items-center font-bold underline underline-offset-4" href="/churches" prefetch={false}>Plan a study with another church</Link>
      </div>
      <div className="mt-8 grid gap-6 border-t border-[var(--border-subtle)] pt-6 leading-7 text-[var(--text-secondary)] @2xl:grid-cols-2">
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--text-primary)]">Read at your own pace</h2>
          <p>Each guide tells the story in its own words. Open a Bible reference for the full passage in English. Continue with a Bible study in the same language. Most other pages are in English.</p>
          <p className="mt-2">Use Aa to adjust the display or Listen if your device has a voice for the language. Save a small text file to read offline.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--text-primary)]">Read with a friend</h2>
          <p>Try asking, “Would you like to read a story about Jesus together?” If they’re interested, choose their language and copy the guide link. Give them space to say no.</p>
          <Link className="mt-2 inline-flex min-h-11 items-center font-semibold text-[var(--teal)] underline underline-offset-4" href="/community/outreach">More ways to serve your neighbours</Link>
        </section>
      </div>
    </article>
  </AppShell>;
}
