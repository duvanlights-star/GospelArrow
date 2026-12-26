import Link from "next/link";
import { serviceFor } from "@/lib/learning/service";
import { supportPath } from "@/lib/support/guides";

export function FaithInAction({ reading }: { reading: string }) {
  const step = serviceFor(reading);
  if (!step) return null;
  const link = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--teal)] underline underline-offset-4 hover:text-white";
  return <section className="mt-5 border-t border-white/10 pt-5">
    <h3 className="text-sm font-bold text-[var(--accent-hover)]">Faith into action · {step.title}</h3>
    <p className="mt-2 text-sm leading-6">{step.practice}</p>
    <div className="mt-1 flex flex-wrap gap-x-6">
      <Link prefetch={false} href={supportPath("seek", step.need)} className={link}>{step.ask} →</Link>
      <Link prefetch={false} href={supportPath("help", step.need)} className={link}>{step.offer} →</Link>
    </div>
    <p className="text-xs leading-5 text-[var(--text-secondary)]">These links open private planning guides. Nothing is sent to anyone.</p>
  </section>;
}
