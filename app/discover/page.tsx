import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { BookIcon, Globe, CommunityIcon, PencilIcon, HeartIcon, ListIcon, SparkIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Discover",
  alternates: { canonical: "/discover" },
  description: "Explore Bible quizzes, discipleship challenges, Fellowship Chat, creative gifts, testimonies and Christian news on GospelArrow.",
};

const groups = [
  {
    id: "learn",
    title: "Study Scripture",
    tone: "text-[var(--accent-hover)]",
    places: [
      { title: "My discipleship journey", href: "/learn/journey", description: "See your next reading, saved verses and steps on four paths.", Icon: ListIcon },
      { title: "My learning path", href: "/learn/path", description: "Choose your focus and time for six readings on your own, with family or in church.", Icon: BookIcon },
      { title: "Scripture explorer", href: "/explore", description: "Select a verse, follow a repeated word and see how a passage fits together.", Icon: BookIcon },
      { title: "Bible study tools", href: "/study-tools", description: "Search the readings, compare passages and make a study sheet.", Icon: BookIcon },
      { title: "Deeper Bible courses", href: "/courses", description: "Explore Genesis, the Gospels and the early church through twelve lessons in six languages.", Icon: BookIcon },
      { title: "The Gospel in six languages", href: "/gospel", description: "Meet Jesus through five Bible readings. Listen, save a text copy or read with a friend.", Icon: Globe },
      { title: "Follow Jesus together", href: "/discipleship", description: "Explore four Bible studies in six languages with a friend or at your own pace.", Icon: BookIcon },
      { title: "Family Bible time", href: "/family", description: "Try a short Bible activity at home with questions for different ages.", Icon: HeartIcon },
      { title: "Bible quizzes", href: "/learn?section=quizzes", description: "Read a passage and try five questions, on your own or with a friend.", Icon: BookIcon },
    ],
  },
  {
    id: "practice",
    title: "Daily practice",
    tone: "text-[var(--teal)]",
    places: [
      { title: "Spiritual growth review", href: "/learn/review", description: "Look back privately on a week or a month of Scripture, prayer and service.", Icon: HeartIcon },
      { title: "This week’s Bible guide", href: "/learn/week", description: "Explore a passage through reading, prayer and one act of love. Return at your own pace.", Icon: BookIcon },
      { title: "Memorise Scripture", href: "/learn/memorise", description: "Practise a verse from memory and choose when to review it.", Icon: HeartIcon },
      { title: "My library", href: "/learn?section=library", description: "Resume an activity or revisit a community post you saved.", Icon: ListIcon },
      { title: "Daily encouragement", href: "/learn/encouragement", description: "Pause with today’s Scripture, a prayer and one small practice.", Icon: HeartIcon },
      { title: "Prayer journal", href: "/journal", description: "Write a prayer and return to it as your circumstances change.", Icon: BookIcon },
      { title: "Spiritual growth journeys", href: "/learn/journeys", description: "Spend five stages exploring one theme with Scripture, prayer and practice.", Icon: BookIcon },
      { title: "Discipleship challenges", href: "/learn?section=challenges", description: "Put a teaching of Jesus into practice, one step at a time.", Icon: PencilIcon },
      { title: "My achievements", href: "/learn/achievements", description: "Look back at completed studies, readings and acts of service.", Icon: ListIcon },
    ],
  },
  {
    id: "community",
    title: "Community",
    tone: "text-[var(--sky)]",
    places: [
      { title: "Fellowship Chat", href: "/community", description: "Choose a question about Scripture, prayer or encouragement to discuss with other members.", Icon: CommunityIcon },
      { title: "Prayer groups", href: "/community/groups", description: "Pray in a group for peace, gratitude or your neighbours. Join to read and reply.", Icon: HeartIcon },
      { title: "Prayer calendar", href: "/community/events", description: "Find a weekly 15-minute prayer time and save it to your calendar.", Icon: ListIcon },
      { title: "Bible study groups", href: "/community/studies", description: "Study Mark, Psalms or the letters in three sessions, with optional group discussion.", Icon: CommunityIcon },
      { title: "Encourage someone", href: "/community/encourage", description: "Explore a testimony or gift and find words for a thoughtful reply.", Icon: HeartIcon },
      { title: "Community outreach", href: "/community/outreach", description: "Choose an act of kindness nearby or online.", Icon: HeartIcon },
      { title: "Testimonies", href: "/testimonies", description: "Personal stories of faith, hope, and encouragement.", Icon: HeartIcon },
      { title: "Talent showcase", href: "/talents", description: "Music, writing, teaching, and creative work shared by the community.", Icon: SparkIcon },
      { title: "Christian News Feed", href: "/news", description: "Short, attributed briefings with links to the original publishers.", Icon: ListIcon },
    ],
  },
  {
    id: "church",
    title: "Church life",
    tone: "text-[var(--coral)]",
    places: [
      { title: "Church community support", href: "/churches/support", description: "Ask for company, offer practical help or plan a rota with your church.", Icon: CommunityIcon },
      { title: "Christian mentorship", href: "/mentorship", description: "Prepare four conversations with an adult you know and trust.", Icon: HeartIcon },
      { title: "Church leader resources", href: "/churches/leaders", description: "Prepare a group study with a timed guide and a participant handout.", Icon: ListIcon },
      { title: "Church leadership development", href: "/churches/leadership", description: "Practise responding to real situations in a group and discuss your choices with a coach.", Icon: CommunityIcon },
      { title: "Church partnerships", href: "/churches", description: "Plan a shared study for two groups and prepare an invitation in the guest language.", Icon: CommunityIcon },
    ],
  },
] as const;

const filter = "inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-bold text-[var(--text-secondary)] hover:border-[var(--teal)] aria-[current=page]:border-[var(--teal)] aria-[current=page]:bg-[var(--teal-glow)] aria-[current=page]:text-[var(--teal)]";
const shortcut = "inline-flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3 text-sm font-bold text-[var(--cream)] hover:border-[var(--accent)]";

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ purpose?: string | string[] }> }) {
  const { purpose } = await searchParams;
  const selected = groups.find(group => group.id === purpose);
  return (
    <AppShell pageHeader={{ eyebrow: "GospelArrow", title: "Discover", description: "Choose a place to begin." }}>
      <article className="@container mx-auto max-w-6xl [overflow-wrap:anywhere]">
        <h1 className="ga-display text-4xl leading-tight text-[var(--cream)] @lg:text-5xl">Discover</h1>
        <p className="mt-2 text-base leading-7 text-[var(--text-secondary)]">Read Scripture, meet people through their stories or find a way to serve.</p>
        <nav aria-label="Starting points" className="mt-5 grid gap-2 @2xl:grid-cols-3">
          <Link href="/today" prefetch={false} className="inline-flex min-h-12 items-center justify-between gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--bg-primary)] hover:bg-[var(--accent-hover)]">My Day with God <span aria-hidden="true">→</span></Link>
          <Link href="/learn?lesson=gospel#lesson" prefetch={false} className={shortcut}>Explore the Gospel <span aria-hidden="true">→</span></Link>
          <Link href="/learn/reflections" prefetch={false} className={shortcut}>Weekly reflections <span aria-hidden="true">→</span></Link>
        </nav>
        <nav aria-label="Filter by purpose" className="mt-6 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-5">
          <Link href="/discover" prefetch={false} aria-current={!selected ? "page" : undefined} className={filter}>All</Link>
          {groups.map(group => (
            <Link key={group.id} href={{ pathname: "/discover", query: { purpose: group.id } }} prefetch={false}
              className={filter} aria-current={group === selected ? "page" : undefined}>{group.title}</Link>
          ))}
        </nav>
        {purpose !== undefined && !selected && <p role="status" className="mt-4 text-sm text-[var(--accent-hover)]">That filter is unavailable. Showing all sections.</p>}
        {(selected ? [selected] : groups).map(group => (
          <section key={group.id} aria-labelledby={group.id} className="mt-7">
            <h2 id={group.id} className={"ga-display text-2xl @lg:text-3xl " + group.tone}>{group.title}</h2>
            <div className="mt-3 grid gap-2 @xl:grid-cols-2 @5xl:grid-cols-3">
              {group.places.map(({ title, href, description, Icon }) => (
                <Link key={href} href={href} prefetch={false} className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 hover:border-[var(--accent)]">
                  <span className={"mt-0.5 shrink-0 " + group.tone}><Icon className="size-5" /></span>
                  <span>
                    <span className="block font-bold text-[var(--cream)] underline-offset-4 group-hover:underline">{title}</span>
                    <span className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">{description}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <Link href="/submit" prefetch={false} className="mt-6 inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent-hover)] hover:underline">Share a talent or testimony →</Link>
      </article>
    </AppShell>
  );
}
