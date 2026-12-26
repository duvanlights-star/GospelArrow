import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { BookIcon, Globe, CommunityIcon, PencilIcon, HeartIcon, ListIcon, SparkIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Discover",
  description: "Explore Bible quizzes, discipleship challenges, Fellowship Chat, creative gifts, testimonies and Christian news on GospelArrow.",
};

const places = [
  { title: "The Gospel in six languages", href: "/gospel", description: "Meet Jesus through five Bible readings. Listen, save a text copy or read with a friend.", Icon: Globe },
  { title: "Follow Jesus together", href: "/discipleship", description: "Explore four Bible studies in six languages with a friend or at your own pace.", Icon: BookIcon },
  { title: "My learning path", href: "/learn/path", description: "Choose your focus and time for six readings on your own, with family or in church.", Icon: BookIcon },
  { title: "Scripture explorer", href: "/explore", description: "Select a verse, follow a repeated word and see how a passage fits together.", Icon: BookIcon },
  { title: "Memorise Scripture", href: "/learn/memorise", description: "Practise a verse from memory and choose when to review it.", Icon: HeartIcon },
  { title: "Church community support", href: "/churches/support", description: "Ask for company, offer practical help or plan a rota with your church.", Icon: CommunityIcon },
  { title: "Deeper Bible courses", href: "/courses", description: "Explore Genesis, the Gospels and the early church through twelve lessons in six languages.", Icon: BookIcon },
  { title: "Bible study tools", href: "/study-tools", description: "Search the readings, compare passages and make a study sheet.", Icon: BookIcon },
  { title: "Family Bible time", href: "/family", description: "Try a short Bible activity at home with questions for different ages.", Icon: HeartIcon },
  { title: "Church leadership development", href: "/churches/leadership", description: "Practise responding to real situations in a group and discuss your choices with a coach.", Icon: CommunityIcon },
  { title: "Christian mentorship", href: "/mentorship", description: "Prepare four conversations with an adult you know and trust.", Icon: HeartIcon },
  { title: "Church leader resources", href: "/churches/leaders", description: "Prepare a group study with a timed guide and a participant handout.", Icon: ListIcon },
  { title: "Church partnerships", href: "/churches", description: "Plan a shared study for two groups and prepare an invitation in the guest language.", Icon: CommunityIcon },
  { title: "This week’s Bible guide", href: "/learn/week", description: "Explore a passage through reading, prayer and one act of love. Return at your own pace.", Icon: BookIcon },
  { title: "Encourage someone", href: "/community/encourage", description: "Explore a testimony or gift and find words for a thoughtful reply.", Icon: HeartIcon },
  { title: "My library", href: "/learn?section=library", description: "Resume an activity or revisit a community post you saved.", Icon: ListIcon },
  { title: "Talent showcase", href: "/talents", description: "Music, writing, teaching, and creative work shared by the community.", Icon: SparkIcon },
  { title: "Testimonies", href: "/testimonies", description: "Personal stories of faith, hope, and encouragement.", Icon: HeartIcon },
  { title: "Christian News Feed", href: "/news", description: "Short, attributed briefings with links to the original publishers.", Icon: ListIcon },
  { title: "Daily encouragement", href: "/learn/encouragement", description: "Pause with today’s Scripture, a prayer and one small practice.", Icon: HeartIcon },
  { title: "Prayer journal", href: "/journal", description: "Write a prayer and return to it as your circumstances change.", Icon: BookIcon },
  { title: "Bible study groups", href: "/community/studies", description: "Study Mark, Psalms or the letters in three sessions, with optional group discussion.", Icon: CommunityIcon },
  { title: "My achievements", href: "/learn/achievements", description: "Look back at completed studies, readings and acts of service.", Icon: ListIcon },
  { title: "Community outreach", href: "/community/outreach", description: "Choose an act of kindness nearby or online.", Icon: HeartIcon },
  { title: "Prayer groups", href: "/community/groups", description: "Pray in a group for peace, gratitude or your neighbours. Join to read and reply.", Icon: HeartIcon },
  { title: "Spiritual growth journeys", href: "/learn/journeys", description: "Spend five stages exploring one theme with Scripture, prayer and practice.", Icon: BookIcon },
  { title: "Prayer calendar", href: "/community/events", description: "Find a weekly 15-minute prayer time and save it to your calendar.", Icon: ListIcon },
  { title: "Bible quizzes", href: "/learn?section=quizzes", description: "Read a passage and try five questions, on your own or with a friend.", Icon: BookIcon },
  { title: "Discipleship challenges", href: "/learn?section=challenges", description: "Put a teaching of Jesus into practice, one step at a time.", Icon: PencilIcon },
  { title: "Fellowship Chat", href: "/community", description: "Choose a question about Scripture, prayer or encouragement to discuss with other members.", Icon: CommunityIcon },
] as const;

export default function DiscoverPage() {
  return <AppShell><div className="mx-auto max-w-5xl">
    <header className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Explore GospelArrow</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Discover</h1>
      <p className="mt-4 text-base leading-7 text-[var(--text-secondary)]">Explore Scripture, meet people through their stories, or find a conversation to join.</p>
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
