import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { LearnSections } from "@/components/learn/LearnSections";

export const metadata: Metadata = {
  title: "Learn",
  description: "Read the Gospel, reflect on life in the Spirit and meet people from Scripture and Christian history.",
};

type LearnQuery = { section?: string | string[]; lesson?: string | string[] };

export default async function LearnPage({ searchParams }: { searchParams: Promise<LearnQuery> }) {
  const { section, lesson } = await searchParams;
  const activeSection = section === "figures" || section === "messengers" ? section : "good-news";
  const lessonSlug = typeof lesson === "string" && /^[a-z0-9-]{1,80}$/.test(lesson) ? lesson : undefined;

  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "Explore the Bible and stories of Christian faith." }}>
      <LearnSections activeSection={activeSection} lessonSlug={lessonSlug} />
    </AppShell>
  );
}
