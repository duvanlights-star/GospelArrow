import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { WeekLandscape } from "@/components/learn/WeekLandscape";
import { ReadingPlan } from "@/components/learning/SevenDayPlan";
import { discipleshipPlans } from "@/lib/learning/paths";
import { parsePlanLink, type PlanQuery } from "@/lib/learning/plan";

const title = "My discipleship plan";
const description = "Choose 7, 14 or 30 days of Scripture, prayer and practice. Explore the Gospel, learn to pray, find hope or serve others.";
export const metadata = { title, description, alternates: { canonical: "/learn/plan" } };

export default async function PlanPage({ searchParams }: { searchParams: Promise<PlanQuery & { resume?: string | string[] }> }) {
  const query = await searchParams;
  const linked = parsePlanLink(query);
  const resume = query.resume === "1";
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description }}>
    <article className="@container mx-auto max-w-[64rem] [overflow-wrap:anywhere]">
      <nav className="flex flex-wrap justify-between gap-x-3 text-sm font-bold text-[var(--teal)]" aria-label="Plan navigation">
        <Link href="/today" className="inline-flex min-h-11 items-center">← My Day</Link>
        <Link href="/learn/journey" className="inline-flex min-h-11 items-center">My journey →</Link>
      </nav>
      <header className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#163935] to-[#38604d] p-4 @lg:p-7">
        <div className="@2xl:w-2/3">
          <p className="text-xs font-bold tracking-widest text-[#ffdb81] uppercase">Read · Pray · Practise</p>
          <h1 className="ga-display mt-2 text-3xl leading-tight text-[#fffae9] @lg:text-5xl">{title}</h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#e2f1e7] @lg:text-base">Choose 7, 14 or 30 days. Start any time and pause as needed. Your readings in My library count here too.</p>
        </div>
        <div className="absolute right-0 bottom-0 hidden h-full w-[36%] @2xl:block"><WeekLandscape /></div>
      </header>
      {linked === false && <p role="status" className="mt-3">That plan link is unavailable. Choose a focus and length below.</p>}
      <ReadingPlan key={JSON.stringify([linked, resume])} plans={discipleshipPlans} linked={linked || null} resume={resume} />
    </article>
  </AppShell>;
}
