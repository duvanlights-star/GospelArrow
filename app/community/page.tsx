import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { CommunityHub } from "@/components/community/CommunityHub";
import { isLessonDiscussion, readingDiscussion } from "@/components/community/readingDiscussion";
import { communityConfig } from "@/lib/discord/community";
import { getLearnLessons } from "@/lib/learn/lessons-server";

export const metadata: Metadata = { title: "Community Forum", description: "Join GospelArrow Fellowship Chat for prayer, conversation and encouragement with other Christians." };
export const dynamic = "force-dynamic";

type CommunityQuery = { discuss?: string | string[] };

export default async function CommunityPage({ searchParams }: { searchParams: Promise<CommunityQuery> }) {
  const { discuss } = await searchParams;
  const lessons = isLessonDiscussion(discuss) ? await getLearnLessons().catch(() => []) : [];
  const discussion = readingDiscussion(discuss, lessons);
  const config = communityConfig(process.env);
  return (
    <AppShell pageHeader={{ eyebrow: "Connect in faith", title: "Community Forum", description: "A shared place for conversation, prayer, and fellowship." }}>
      <CommunityHub config={config} discussion={discussion} />
    </AppShell>
  );
}
