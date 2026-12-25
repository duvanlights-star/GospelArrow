import Link from "next/link";
import { Suspense } from "react";
import { GoodNewsLibrary } from "@/components/learn/GoodNewsLibrary";
import { DailyDevotional, ReadingPlans } from "@/components/learn/Devotional";
import { HistoryGallery } from "@/components/learn/HistoryGallery";
import { Spinner } from "@/components/ui/Spinner";
import { mergePublishedLearnContent, type LearnContentRow } from "@/lib/learn/content";
import { ReadingLibrary } from "@/components/learn/ReadingLibrary";
import { matchesOriginalLesson } from "@/components/community/readingDiscussion";
import { getLearnLessons } from "@/lib/learn/lessons-server";
import { readingPlans } from "@/lib/learn/devotions";
import { planHref } from "@/lib/learn/reading-schedule";
import type { ReadingItem } from "@/lib/learn/library";
import { defaultLearnPeople } from "@/lib/learn/defaults";
import { createClient } from "@/lib/supabase/server";

const sections = {
  "good-news": { label: "The Good News", kind: "lesson" },
  daily: { label: "Daily devotional" },
  plans: { label: "Reading plans" },
  figures: { label: "Biblical Figures", kind: "figure", description: "Meet people in the Bible and read the passages that tell their stories." },
  messengers: { label: "Kingdom Messengers", kind: "messenger", description: "Discover how Christians through history have served their neighbours and shared the good news of Jesus." },
  library: { label: "My library" },
} as const;

type Section = keyof typeof sections;
type LearnProps = { activeSection: Section; lessonSlug?: string; plan?: string | string[]; day?: string | string[] };

async function LearnContent({ activeSection, lessonSlug, plan, day }: LearnProps) {
  if (activeSection === "daily") return <DailyDevotional />;
  if (activeSection === "plans") return <ReadingPlans plan={plan} day={day} />;

  if (activeSection === "good-news" || activeSection === "library") {
    const lessons = await getLearnLessons();
    if (activeSection === "good-news") return <GoodNewsLibrary lessons={lessons} lessonSlug={lessonSlug} />;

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
    return <ReadingLibrary items={items} paths={paths} edited={edited} />;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_published_learn_content", {
    requested_kind: sections[activeSection].kind,
  });
  const rows: LearnContentRow[] = error || !data ? [] : data;

  const people = mergePublishedLearnContent(defaultLearnPeople(activeSection), rows);
  return (
    <section>
      <h1 className="ga-display text-4xl text-[var(--cream)] sm:text-5xl">{sections[activeSection].label}</h1>
      <p className="mt-3 mb-7 max-w-2xl leading-7 text-[var(--text-secondary)]">{sections[activeSection].description}</p>
      <HistoryGallery key={activeSection} kind={activeSection} people={people} />
    </section>
  );
}

export function LearnSections({ activeSection, lessonSlug, plan, day }: LearnProps) {
  // Keep the chapter in the URL while exploring the other sections.
  const lesson = lessonSlug ? { lesson: lessonSlug } : {};

  return (
    <div className="@container">
      <div className={activeSection !== "figures" && activeSection !== "messengers" ? "mx-auto max-w-[45rem] @4xl:max-w-[65rem]" : ""}>
        <nav aria-label="Learn sections" className="mb-5 grid grid-cols-6 gap-x-1 border-b border-white/15 @3xl:mb-8 @3xl:flex @3xl:justify-between @4xl:justify-start @4xl:gap-5">
          {(Object.keys(sections) as Section[]).map((section) => (
            <Link
              key={section}
              href={{ pathname: "/learn", query: section === "good-news" ? lesson : { section, ...lesson } }}
              aria-current={activeSection === section ? "page" : undefined}
              className="col-span-2 flex min-h-12 items-center justify-center border-b-2 border-transparent px-0.5 py-2 text-center text-xs leading-5 font-semibold text-balance text-[var(--text-secondary)] transition-colors hover:text-white aria-[current=page]:border-[var(--accent)] aria-[current=page]:text-[var(--accent-hover)] @sm:text-sm @3xl:pb-3 @5xl:text-base"
            >
              {sections[section].label}
            </Link>
          ))}
        </nav>
        <Suspense fallback={<Spinner label={`Loading ${sections[activeSection].label}`} className="mt-6 text-[var(--accent)]" />}>
          <LearnContent activeSection={activeSection} lessonSlug={lessonSlug} plan={plan} day={day} />
        </Suspense>
      </div>
    </div>
  );
}
