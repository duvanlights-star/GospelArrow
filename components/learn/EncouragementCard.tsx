import Link from "next/link";
import { dailyEncouragement } from "@/lib/learn/encouragement";

export function DailyEncouragement({ date }: { date?: Date }) {
  const { message, devotion } = dailyEncouragement(undefined, date);
  return (
    <section aria-labelledby="daily-encouragement" className="mt-5 flex min-w-0 flex-col gap-x-7 rounded-2xl border border-[var(--accent)]/20 bg-gradient-to-r from-[var(--accent)]/[0.085] to-white/[0.015] px-5 pt-4 pb-2 @min-[46rem]:flex-row @min-[46rem]:items-center @min-[46rem]:px-6 @min-[46rem]:py-5 @min-[64rem]:mt-6">
      <div className="min-w-0 flex-1">
        <h2 id="daily-encouragement" className="flex items-center gap-2 text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className="size-5 shrink-0">
            <path d="M12 21 3.8 12.7a5.6 5.6 0 0 1 7.9-8l.3.4.3-.4a5.6 5.6 0 0 1 7.9 8Z" />
          </svg>
          Daily encouragement
        </h2>
        <p className="mt-2 max-w-[46em] font-serif text-lg leading-7 text-pretty text-[var(--cream)] @min-[50rem]:text-xl">{message}</p>
      </div>
      <Link href={{ pathname: "/learn/encouragement", query: { reading: devotion.slug } }} prefetch={false}
        className="group inline-flex min-h-11 w-fit shrink-0 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline">
        Pause and pray <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
      </Link>
    </section>
  );
}
