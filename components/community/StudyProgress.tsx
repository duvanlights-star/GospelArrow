"use client";

import Link from "next/link";
import { goldButton } from "@/components/learn/PracticeControls";
import { useReading } from "@/components/learn/ReadingProvider";
import { pathProgress, type PracticePath } from "@/lib/learn/practice-progress";

// Only public IDs and a group title cross the client boundary. The session
// text and Bible passages stay in the server reader.
export function StudyProgress({ path, catalogue = false }: { path: PracticePath; catalogue?: boolean }) {
  const { state, ready, error } = useReading();
  const { count, next, finished } = pathProgress(path, state.completed);
  const label = !ready || !count ? "Start study" : finished ? "Revisit study" : `Resume at session ${next}`;
  return (
    <div className="mt-auto">
      <p role="status" className="text-sm font-semibold text-[var(--teal)]">
        {!ready ? (error ? "Progress unavailable" : `${path.ids.length} sessions`)
          : finished ? "✓ All sessions complete" : `${count} of ${path.ids.length} sessions complete`}
      </p>
      {catalogue && (
        <Link prefetch={false} className={`${goldButton} mt-3 w-full`}
          href={{ pathname: "/community/studies", query: { group: path.slug, session: ready && next ? next : 1 },
            hash: ready && count ? "study-session" : undefined }}>
          {label}<span className="sr-only"> · {path.title}</span><span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
