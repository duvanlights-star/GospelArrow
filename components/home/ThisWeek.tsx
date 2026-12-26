import Link from "next/link";
import { ReadingProvider } from "@/components/learn/ReadingProvider";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { NextActivity } from "@/components/learn/WeekProgress";
import { returnPaths, weekLinks } from "@/lib/learn/week-links";
import { weekSelection } from "@/lib/learn/weeks";

export function ThisWeek({ now }: { now: Date }) {
  const { week } = weekSelection(undefined, now);
  const passage = weekLinks.find(guide => guide.slug === week.slug)!.passage;
  return (
    <section aria-label="This week and your next step" className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#21362b] @min-[64rem]:mt-6">
      <Link prefetch={false} href="/learn/week" className="group relative flex flex-wrap items-center gap-x-5 gap-y-1 bg-gradient-to-r from-[#365944] to-[#20362b] p-5 hover:brightness-110 @lg:px-6 @lg:pl-52">
        <span aria-hidden="true" className="absolute bottom-0 left-0 hidden h-full w-48 -scale-x-100 @lg:block"><WeekLandscape /></span>
        <span className="min-w-[min(100%,14rem)] flex-1">
          <span className="text-xs font-bold tracking-[0.12em] text-[#ffda85] uppercase">This week · {passage}</span>
          <span className="ga-display mt-1 block text-2xl text-balance text-[#fff9ed] @4xl:text-[1.7rem]">{week.title}</span>
        </span>
        <span className="flex min-h-11 items-center gap-2 text-sm font-bold text-[#ffdf94] group-hover:underline">Open weekly guide <span aria-hidden="true">→</span></span>
      </Link>
      <ReadingProvider><NextActivity paths={returnPaths} /></ReadingProvider>
    </section>
  );
}
