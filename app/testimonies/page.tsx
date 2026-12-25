import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/server";
import { TestimonyExplorer } from "@/components/testimonies/TestimonyExplorer";
import { loadPublicPosts } from "@/lib/posts/public";
import { PageIntro } from "@/components/layout/PageIntro";

export const metadata: Metadata = { title: "Testimonies", description: "Read stories of faith, healing, freedom, provision, restoration, and answered prayer." };

export default function TestimoniesPage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Stories of faith", title: "Testimonies", description: "Read stories of salvation, healing, freedom, provision, restoration, and answered prayer." }}>
      <PageIntro eyebrow="Hope through real stories" title="Faith made visible" description="Read honest testimonies of salvation, healing, provision, restoration, and the quiet ways God meets people." actionLabel="Share your testimony" actionHref="/submit?type=testimony" />
      <section aria-label="Explore testimonies">
        <Suspense fallback={<p role="status" className="py-4 text-sm text-[var(--text-secondary)]">Loading testimonies…</p>}>
          <TestimonyFeed />
        </Suspense>
      </section>
    </AppShell>
  );
}

async function TestimonyFeed() {
  const supabase = await createClient();
  const result = await loadPublicPosts(supabase, "testimony");
  return (
    <TestimonyExplorer
      communityPosts={result.items}
      hasMore={result.hasMore}
      nextOffset={result.nextOffset}
      liveError={Boolean(result.error)}
    />
  );
}
