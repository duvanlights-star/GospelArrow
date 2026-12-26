import { devotions } from "@/lib/learn/devotions";
import { scriptureHref } from "@/lib/learn/scripture";
import { FaithInAction } from "@/components/learning/FaithInAction";
import Form from "next/form";
import Link from "next/link";
import { PassagePicker } from "@/components/explore/PassagePicker";
import { GuideLanguageProvider } from "@/components/explore/GuideLanguages";
import { VerseExplorer } from "@/components/explore/VerseExplorer";
import { AppShell } from "@/components/layout/AppShell";
import { translatedPath } from "@/lib/courses/language";
import { careNotes } from "@/lib/explore/care";
import { studies } from "@/lib/explore/checks";
import { studyLanguages } from "@/lib/explore/languages";
import { translatedChecks } from "@/lib/explore/translated-checks";
import { catalogue, exploreSelection, guidedMatches } from "@/lib/explore/library";
import { isLanguage, languages, localeIds } from "@/lib/gospel/languages";
import { absoluteUrl } from "@/lib/seo";
import { comparisonPath, testamentPairs } from "@/lib/study/pairs";

const title = "Scripture explorer";
const description = "Read a passage of the World English Bible closely, trace words between verses and explore guided questions about the text.";
const url = absoluteUrl("/explore");
export const metadata = { title, description, alternates: { canonical: url },
  openGraph: { title, description, url }, twitter: { title, description, card: "summary" } };

function ReadingLamp() {
  return <svg aria-hidden="true" viewBox="0 0 256 160" fill="none" className="hidden w-1/4 max-w-60 shrink-0 @lg:block">
    <defs>
      <radialGradient id="lamp-glow"><stop stopColor="#f4bd46" stopOpacity=".48"/><stop offset="1" stopColor="#f4bd46" stopOpacity="0"/></radialGradient>
    </defs>
    <path d="M37 134V91a89 89 0 01178 0v43" fill="#213a31" stroke="#69917a"/>
    <path d="M46 133V90a80 80 0 01160 0v43" stroke="#9fd3b8" strokeDasharray="1 6" strokeLinecap="round"/>
    <circle cx="87" cy="65" r="64" fill="url(#lamp-glow)"/>
    <path d="M38 118q58-53 116-21l32-26 29 18v48H38z" fill="#376456"/>
    <path d="M38 105q57-12 77 7 31-23 100-17v43H38z" fill="#132720"/>
    <path d="M19 141h215M48 149h54m12 0h80" stroke="#78967a" strokeLinecap="round"/>
    <path d="M152 95c29-47 60 17 2 23" stroke="#ad6843" strokeWidth="10"/>
    <path d="M64 82c23 7 29 2 59 3 19 1 43-9 47 15 1 21-19 33-50 33s-34-22-56-51Z" fill="#ce8050"/>
    <path d="M75 96q31 23 95 3-3 24-32 31H111Q98 129 75 96" fill="#a45139"/>
    <path d="M89 107q35 13 74-1m-67 9q28 10 61 0" stroke="#f4c985" strokeWidth="2"/>
    <ellipse cx="130" cy="88" rx="26" ry="6" fill="#512f21" stroke="#f4bb72" strokeWidth="3"/>
    <path d="M103 134h46" stroke="#f5ae68" strokeWidth="5" strokeLinecap="round"/>
    <path d="M88 86l-2-12" stroke="#563226" strokeWidth="4"/>
    <path d="M85 81C59 63 84 54 88 27c22 34 8 47-3 54Z" fill="#ffd46a"/>
    <path d="M85 80q-10-10 3-24 8 15-3 24" fill="#fff3d3"/>
    <path d="M150 31l3 11 10 3-10 3-3 10-3-10-11-3 11-3z" fill="#f3d683"/>
    <path d="M118 33v10m-5-5h10m52 19v10m-5-5h10" stroke="#a2d4b8" strokeWidth="2"/>
  </svg>;
}

type Query = { passage?: string | string[]; verse?: string | string[]; lang?: string | string[] };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Query> }) {
  const { passage, verse, lang } = await searchParams;
  const language = typeof lang === "string" && isLanguage(lang) ? lang : undefined;
  const { key, invalidPassage, invalidVerse, initialIndex, reading, lesson, theme, sections, comparison, relatedLesson } = exploreSelection(passage, verse);
  const devotional = devotions.find(entry => entry.passage === reading.reference);
  const study = studies[reading.reference];
  const across = testamentPairs.find(item => item.left === reading.reference || item.right === reading.reference);
  const matches = !study ? guidedMatches(reading) : undefined;
  const lessons = lesson && localeIds.map(lang => ({
    lang, name: languages[lang].name, dir: languages[lang].dir,
    href: translatedPath(lang, lesson.course, lesson.number),
  }));
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Read a passage closely" }}>
    <article className="@container mx-auto max-w-[74rem] [overflow-wrap:anywhere]">
      <header className="mb-6 flex items-center justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-x-6 text-sm font-bold text-[var(--teal)]">
            <Link href="/today" prefetch={false} className="inline-flex min-h-11 items-center underline underline-offset-4">← My Day with God</Link>
            <span>World English Bible</span>
          </div>
          <h1 className="ga-display mt-2 text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
          <p className="mt-3 max-w-xl text-lg leading-7 text-[var(--text-secondary)]">Follow a word through a passage. Choose a verse to see what the surrounding lines bring to light.</p>
        </div>
        <ReadingLamp />
      </header>
      {invalidPassage && <p role="status" className="mb-4 text-[var(--accent-hover)]">We couldn’t find that passage in this collection. Showing {reading.reference} instead.</p>}
      {invalidVerse && !invalidPassage && <p role="status" className="mb-4 text-[var(--accent-hover)]">That verse link didn’t match a single verse in this passage. We opened the reading at the first verse.</p>}
      <GuideLanguageProvider key={language ?? "default"} linked={language}>
        <PassagePicker key={key} current={key} options={catalogue} />
        <VerseExplorer key={key + ":" + initialIndex} reading={reading} sections={sections} theme={theme}
          study={study} note={careNotes[reading.reference]} lessons={lessons} matchesByVerse={matches}
          guides={study ? studyLanguages(reading.reference, lesson).map(guide => ({
            ...guide, check: translatedChecks[reading.reference][guide.locale],
          })) : undefined}
          initialIndex={initialIndex} url={url} />
      </GuideLanguageProvider>
      {across && <section className="mt-6 max-w-3xl rounded-2xl border border-[var(--teal)]/30 p-5 leading-7">
        <p className="text-sm font-bold text-[var(--teal)]">Old and New Testaments</p>
        <h2 className="ga-display mt-1 text-2xl text-[var(--cream)]">{across.title}</h2>
        <p className="mt-2">{across.context}</p>
        <Link prefetch={false} href={comparisonPath(across.left, across.right)}
          className="mt-2 inline-flex min-h-11 items-center font-bold text-[var(--teal)] underline underline-offset-4">
          Compare {across.left} and {across.right} →
        </Link>
      </section>}
      {devotional && <FaithInAction reading={devotional.slug} />}
      <nav aria-labelledby="keep-exploring" className="mt-8 border-t border-[var(--border-subtle)] pt-6">
        <h2 id="keep-exploring" className="ga-display text-2xl text-[var(--cream)]">Keep exploring</h2>
        {!comparison && <Form key={key} action="/study-tools" prefetch={false}
          className="mt-4 flex flex-wrap items-end gap-3 text-sm font-bold">
          <input type="hidden" name="left" value={key} />
          <label className="min-w-0 text-[var(--text-secondary)]">Compare {reading.reference} with
            <select name="right" required defaultValue="" className="ga-control mt-1.5 block min-h-12 w-full max-w-full px-3 text-[var(--text-primary)]">
              <option value="" disabled>Choose another passage</option>
              {catalogue.filter(item => item.key !== key).map(item => <option key={item.key} value={item.key}>{item.reference}</option>)}
            </select>
          </label>
          <button className="min-h-12 rounded-xl border border-[var(--teal)] px-5 text-[var(--teal)] hover:bg-[var(--teal-glow)]">Compare passages</button>
        </Form>}
        <div className="mt-3 flex flex-wrap gap-x-6 text-sm font-bold text-[var(--teal)] [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:underline [&>a]:underline-offset-4">
          {reading.verses.length === 1 && <a href={scriptureHref(reading.reference.split(":")[0])} target="_blank" rel="noreferrer">Read the full chapter on Bible Gateway ↗</a>}
          {devotional && <a href={"/learn/offline?reading=" + devotional.slug} download={"gospelarrow-" + devotional.slug + ".txt"}>Download this Bible study (TXT) ↓</a>}
          {!lesson && relatedLesson && <Link prefetch={false} href={relatedLesson.href}>Lesson · {relatedLesson.title}</Link>}
          {comparison && <Link prefetch={false} href={comparison.href}>Compare with {comparison.title}</Link>}
          <Link prefetch={false} href="/learn/path">My learning path</Link>
          <Link prefetch={false} href="/courses">All Bible courses</Link>
        </div>
      </nav>
    </article>
  </AppShell>;
}
