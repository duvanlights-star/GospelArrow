import { AppShell } from "@/components/layout/AppShell";
import { ChapterQuiz } from "@/components/learning/ChapterQuiz";
import { GuideLanguageProvider } from "@/components/study/StudyLanguage";
import { chapters } from "@/lib/learning/chapter-library";
import { discipleshipPlans } from "@/lib/learning/paths";
import { parsePlanLink, type PlanQuery } from "@/lib/learning/plan";
import { linkedLanguage } from "@/lib/study/navigation";

const title = "Chapter quiz";
const description = "Read a passage, check your understanding and practise Scripture recall across 30 Bible chapters.";
export const metadata = { title, description, alternates: { canonical: "/learn/quiz" } };

type Query = PlanQuery & { chapter?: string | string[]; lang?: string | string[] };
export default async function QuizPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const language = linkedLanguage(query.lang);
  const plan = parsePlanLink(query);
  const linked = plan && plan.day && query.chapter === undefined ? { ...plan, day: plan.day } : null;
  const reading = linked && discipleshipPlans.find(item => item.id === linked.focus)?.sessions[linked.day - 1];
  const selection = reading ? chapters.find(item => item.id === reading.id)
    : plan === null ? chapters.find(item => item.key === query.chapter) : undefined;
  const path = linked ? `/learn/quiz?plan=${linked.focus}&days=${linked.days}&day=${linked.day}`
    : selection ? "/learn/quiz?chapter=" + selection.key : "/learn/quiz";
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description }}>
    <GuideLanguageProvider linked={language} key={path + "-" + language}>
      <ChapterQuiz chapters={chapters} linked={linked} initial={selection?.id} path={path} />
    </GuideLanguageProvider>
  </AppShell>;
}
