import { returnPaths } from "@/lib/learn/week-links";
import { achievementCatalogue } from "@/lib/learn/achievement-catalogue";
import Link from "next/link";
import { Suspense } from "react";
import { QuizLibrary, ChallengeLibrary } from "@/components/learn/Practice";
import { quizzes, challenges } from "@/lib/learn/practice";
import { challengePath } from "@/lib/learn/practice-progress";
import { GoodNewsLibrary } from "@/components/learn/GoodNewsLibrary";
import { DailyDevotional, ReadingPlans } from "@/components/learn/Devotional";
import { HistoryGallery } from "@/components/learn/HistoryGallery";
import { LearnUnavailable } from "@/components/learn/LearnUnavailable";
import { Spinner } from "@/components/ui/Spinner";
import { mergePublishedLearnContent } from "@/lib/learn/content";
import { ReadingLibrary } from "@/components/learn/ReadingLibrary";
import { matchesOriginalLesson } from "@/components/community/readingDiscussion";
import { getPublishedLessons, getPublishedLearnRows } from "@/lib/learn/lessons-server";
import { readingPlans } from "@/lib/learn/devotions";
import { planHref } from "@/lib/learn/reading-schedule";
import type { ReadingItem } from "@/lib/learn/library";
import { defaultLearnPeople } from "@/lib/learn/defaults";

const sections = {
  "good-news": { label: "The Good News" },
  daily: { label: "Daily devotional" },
  plans: { label: "Reading plans" },
  library: { label: "My library" },
  quizzes: { label: "Quizzes" },
  challenges: { label: "Challenges" },
  figures: { label: "Biblical Figures", kind: "figure", description: "Meet people in the Bible and read the passages that tell their stories." },
  messengers: { label: "Kingdom Messengers", kind: "messenger", description: "Discover how Christians through history have served their neighbours and shared the good news of Jesus." },
} as const;

type Section = keyof typeof sections;
const navigation = { ...sections, journeys: { label: "Journeys" } };
type LearnProps = { activeSection: Section; lessonSlug?: string; plan?: string | string[]; day?: string | string[]; quiz?: string | string[]; challenge?: string | string[]; step?: string | string[] };

async function LearnContent({ activeSection, lessonSlug, plan, day, quiz, challenge, step }: LearnProps) {
  if (activeSection === "quizzes") return <QuizLibrary selected={quiz} />;
  if (activeSection === "challenges") return <ChallengeLibrary selected={challenge} step={step} />;
  if (activeSection === "daily") return <DailyDevotional />;
  if (activeSection === "plans") return <ReadingPlans plan={plan} day={day} />;

  if (activeSection === "good-news" || activeSection === "library") {
    const published = await getPublishedLessons();
    if (activeSection === "good-news") {
      if (published) return <GoodNewsLibrary lessons={published} lessonSlug={lessonSlug} />;
      return (
        <>
          <LearnUnavailable message="We couldn’t load the Good News lessons. You can read today’s devotional below." />
          <DailyDevotional />
        </>
      );
    }

    const lessons = published ?? [];
    const fullPlan = readingPlans.find(item => item.slug === "follow-jesus")!;
    const items: ReadingItem[] = [
      ...lessons.map((lesson): ReadingItem => ({
        id: `lesson:${lesson.slug}`, title: lesson.title, passage: lesson.scripture[0] ?? "",
        href: { pathname: "/learn", query: { lesson: lesson.slug } },
      })),
      ...fullPlan.days.map((reading, index) => ({
        id: `devotion:${reading.slug}`, title: reading.title, passage: reading.passage,
        href: planHref(fullPlan, index + 1),
      })),
    ];
    const paths = [
      { title: "The Good News", ids: lessons.map(item => `lesson:${item.slug}`), unit: "chapter" as const },
      ...readingPlans.map(plan => ({
        title: plan.title, ids: plan.days.map(item => `devotion:${item.slug}`), unit: "day" as const,
        plan: plan.slug,
      })),
    ];
    const edited = lessons.filter(item => !matchesOriginalLesson(item)).map(item => `lesson:${item.slug}`);
    return <ReadingLibrary returnPaths={returnPaths} catalogueData={achievementCatalogue} items={items} paths={paths} edited={edited} lessonsUnavailable={published === null}
      challenges={challenges.map(challengePath)} quizzes={quizzes.map(({ slug, title }) => ({ slug, title }))} />;
  }

  const rows = await getPublishedLearnRows(sections[activeSection].kind);
  return (
    <section>
      <h1 className="ga-display text-4xl text-[var(--cream)] sm:text-5xl">{sections[activeSection].label}</h1>
      <p className="mt-3 mb-7 max-w-2xl leading-7 text-[var(--text-secondary)]">{sections[activeSection].description}</p>
      {rows ? (
        <HistoryGallery key={activeSection} kind={activeSection} people={mergePublishedLearnContent(defaultLearnPeople(activeSection), rows)} />
      ) : (
        <>
          <LearnUnavailable message="We couldn’t load these stories. You can still read today’s devotional." />
          <Link className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] hover:underline" href="/learn?section=daily">Read today’s devotional →</Link>
        </>
      )}
    </section>
  );
}

const resources = [
  ["/learn/journey", "My discipleship journey"],
  ["/learn/plan", "My discipleship plan"],
  ["/learn/quiz", "Chapter quiz"],
  ["/learn/review", "Spiritual growth review"],
  ["/learn/week", "This week’s guide"],
  ["/learn/reflections", "Weekly reflections"],
  ["/learn/path", "My learning path"],
  ["/explore", "Scripture explorer"],
  ["/learn/memorise", "Memorise Scripture"],
  ["/study-tools", "Bible study tools"],
  ["/gospel", "Gospel in six languages"],
  ["/discipleship", "Bilingual study"],
  ["/courses", "Deeper Bible courses"],
  ["/family", "Family Bible time"],
] as const;

export function LearnSections(props: LearnProps) {
  const { activeSection, lessonSlug } = props;
  const reading = activeSection === "good-news";
  // Keep the chapter in the URL while exploring the other sections.
  const lesson = lessonSlug ? { lesson: lessonSlug } : {};
  const content = (
    <Suspense fallback={<Spinner label={`Loading ${sections[activeSection].label}`} className="mt-6 text-[var(--accent)]" />}>
      <LearnContent {...props} />
    </Suspense>
  );

  return (
    <div className="@container">
      <div className={activeSection !== "figures" && activeSection !== "messengers" ? "mx-auto max-w-[45rem] @4xl:max-w-[65rem]" : ""}>
        <div className="relative mb-4 border-b border-[var(--border-subtle)] pb-2 text-sm @lg:mb-6">
          {reading && <a className="sr-only focus:not-sr-only focus:block focus:max-w-[52%] focus:py-3" href="#lesson">Skip to lesson</a>}
          <details key={activeSection} className="group">
            <summary className="flex min-h-11 w-fit max-w-[53%] cursor-pointer list-none items-center gap-2 rounded-lg py-2 font-bold text-[var(--cream)] hover:underline [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="size-4 shrink-0 text-[var(--teal)] group-open:rotate-180"><path d="m5 8 5 5 5-5" /></svg>
              Learn menu
            </summary>
            <nav aria-label="Learn sections" className="my-3 grid gap-1 rounded-xl bg-[var(--bg-secondary)] p-2 @xs:grid-cols-2 @lg:grid-cols-3">
              {(Object.keys(navigation) as (keyof typeof navigation)[]).map(section => (
                <Link key={section} prefetch={false}
                  href={section === "journeys" ? "/learn/journeys" : { pathname: "/learn", query: section === "good-news" ? lesson : { section, ...lesson } }}
                  aria-current={activeSection === section ? "page" : undefined}
                  className="flex min-h-11 min-w-0 items-center rounded-lg border border-transparent px-3 py-2 font-semibold text-[var(--text-secondary)] hover:bg-white/5 aria-[current=page]:border-[var(--accent)] aria-[current=page]:bg-[var(--accent-glow)] aria-[current=page]:text-[var(--accent-hover)]">
                  {navigation[section].label}
                </Link>
              ))}
            </nav>
            <nav aria-label="More ways to learn" className="mb-2 grid min-w-0 gap-x-4 @xs:grid-cols-2 @2xl:grid-cols-3">
              {resources.map(([href, label]) => (
                <Link key={href} href={{ pathname: href }} prefetch={false} className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-semibold text-[var(--teal)] underline-offset-4 hover:underline">{label} →</Link>
              ))}
            </nav>
          </details>
          <Link href="/today" prefetch={false} className="absolute end-0 top-0 inline-flex min-h-11 max-w-[46%] items-center justify-center rounded-xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] px-2 py-1 text-center text-xs font-bold text-[var(--teal)] hover:border-current @xs:px-4 @xs:text-sm">My Day with God</Link>
        </div>
        {reading ? <section id="lesson" aria-label="Gospel lesson" tabIndex={-1} className="scroll-mt-24 rounded-sm">{content}</section> : content}
      </div>
    </div>
  );
}
