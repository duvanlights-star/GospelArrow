import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/server";
import { TalentExplorer } from "@/components/talents/TalentExplorer";
import { loadPublicPosts } from "@/lib/posts/public";
import { PageIntro } from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Talents", description: "Discover the gifts, creativity, and ministries shared by the GospelArrow community." };

export default async function TalentsPage() {
  const supabase = await createClient();
  const result = await loadPublicPosts(supabase, "talent");
  return <AppShell pageHeader={{ eyebrow: "Discover gifts", title: "Talents", description: "Explore the gifts, creativity, and ministries being shared by the GospelArrow community." }}><PageIntro eyebrow="Creativity with purpose" title="Gifts worth discovering" description="Explore music, teaching, writing, ministry, and creative work shared to encourage the community." actionLabel="Share your gift" actionHref="/submit?type=talent" /><section aria-label="Explore talents"><TalentExplorer communityPosts={result.items} hasMore={result.hasMore} nextOffset={result.nextOffset} liveError={result.error ? "Live community talents are temporarily unavailable. Please refresh shortly." : undefined} /></section></AppShell>;
}
