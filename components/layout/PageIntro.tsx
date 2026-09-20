import Link from "next/link";
import type { Route } from "next";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: Route;
  children?: React.ReactNode;
};

export function PageIntro({ eyebrow, title, description, actionLabel, actionHref, children }: PageIntroProps) {
  return <section className="ga-reveal relative mb-8 overflow-hidden rounded-[1.75rem] border border-[var(--accent)]/20 bg-gradient-to-br from-[#293128] via-[var(--bg-secondary)] to-[#342c19] p-6 shadow-[0_22px_65px_rgba(0,0,0,0.14)] md:p-9">
    <span aria-hidden="true" className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--sky-glow)] blur-3xl" />
    <span aria-hidden="true" className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[var(--accent-glow)] blur-3xl" />
    <div className="relative flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#d1d5ca] md:text-base">{description}</p>
      </div>
      {children ?? (actionLabel && actionHref ? <Link href={actionHref} className="inline-flex shrink-0 items-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black transition hover:bg-[var(--accent-hover)]">{actionLabel}</Link> : null)}
    </div>
  </section>;
}
