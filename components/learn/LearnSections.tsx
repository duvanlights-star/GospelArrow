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
  "good-news": { label: "The Good News", short: "Good News" },
  daily: { label: "Daily devotional", short: "Daily" },
  plans: { label: "Reading plans", short: "Plans" },
  library: { label: "My library", short: "My library" },
  quizzes: { label: "Quizzes", short: "Quizzes" },
  challenges: { label: "Challenges", short: "Challenges" },
  figures: { label: "Biblical Figures", short: "Figures", kind: "figure", description: "Meet people in the Bible and read the passages that tell their stories." },
  messengers: { label: "Kingdom Messengers", short: "Messengers", kind: "messenger", description: "Discover how Christians through history have served their neighbours and shared the good news of Jesus." },
} as const;

type Section = keyof typeof sections;
const navigation = { ...sections, journeys: { label: "Journeys", short: "Journeys" } };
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

export function LearnSections(props: LearnProps) {
  const { activeSection, lessonSlug } = props;
  // Keep the chapter in the URL while exploring the other sections.
  const lesson = lessonSlug ? { lesson: lessonSlug } : {};

  return (
    <div className="@container">
      <div className={activeSection !== "figures" && activeSection !== "messengers" ? "mx-auto max-w-[45rem] @4xl:max-w-[65rem]" : ""}>
        <nav aria-label="Learn sections" className="mb-6 grid grid-cols-3 gap-x-0.5 border-b border-white/15 @3xl:mb-8 @3xl:flex @3xl:justify-between">
          {(Object.keys(navigation) as (keyof typeof navigation)[]).map((section) => (
            <Link
              key={section}
              aria-label={navigation[section].label}
              href={section === "journeys" ? "/learn/journeys" : { pathname: "/learn", query: section === "good-news" ? lesson : { section, ...lesson } }}
              aria-current={activeSection === section ? "page" : undefined}
              className="flex min-h-11 min-w-0 items-center justify-center border-b-2 border-transparent px-0.5 py-2 text-center text-[0.6875rem] leading-4 [overflow-wrap:anywhere] @min-[21rem]:text-xs font-semibold text-balance text-[var(--text-secondary)] transition-colors hover:text-white aria-[current=page]:border-[var(--accent)] aria-[current=page]:text-[var(--accent-hover)] @sm:text-sm @3xl:pb-3 @4xl:text-[0.8125rem] @5xl:text-sm"
            >
              <span className="@5xl:hidden">{navigation[section].short}</span>
              <span className="hidden @5xl:inline">{navigation[section].label}</span>
            </Link>
          ))}
        </nav>
        {activeSection === "good-news" && <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link className="inline-flex min-h-11 items-center rounded-xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] px-4 py-2 text-sm font-bold text-[var(--teal)] hover:border-current" href="/learn/week" prefetch={false}>
            Read, pray and serve with this week’s guide →
          </Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4" href="/learn/path" prefetch={false}>My learning path</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4" href="/explore" prefetch={false}>Scripture explorer</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4" href="/learn/memorise" prefetch={false}>Memorise Scripture</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] underline underline-offset-4" href="/gospel" prefetch={false}>Read the Gospel in six languages</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--teal)] underline underline-offset-4" href="/discipleship" prefetch={false}>Study together in two languages</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] underline underline-offset-4" href="/courses" prefetch={false}>Deeper Bible courses</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] underline underline-offset-4" href="/study-tools" prefetch={false}>Bible study tools</Link>
          <Link className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] underline underline-offset-4" href="/family" prefetch={false}>Family Bible time</Link>
        </div>}
        <Suspense fallback={<Spinner label={`Loading ${sections[activeSection].label}`} className="mt-6 text-[var(--accent)]" />}>
          <LearnContent {...props} />
        </Suspense>
      </div>
    </div>
  );
}
