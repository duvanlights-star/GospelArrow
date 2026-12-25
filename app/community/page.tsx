import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { CommunityHub } from "@/components/community/CommunityHub";
import { communityConfig } from "@/lib/discord/community";

export const metadata: Metadata = { title: "Community Forum", description: "Join GospelArrow Fellowship Chat for prayer, conversation and encouragement with other Christians." };
export const dynamic = "force-dynamic";

export default function CommunityPage() {
  const config = communityConfig(process.env);
  return <AppShell pageHeader={{ eyebrow: "Connect in faith", title: "Community Forum", description: "A shared place for conversation, prayer, and fellowship." }}><CommunityHub config={config} /></AppShell>;
}
