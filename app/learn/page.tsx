import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { ReadingTitle } from "@/components/learn/ReadingProvider";
import { LearnSections } from "@/components/learn/LearnSections";
import { planReading } from "@/lib/learn/reading-schedule";
import { quizzes, challenges } from "@/lib/learn/practice";
import { selectedStep } from "@/lib/learn/practice-progress";

type LearnQuery = Partial<Record<"section" | "lesson" | "plan" | "day" | "quiz" | "challenge" | "step", string | string[]>>;
type PageProps = { searchParams: Promise<LearnQuery> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  return readingMetadata(await searchParams);
}

function readingMetadata({ section, plan, day, quiz, challenge, step }: LearnQuery) {
  if (section === "quizzes") {
    const topic = quizzes.find(item => item.slug === quiz);
    return {
      title: topic ? `${topic.title} · Bible quiz` : "Bible quizzes",
      description: topic?.description ?? "Explore Scripture with five questions at a time, read the passage and learn why each answer fits.",
    };
  }
  if (section === "challenges") {
    const topic = challenges.find(item => item.slug === challenge);
    const number = topic && selectedStep(step, topic.steps.length);
    return {
      title: topic && number ? `${topic.title} · Step ${number}` : "Discipleship challenges",
      description: topic?.description ?? "Take small steps of faith with Scripture, prayer and everyday acts of love at your own pace.",
    };
  }
  if (section === "library") return {
    title: "My library",
    description: "Return to a reading, pick up a challenge or choose a reading focus.",
    robots: { index: false },
  };
  if (section === "daily") return {
    title: "Daily devotional",
    description: "Read today’s Scripture, reflect on its meaning and take a practical step of faith with a short prayer.",
  };
  if (section === "plans") {
    const reading = planReading(plan, day);
    return {
      title: reading ? `${reading.plan.title} · Day ${reading.number} · ${reading.devotion.title}` : "Bible reading plans",
      description: reading?.plan.description ?? "Meet Jesus in seven days or explore discipleship for thirty days with guided Scripture readings, reflection and prayer.",
    };
  }
  return {
    title: section === "figures" ? "Biblical Figures" : section === "messengers" ? "Kingdom Messengers" : "Learn",
    description: "Read the Gospel, explore daily devotionals and meet people from Scripture and Christian history.",
  };
}

export default async function LearnPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const { section, lesson, plan, day } = query;
  const activeSection = section === "quizzes" || section === "challenges" || section === "figures" || section === "messengers" || section === "daily" || section === "plans" || section === "library" ? section : "good-news";
  const lessonSlug = typeof lesson === "string" && /^[a-z0-9-]{1,80}$/.test(lesson) ? lesson : undefined;

  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Explore the Bible and stories of Christian faith." }}>
      <ReadingTitle title={readingMetadata(query).title} />
      <LearnSections activeSection={activeSection} lessonSlug={lessonSlug} plan={plan} day={day} quiz={query.quiz} challenge={query.challenge} step={query.step} />
    </AppShell>
  );
}
