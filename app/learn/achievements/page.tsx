import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Achievements } from "@/components/learn/Achievements";
import { achievementCatalogue } from "@/lib/learn/achievement-catalogue";

export const metadata: Metadata = {
  title: "My achievements",
  robots: { index: false, follow: false },
};

export default function AchievementsPage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Grow in faith", title: "Learn", description: "My achievements" }}>
      <div className="@container mx-auto max-w-5xl">
        <Link className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] hover:underline" href="/learn?section=library">
          <span aria-hidden="true">←</span> My library
        </Link>
        <h1 className="ga-display text-4xl text-[var(--cream)] @lg:text-5xl">My achievements</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
          Take a moment to remember what you’ve read and practised. Your worth in Christ never depends on how many badges you earn.
        </p>
        <Achievements catalogue={achievementCatalogue} />
      </div>
    </AppShell>
  );
}
