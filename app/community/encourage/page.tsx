import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EncourageDraft } from "@/components/community/EncourageDraft";
import { AppShell } from "@/components/layout/AppShell";
import { LearnUnavailable } from "@/components/learn/LearnUnavailable";
import { encourageLinks, loadEncouragement, type EncourageSelection, type EncourageSettings } from "@/lib/community/encourage";
import { categoryLabel } from "@/lib/data/categories";
import { getPassage } from "@/lib/learn/readings";
import type { PublicPostType } from "@/lib/posts/public";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Encourage someone",
  description: "Read a community testimony, discover someone’s gift and find words of encouragement to offer on GospelArrow.",
};

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] underline-offset-4 hover:underline";
const muted = "text-sm leading-6 text-[var(--text-secondary)]";

function Welcome() {
  const verse = getPassage("Romans 12:14–18")?.find(line => line.number === "15");
  return (
    <header className="ga-light-panel relative isolate overflow-hidden rounded-2xl p-5 @lg:p-7 @4xl:p-9">
      <svg viewBox="0 0 220 160" fill="none" stroke="#396049" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true" className="absolute top-1/2 right-[3%] -z-10 hidden w-[25%] -translate-y-1/2 @2xl:block">
        <circle cx="110" cy="80" r="75" fill="#699970" fillOpacity=".14" stroke="none" />
        <path d="M66 138Q15 124 22 55M155 140q44-23 42-85" />
        <path fill="#769760" d="M23 87Q3 83 5 64q17 4 18 23Zm9 23Q15 112 8 95q18-1 24 15Zm16 18q-16 9-30-4 16-6 30 4ZM22 69q-9-18 6-29 5 18-6 29Zm174 12q-13-15-2-32 10 15 2 32Zm-7 27q1-18 21-23-2 17-21 23Zm-14 18q10-14 30-10-10 14-30 10Z" />
        <g transform="rotate(-7 110 88)">
          <path fill="#ddb65c" d="m43 70 67-49 67 49v65H43Z" />
          <rect x="59" y="34" width="102" height="90" rx="4" fill="#fffae9" />
          <path fill="#d77d59" d="M110 84S90 73 90 61c0-11 13-15 20-6 7-9 20-5 20 6 0 12-20 23-20 23Z" />
          <path fill="#f3d982" d="m43 70 67 39 67-39v65H43Z" />
          <path fill="#fbe79e" d="m43 135 59-37q8-5 16 0l59 37Z" />
        </g>
        <path d="M58 25 48 16m24 3-3-12m93 12 6-12m8 22 10-7" />
      </svg>
      <div className="@2xl:max-w-[71%]">
        <h1 className="ga-display text-[clamp(2rem,7cqw,3.35rem)] leading-[1.08]">Encourage someone</h1>
        <p className="mt-3 max-w-xl leading-7">Read someone’s story or explore their gift. What’s one thing you could thank them for?</p>
        {verse && (
          <figure className="mt-5 border-l-2 border-[#7f773c] pl-4">
            <blockquote className="font-serif text-lg leading-7 @lg:text-xl">{verse.text}</blockquote>
            <figcaption className="mt-1 text-xs font-semibold text-[#465641]">Romans 12:15 · World English Bible</figcaption>
          </figure>
        )}
      </div>
    </header>
  );
}

function Post({ selection, settings, type }: {
  selection: EncourageSelection; settings: EncourageSettings; type: PublicPostType;
}) {
  const story = type === "testimony";
  const post = selection.state === "ready" ? selection.post : null;
  const paths = post && encourageLinks(type, post, settings);
  return (
    <article className="ga-surface min-w-0 overflow-hidden rounded-2xl">
      <div className={story ? "bg-gradient-to-br from-[var(--accent)]/10 to-transparent" : "bg-gradient-to-br from-[var(--teal)]/10 to-transparent"}>
        <div className="px-5 pt-5 @lg:px-6 @lg:pt-6">
          <h2 className={"flex items-center gap-3 text-xs font-bold tracking-[0.12em] uppercase " +
            (story ? "text-[var(--accent-hover)]" : "text-[var(--teal)]")}>
            {story ? "Testimony" : "Community gift"}
            <span aria-hidden="true" className="h-px flex-1 bg-current opacity-25" />
          </h2>
          {post && paths ? (
            <Link href={paths.detail} prefetch={false} className="group mt-3 block rounded-sm"
              aria-label={(story ? "Read testimony · " : "View gift · ") + post.title}>
              <h3 className="ga-display text-2xl leading-tight text-[var(--cream)] group-hover:underline group-hover:underline-offset-4 @lg:text-[1.7rem]">{post.title}</h3>
              <p className="mt-2 text-xs font-semibold text-[var(--text-secondary)]">{categoryLabel(post.category)}</p>
              <p className="mt-3 leading-7">{post.excerpt}</p>
              <span className={link + " mt-1 group-hover:underline"}>{story ? "Read testimony" : "View gift"} <span aria-hidden="true">→</span></span>
            </Link>
          ) : (
            <p className="mt-3 leading-7">
              {selection.state === "empty"
                ? (story ? "No testimonies to show yet." : "No gifts to show yet.")
                : (story ? "Testimonies are temporarily unavailable." : "Gifts are temporarily unavailable.")}
            </p>
          )}
        </div>
      </div>
      <div className="px-5 pb-4 @lg:px-6">
        {post && paths ? (
          <>
            <p className={muted + " mt-2"}>
              {story ? "Is the writer celebrating or grieving? Acknowledge what they shared without asking for more details." :
                "Look for one detail that stayed with you. What did it help you see or hear?"}
            </p>
            {paths.comment && <EncourageDraft key={post.id} kind={type} />}
            <div className="mt-2 flex flex-wrap gap-x-5">
              {paths.comment && <Link className={link} prefetch={false} href={paths.comment}>
                Comment on post<span className="sr-only"> · {post.title}</span> <span aria-hidden="true">→</span>
              </Link>}
              {paths.react && <Link className={link} prefetch={false} href={paths.react}>
                React on post<span className="sr-only"> · {post.title}</span> <span aria-hidden="true">→</span>
              </Link>}
            </div>
          </>
        ) : (
          <Link className={link + " mt-2"} prefetch={false} href={story ? "/community/outreach?action=encourage" : "/community/outreach?action=thank-a-creator"}>
            {story ? "How to encourage a storyteller" : "How to thank a creator"} <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </article>
  );
}

async function Selection() {
  await connection();
  const { testimony, talent, settings } = await loadEncouragement(createClient);
  const hasPosts = testimony.state === "ready" || talent.state === "ready";
  const failed = testimony.state === "unavailable" || talent.state === "unavailable";
  return (
    <section className="mt-5" aria-label="Today’s community selection">
      {(failed || (hasPosts && !settings)) && <LearnUnavailable message={failed
        ? "We couldn’t load all the community posts." : "We couldn’t check whether comments and reactions are open. You can still read."} />}
      {hasPosts && settings && (
        <p className={muted + " mb-4"}>
          {settings.comments && settings.reactions ? "Sign in to comment or react on the post. Comments are public." :
            settings.comments ? "Sign in to comment on the post. Comments are public. Reactions are paused." :
            settings.reactions ? "Comments are paused. Sign in to react on the post." :
            "Comments and reactions are paused. You can still read and pray for the people who shared."}
        </p>
      )}
      <div className="grid items-start gap-5 @3xl:grid-cols-2">
        <Post type="testimony" selection={testimony} settings={settings} />
        <Post type="talent" selection={talent} settings={settings} />
      </div>
      {!hasPosts && (
        <section className="ga-surface mt-5 rounded-2xl p-5">
          <h2 className="ga-display text-2xl text-[var(--cream)]">A note for someone you know</h2>
          <p className={muted + " mt-2"}>Think of a friend you’d like to thank or check in on. You can practise here without posting anything.</p>
          <EncourageDraft kind="note" />
        </section>
      )}
    </section>
  );
}

export default function EncouragePage() {
  return (
    <AppShell pageHeader={{ eyebrow: "Community", title: "Encouragement", description: "Find a kind word for someone today." }}>
      <div className="@container mx-auto max-w-5xl [overflow-wrap:anywhere]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
          <Link className={link} href="/community">← Community</Link>
          <Link className={link} href={{ pathname: "/learn/week" }}>This week <span aria-hidden="true">→</span></Link>
        </div>
        <Welcome />
        <p className="mt-6 leading-7">You can read without signing in. Each day we choose from recent testimonies and gifts.</p>
        <Suspense fallback={<p role="status" className={muted + " mt-4"}>Loading community posts…</p>}>
          <Selection />
        </Suspense>
        <nav className="mt-5 flex flex-wrap gap-x-6 border-t border-white/10 pt-3" aria-label="More ways to encourage someone">
          <Link className={link} prefetch={false} href="/testimonies">All testimonies →</Link>
          <Link className={link} prefetch={false} href="/talents">Talent showcase →</Link>
          <Link className={link} prefetch={false} href="/community?starter=encouragement">Encourage someone in Fellowship Chat →</Link>
        </nav>
      </div>
    </AppShell>
  );
}
