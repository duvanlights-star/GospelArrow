import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { LearnSections } from "@/components/learn/LearnSections";
import { planReading } from "@/lib/learn/reading-schedule";

type LearnQuery = Partial<Record<"section" | "lesson" | "plan" | "day", string | string[]>>;
type PageProps = { searchParams: Promise<LearnQuery> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { section, plan, day } = await searchParams;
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
  const { section, lesson, plan, day } = await searchParams;
  const activeSection = section === "figures" || section === "messengers" || section === "daily" || section === "plans" ? section : "good-news";
  const lessonSlug = typeof lesson === "string" && /^[a-z0-9-]{1,80}$/.test(lesson) ? lesson : undefined;

  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Explore the Bible and stories of Christian faith." }}>
      <LearnSections activeSection={activeSection} lessonSlug={lessonSlug} plan={plan} day={day} />
    </AppShell>
  );
}
