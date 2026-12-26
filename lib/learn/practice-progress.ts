export type PracticePath = { slug: string; title: string; ids: string[] };

export function quizId(slug: string) {
  return `quiz:${slug}`;
}

export function challengePath(topic: { slug: string; title: string; steps: unknown[] }): PracticePath {
  return {
    slug: topic.slug, title: topic.title,
    ids: topic.steps.map((_, index) => `step:${topic.slug}:${index + 1}`),
  };
}

export function pathProgress(path: PracticePath, completed: string[]) {
  const count = path.ids.filter(id => completed.includes(id)).length;
  const next = path.ids.findIndex(id => !completed.includes(id)) + 1;
  return { count, next, finished: count === path.ids.length };
}

export function quizHref(slug: string) {
  return { pathname: "/learn", query: { section: "quizzes", quiz: slug } } as const;
}

export function challengeHref(slug: string, step = 1) {
  return { pathname: "/learn", query: { section: "challenges", challenge: slug, step } } as const;
}

type Param = string | string[] | undefined;
export function selectedStep(input: Param, count: number) {
  if (input === undefined) return 1;
  if (typeof input !== "string" || !/^[1-9][0-9]?$/.test(input)) return null;
  const step = Number(input);
  return step <= count ? step : null;
}

type Attempt = { index: number; choice: number | null; answers: number[] };
type QuizAction = { type: "choose"; choice: number } | { type: "check" | "next" | "restart" };
export const startAttempt: Attempt = { index: 0, choice: null, answers: [] };

// Only an explicit check locks a choice. Repeated clicks cannot advance past a
// question. The attempt lives in the mounted quiz and is discarded on exit.
export function advanceQuiz(current: Attempt, event: QuizAction, total: number): Attempt {
  if (event.type === "restart") return startAttempt;
  const { index, choice, answers } = current;
  if (index >= total) return current;
  if (event.type === "next") {
    return answers.length === index + 1 ? { index: index + 1, choice: null, answers } : current;
  }
  if (answers.length !== index) return current;
  if (event.type === "choose" && [0, 1, 2].includes(event.choice)) return { ...current, choice: event.choice };
  if (event.type !== "check" || choice === null) return current;
  return { ...current, answers: [...answers, choice] };
}

export function quizScore(answers: number[], questions: { answer: number }[]) {
  return questions.filter((question, i) => answers[i] === question.answer).length;
}
