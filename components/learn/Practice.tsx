import Link from "next/link";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { BibleQuiz } from "@/components/learn/BibleQuiz";
import { ChallengeLink, NextStep, PracticeCompletion, PracticePreferences, QuizLink, StepIndex } from "@/components/learn/PracticeControls";
import { ReadingDiscussion } from "@/components/learn/ReadingDiscussion";
import { FeaturedScripture, Passage } from "@/components/learn/Scripture";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { readingPlans } from "@/lib/learn/devotions";
import { quizzes, challenges } from "@/lib/learn/practice";
import { challengePath, quizHref, selectedStep } from "@/lib/learn/practice-progress";
import { devotionVerse } from "@/lib/learn/readings";
import { planHref } from "@/lib/learn/reading-schedule";

type Selection = string | string[] | undefined;
const heading = "ga-display text-[2rem] leading-[1.12] text-[var(--cream)] @lg:text-[2.75rem] @5xl:text-5xl";
const eyebrow = "text-xs font-bold tracking-[0.13em] text-[var(--accent-hover)] uppercase";
const link = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] hover:underline underline-offset-4";
const columns = "mt-5 grid items-start gap-6 [overflow-wrap:anywhere] @4xl:grid-cols-[minmax(0,1fr)_18rem] @5xl:gap-10";
const plan = readingPlans.find(item => item.slug === "follow-jesus")!;

function source(slug: string) {
  const index = plan.days.findIndex(day => day.slug === slug);
  if (index < 0) throw new Error("Missing practice reading");
  return { devotion: plan.days[index], href: planHref(plan, index + 1) };
}

function TopicArt({ slug, quiz }: { slug: string; quiz: boolean }) {
  const art = slug === "meeting-jesus" ? (quiz ? "peter" : "mary-magdalene")
    : slug === "prayer-and-faith" ? (quiz ? "david" : "daniel") : (quiz ? "lydia" : "ruth");
  return (
    <div className="relative aspect-[2/1] overflow-hidden bg-[var(--bg-tertiary)]">
      <StoryArtwork slug={art} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </div>
  );
}

function Catalogue({ quiz, unavailable }: { quiz: boolean; unavailable: boolean }) {
  const topics = quiz ? quizzes : challenges;
  return (
    <section>
      {unavailable && <p role="status" className="mb-5 text-sm text-[var(--accent-hover)]">
        That {quiz ? "quiz" : "challenge step"} is unavailable. Choose a topic below.
      </p>}
      <h1 className={heading}>{quiz ? "Bible quizzes" : "Discipleship challenges"}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--text-secondary)]">
        {quiz ? "Take five questions at your own pace. Open the Bible passage whenever you like, then check your answer and see the explanation."
          : "Choose one small practice for today. Each challenge has five steps with Scripture and prayer. You can spend a day or longer on each one."}
      </p>
      {quiz && <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal-glow)] p-4">
        <p className="max-w-xl leading-6">Explore a passage from 30 chapters or practise recalling verses from your saved and completed readings.</p>
        <Link href={{ pathname: "/learn/quiz" }} className={link} prefetch={false}>Chapter quiz →</Link>
      </div>}
      <div className="mt-7 grid gap-5 @3xl:grid-cols-3">
        {topics.map(topic => (
          <article key={topic.slug} className="ga-surface flex min-w-0 flex-col overflow-hidden rounded-2xl">
            <TopicArt slug={topic.slug} quiz={quiz} />
            <div className="flex flex-1 flex-col p-5 @3xl:px-4 @4xl:p-5">
              <p className={eyebrow}>{"questions" in topic ? `${topic.questions.length} questions` : `${topic.steps.length} practices`}</p>
              <h2 className="ga-display mt-2 text-2xl leading-tight text-[var(--cream)] @5xl:text-3xl">{topic.title}</h2>
              <p className="mt-3 mb-6 text-sm leading-6 text-[var(--text-secondary)]">{topic.description}</p>
              {"questions" in topic ? <QuizLink slug={topic.slug} title={topic.title} /> : <ChallengeLink path={challengePath(topic)} />}
            </div>
          </article>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
          {quiz ? "Your score stays on this page. You can mark the quiz complete in My library."
            : "Mark each step as you go. Your progress stays in My library and is never posted to the community."}
        </p>
        <Link className={link} href="/learn?section=library">Open My library →</Link>
      </div>
    </section>
  );
}

export function QuizLibrary({ selected }: { selected?: Selection }) {
  const quiz = quizzes.find(item => item.slug === selected);
  if (!quiz) return <Catalogue quiz unavailable={selected !== undefined} />;
  const readings = quiz.questions.map(item => {
    const { passage } = source(item.devotion).devotion;
    return { passage, content: <Passage key={item.devotion} reference={passage} primary /> };
  });
  const challenge = challenges.find(item => item.slug === quiz.slug)!;
  return (
    <section>
      <Link href="/learn?section=quizzes" className={link}>← All Bible quizzes</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={heading}>{quiz.title}</h1>
        <PracticePreferences />
      </div>
      <div className={columns}>
        <BibleQuiz key={quiz.slug} quiz={quiz} readings={readings} challengeTitle={challenge.title} />
        <aside className="ga-surface overflow-hidden rounded-2xl">
          <TopicArt slug={quiz.slug} quiz />
          <div className="p-5">
            <h2 className="ga-display text-2xl text-[var(--cream)]">Read it together</h2>
            <p className="mt-2 mb-3 text-sm leading-6 text-[var(--text-secondary)]">Invite a friend to try the same five questions. The link opens a fresh quiz without your answers or score.</p>
            <CopyInvitation path={`/learn?section=quizzes&quiz=${quiz.slug}`} label="Copy quiz link" />
          </div>
        </aside>
      </div>
    </section>
  );
}

export function ChallengeLibrary({ selected, step }: { selected?: Selection; step?: Selection }) {
  const topic = challenges.find(item => item.slug === selected);
  const number = topic && selectedStep(step, topic.steps.length);
  if (!topic || !number) return <Catalogue quiz={false} unavailable={selected !== undefined || step !== undefined} />;
  const path = challengePath(topic);
  const current = topic.steps[number - 1];
  const { devotion, href } = source(current.devotion);
  return (
    <section>
      <Link href="/learn?section=challenges" className={link}>← All challenges</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={heading}>{topic.title}</h1>
        <PracticePreferences />
      </div>
      <div className={columns}>
        <div className="min-w-0 @4xl:col-start-2 @4xl:row-start-1 @4xl:sticky @4xl:top-24">
          <StepIndex path={path} titles={topic.steps.map(item => item.title)} step={number} />
        </div>
        <article key={path.ids[number - 1]} className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
          <p className={eyebrow}>Step {number} of {topic.steps.length}</p>
          <h2 className="ga-display mt-2 mb-5 text-3xl text-[var(--cream)] @lg:text-4xl">{current.title}</h2>
          <FeaturedScripture reference={devotion.passage} excerpt={devotionVerse(devotion)} />
          <h3 className="mt-6 text-lg font-bold">Try this today</h3>
          <p className="ga-reading-copy mt-2 leading-7 text-[var(--text-secondary)] @lg:text-lg @lg:leading-8">{current.practice}</p>
          <div className="my-6 rounded-xl border border-[var(--teal)]/20 bg-[var(--teal)]/[0.065] p-5">
            <h3 className="text-xs font-bold tracking-[0.13em] text-[var(--teal)] uppercase">A prayer</h3>
            <p className="ga-reading-copy mt-2 font-serif text-xl leading-8 text-[var(--cream)]">{devotion.prayer}</p>
          </div>
          <PracticeCompletion id={path.ids[number - 1]} label="step" />
          <NextStep path={path} step={number} />
          <ReadingDiscussion id={`devotion:${devotion.slug}`} />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={href} className={link}>Read the full devotional</Link>
            <Link href={quizHref(topic.slug)} className={link}>Related Bible quiz</Link>
            <CopyInvitation path={`/learn?section=challenges&challenge=${topic.slug}`} label="Copy challenge link" />
          </div>
        </article>
      </div>
    </section>
  );
}
