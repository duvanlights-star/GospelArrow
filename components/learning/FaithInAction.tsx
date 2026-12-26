import Link from "next/link";
import { serviceFor } from "@/lib/learning/service";
import { supportPath } from "@/lib/support/guides";

export function FaithInAction({ reading }: { reading: string }) {
  const step = serviceFor(reading);
  if (!step) return null;
  const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
  return <section className="mt-5 border-t border-white/10 pt-5">
    <h3 className="text-sm font-bold text-[var(--accent-hover)]">Faith into action · {step.title}</h3>
    <p className="mt-2 max-w-prose leading-7">{step.practice}</p>
    <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">If it helps, choose a private planning guide. Nothing is sent to anyone.</p>
    <div className="mt-1 flex flex-wrap gap-x-6">
      <Link prefetch={false} href={supportPath("seek", step.need)} className={link}>{step.ask} →</Link>
      <Link prefetch={false} href={supportPath("help", step.need)} className={link}>{step.offer} →</Link>
    </div>
  </section>;
}
