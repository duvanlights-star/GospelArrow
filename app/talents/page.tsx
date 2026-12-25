import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/server";
import { TalentExplorer } from "@/components/talents/TalentExplorer";
import { loadPublicPosts } from "@/lib/posts/public";
import { PageIntro } from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Talent showcase", description: "Discover the gifts, creativity, and ministries shared by the GospelArrow community." };

export default function TalentsPage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Discover gifts", title: "Talent showcase", description: "Approved gifts, creativity, and ministries from the GospelArrow community." }}>
      <PageIntro eyebrow="Creativity with purpose" title="Gifts worth discovering" description="Explore music, teaching, writing, ministry, and creative work shared to encourage the community. This is GospelArrow’s talent showcase; Talent Rise is a separate creative-community preview." actionLabel="Share your gift" actionHref="/submit?type=talent" />
      <section aria-label="Explore talents">
        <Suspense fallback={<p role="status" className="py-4 text-sm text-[var(--text-secondary)]">Loading talents…</p>}>
          <TalentFeed />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function TalentFeed() {
  const supabase = await createClient();
  const result = await loadPublicPosts(supabase, "talent");
  return (
    <TalentExplorer
      communityPosts={result.items}
      hasMore={result.hasMore}
      nextOffset={result.nextOffset}
      liveError={Boolean(result.error)}
    />
  );
}
