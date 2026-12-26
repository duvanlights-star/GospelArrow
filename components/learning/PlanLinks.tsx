import Link from "next/link";
import type { PlanReading } from "@/lib/learning/dashboard";

export function PlanLinks({ plans, title }: Pick<PlanReading, "plans" | "title">) {
  return <div className="flex flex-wrap gap-x-4">
    {plans.map(plan => <Link key={plan.href} prefetch={false} href={plan.href}
      className="inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white">
      {plan.title} · Day {plan.day}<span className="sr-only"> · {title}</span>
    </Link>)}
  </div>;
}
