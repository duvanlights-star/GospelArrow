import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { StudyDesk } from "@/components/study/StudyDesk";
import { StudyIntro } from "@/components/study/StudyGuide";
import { GuideLanguageProvider } from "@/components/study/StudyLanguage";
import { localeIds } from "@/lib/gospel/languages";
import { connectionFor } from "@/lib/study/connections";
import { connections } from "@/lib/study/pairs";
import { comparisonVerse, linkedLanguage } from "@/lib/study/navigation";
import { absoluteUrl, siteUrl } from "@/lib/seo";
import { studyStart, type CompareQuery } from "@/lib/study/readings";

const title = "Bible study tools";
const description = "Find a word in GospelArrow’s World English Bible readings, compare two passages in context and make a study sheet.";
const url = absoluteUrl("/study-tools");
export const metadata = { title, description, alternates: { canonical: url },
  openGraph: { title, description, url }, twitter: { title, description, card: "summary" } };

type Query = CompareQuery & { lang?: string | string[]; verse?: string | string[]; side?: string | string[] };

export default async function StudyTools({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const initial = studyStart(query);
  const language = linkedLanguage(query.lang);
  const focus = comparisonVerse(initial, query);
  const { left, right } = initial;
  const first = connectionFor(left.reference, right.reference);
  const guides = {
    titles: Object.fromEntries(connections.map(pair => [pair.title,
      Object.fromEntries(localeIds.map(code => [code, connectionFor(pair.left, pair.right, code)?.title]))])),
    first: first && { name: first.title, versions: Object.fromEntries(localeIds.map(code =>
      [code, connectionFor(left.reference, right.reference, code)])) },
  };
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Search, compare and reflect" }}>
    <GuideLanguageProvider key={language ?? "default"} linked={language}>
    <article className="@container mx-auto max-w-[74rem] [overflow-wrap:anywhere]">
      <header className="mb-6 flex items-center justify-between gap-6">
        <div>
          <p className="font-bold text-[var(--teal)]">World English Bible</p>
          <StudyIntro />
        </div>
        <svg aria-hidden="true" viewBox="0 0 240 160" className="hidden w-1/4 max-w-56 shrink-0 @2xl:block">
          <circle cx="115" cy="79" r="72" fill="#28443e" />
          <circle cx="115" cy="79" r="60" fill="none" stroke="#87cabe" strokeDasharray="1 6" />
          <path fill="#142322" d="M15 65l98 4 100-4v76l-100 10-98-10z" />
          <path fill="#cf9647" d="M15 62l98 2 100-2v73l-100 11-98-11z" />
          <path fill="#f3d9a1" d="M22 51q60-6 91 17v72q-39-21-91-13z" />
          <path fill="#fff0c8" d="M204 51q-60-6-91 17v72q36-21 91-13z" />
          {[0, 1, 2, 3].map(n => <path key={n} d="M37 67q40-3 62 9m29 0q25-12 61-9" fill="none" stroke="#b48546" strokeWidth="2" transform={"translate(0 " + n * 12 + ")"} />)}
          <path d="M84 67v76l-8-7-8 5V63" fill="#317569"/>
          <path d="M184 78l36 39" stroke="#895432" strokeWidth="12" strokeLinecap="round" />
          <circle cx="164" cy="56" r="30" fill="#193634" stroke="#f6c55c" strokeWidth="7" />
          <path d="M147 52q5-13 18-14M154 65h21" stroke="#a2d4c4" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path fill="#ffe4a6" d="M57 9l3 13 12 3-12 3-3 13-3-13-12-3 12-3z"/>
        </svg>
      </header>
      <StudyDesk initial={initial} focus={focus} guides={guides}
        key={JSON.stringify([initial.left.reference, initial.right.reference, initial.invalid, focus])} origin={siteUrl} />
      <nav className="mt-7 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4" aria-label="More ways to study">
        <Link href="/family" prefetch={false}>Family Bible time</Link>
        <Link href="/churches/leadership" prefetch={false}>Church leadership development</Link>
      </nav>
    </article>
    </GuideLanguageProvider>
  </AppShell>;
}
