import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { HeartIcon, ListIcon, SparkIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Discover",
  description: "Explore talents, personal testimonies, and the Christian News Feed on GospelArrow.",
};

const places = [
  { title: "Talent showcase", href: "/talents", description: "Music, writing, teaching, and creative work shared by the community.", Icon: SparkIcon },
  { title: "Testimonies", href: "/testimonies", description: "Personal stories of faith, hope, and encouragement.", Icon: HeartIcon },
  { title: "Christian News Feed", href: "/news", description: "Short, attributed briefings with links to the original publishers.", Icon: ListIcon },
] as const;

export default function DiscoverPage() {
  return <AppShell><div className="mx-auto max-w-5xl">
    <header className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Explore GospelArrow</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Discover</h1>
      <p className="mt-4 text-base leading-7 text-[var(--text-secondary)]">Find a gift, read a story, or catch up on the news. Choose where you would like to begin.</p>
    </header>
    <section aria-label="Choose what to discover" className="mt-8 grid gap-4 md:grid-cols-3">{places.map(({ title, href, description, Icon }) => <Link key={href} href={href} className="group flex flex-col rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 transition hover:border-[var(--accent)]/40">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-[var(--accent-hover)]"><Icon className="h-5 w-5" /></span>
      <h2 className="mt-5 text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">{description}</p>
      <span className="mt-auto pt-5 text-sm font-semibold text-[var(--accent-hover)]">Explore <span aria-hidden="true">→</span></span>
    </Link>)}</section>
    <p className="mt-7 text-sm leading-7 text-[var(--text-muted)]">Something you would like to share? Use the <span className="font-semibold text-[var(--text-secondary)]">Share</span> button at the top of the page.</p>
  </div></AppShell>;
}
