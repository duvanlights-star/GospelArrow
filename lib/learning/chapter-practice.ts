import type { ReadingState } from "@/lib/learn/library";
import type { Chapter } from "./chapter-library";

export type Exercise = { id: string; kind: "understand" | "locate" | "recall" };
export type Attempt = { tasks: Exercise[]; answers: boolean[] };

// The word is removed only from the displayed exercise. Feedback, citations
// and the complete chapter excerpt always use the source verse verbatim.
const words: Record<string, string> = {
  "John 1": "staying", "Mark 2": "physician", "Mark 10": "see", "John 11": "wept",
  "Luke 23": "Paradise", "John 20": "disciples", "John 21": "lambs", "Psalm 23": "valley",
  "Psalm 13": "kindness", "Matthew 6": "door", "Psalm 119": "heart", "Luke 10": "feet",
  "Mark 1": "prayed", "John 15": "branches", "Ephesians 2": "workmanship", "Galatians 5": "walk",
  "James 1": "doers", "Proverbs 15": "gentle", "Luke 19": "restore", "Romans 12": "peace",
  "Micah 6": "mercy", "Isaiah 58": "bread", "Luke 14": "feast", "James 2": "faith",
  "1 Corinthians 12": "members", "1 Peter 4": "gift", "Acts 9": "Dorcas",
  "2 Corinthians 1": "comfort", "Matthew 28": "doubted", "Revelation 21": "tear",
};

export function recallPrompt(chapter: string, text: string) {
  const word = words[chapter];
  if (!word) throw new Error("Missing practice word for " + chapter);
  const fragments = text.split(new RegExp("\\b" + word + "\\b"));
  if (fragments.length !== 2) throw new Error("Check the focus verse in " + chapter);
  return { word, gap: fragments.join("_____") };
}

export function acceptsWord(expected: string, answer: string) {
  return Boolean(answer.trim()) && expected.toLowerCase() === answer.trim()
    .replace(/^[“‘"'(]+|[.,!?:;”’"')]+$/g, "").toLowerCase();
}

export function revisionPool(chapters: Pick<Chapter, "id">[], state: Pick<ReadingState, "saved" | "completed">) {
  const available = new Set(chapters.map(item => item.id));
  return [...new Set([...state.saved, ...state.completed])].filter(id => available.has(id));
}

export function startRound(ids: string[], revision = false): Attempt {
  const distinct = [...new Set(ids)].slice(0, revision ? 3 : 1);
  const tasks: Exercise[] = revision
    ? [...distinct.map(id => ({ id, kind: "understand" as const })),
       ...distinct.map(id => ({ id, kind: "recall" as const }))]
    : distinct.flatMap(id => (["understand", "locate", "recall"] as const).map(kind => ({ id, kind })));
  return { tasks, answers: [] };
}

export function revisit(attempt: Attempt): Attempt {
  return { tasks: attempt.tasks.filter((_, n) => attempt.answers[n] === false), answers: [] };
}

export function nextRevision(ids: string[], offset: number) {
  if (!ids.length) return [];
  return Array.from({ length: Math.min(ids.length, 3) }, (_, n) => ids[(offset + n) % ids.length]);
}
