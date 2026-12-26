// Pair each question with its weekly guide. Keep every prompt optional, and
// separate a reflection on Scripture from any claim about spiritual maturity.
const questions: Record<string, [string, string, string]> = {
  "come-and-see": [
    "What do the two disciples ask Jesus, and how much time do they end up spending with Him?",
    "When did you have room to be curious about Jesus this week? What would you like to ask Him?",
    "Who might appreciate some unhurried time with you? Think of an invitation they could easily decline.",
  ],
  "still-waters": [
    "Which words describe the shepherd’s presence when the path gets dark?",
    "Where did you find a little rest this week? If rest was hard to find, what would you like to tell God?",
    "Which line could you carry into a difficult part of the coming week?",
  ],
  "room-to-listen": [
    "How does Jesus make space for Bartimaeus to speak for himself?",
    "Think of a time you felt heard or overlooked. What would you like to bring to Jesus?",
    "What question could help you listen before offering someone advice?",
  ],
  "grace-at-work": [
    "Where does Paul place good works in relation to God’s gift of grace?",
    "When did you feel you had to earn your place this week? Which phrase in the passage speaks to that feeling?",
    "What small act could you do out of gratitude, even if nobody notices?",
  ],
  "a-shared-table": [
    "Who sits with Jesus, and what surprises the people watching?",
    "When have you felt welcome at a table? Give thanks or name a longing in prayer.",
    "How might you make an ordinary meal more welcoming without putting anyone on the spot?",
  ],
  "quiet-prayer": [
    "What does Jesus say the Father already knows before anyone prays?",
    "When was it easy or hard to talk to God this week? Is there one word you would like to pray now?",
    "Where could you find a short, quiet moment to pray in the week ahead?",
  ],
  "gentle-words": [
    "Which two kinds of reply does the proverb set beside each other?",
    "What did your words make possible in a conversation this week? Is there a moment you would handle differently?",
    "What could help you pause and choose a truthful, gentle reply next time?",
  ],
  "one-body": [
    "What does the eye say to the hand, and how does Paul answer that idea?",
    "Whose contribution helped you this week, even if it was easy to miss?",
    "How could you make room for a different gift without expecting anyone to take on more?",
  ],
  "giving-comfort": [
    "Trace the direction of comfort through Paul’s opening words. Who receives it first?",
    "What has felt comforting, or what comfort are you still waiting for?",
    "How might you offer someone company while leaving them free to choose silence?",
  ],
  "bread-to-share": [
    "Which actions does Isaiah connect with sharing bread?",
    "What did you notice about a need in your neighbourhood? You can name your own need in prayer too.",
    "Would asking for help, sharing something or learning about a local project be possible this week?",
  ],
  "called-by-name": [
    "What changes when Jesus speaks Mary’s name?",
    "What question or source of joy would you like to bring to the risen Jesus today?",
    "How could you help someone feel remembered and leave them free to respond?",
  ],
  "all-things-new": [
    "What detail brings the vision of a new creation close to one person’s experience of loss?",
    "What hope can you give thanks for? What sorrow still needs room in your prayer?",
    "What ordinary act of care could express this hope in a place you know?",
  ],
};

export const stages = ["Look again", "Look back", "Look ahead"] as const;

export function promptsFor(slug: string) {
  if (!Object.hasOwn(questions, slug)) throw new Error("Missing guide questions");
  return questions[slug];
}

export type ReflectionGuide = {
  title: string; slug: string; passage: string; prayer: string; prompts: readonly string[];
  review?: { label: string; period: "week" | "month"; start?: string; activity: string; followUp: string };
  planReading?: { day: number; reference: string; text: string; note?: string; marked?: boolean };
  alternative?: string;
  alternativeVerse?: { verse: string; text: string };
  weekLabel?: string;
  returnUrl?: string;
};

export function promptLabels(guide: ReflectionGuide) {
  if (guide.planReading) return ["Scripture", "Prayer", "Faith challenge", "My next step"];
  return guide.review ? ["Scripture", "Prayer", "Service", "My next step"] : stages;
}

export const monthlyPause = [
  { field: "prayer", label: "A prayer to carry", question: "Which prayer would you like to bring to God again, even if you are still waiting for an answer?" },
  { field: "gratitude", label: "A moment of gratitude", question: "Was there a kindness or a moment of rest this month that you would like to give thanks for?" },
] as const;

export const stepChoices = [
  { id: "tried", label: "I tried it", prompt: "What did you notice, and is there anything you would like to repeat?" },
  { id: "adapt", label: "I’d like to adapt it", prompt: "What would make a smaller version of the step possible?" },
  { id: "waiting", label: "I haven’t started", prompt: "Would a different time, some help or a little more rest make a difference?" },
  { id: "release", label: "I’m letting it go", prompt: "What would you like to release in prayer? You can leave the next step blank." },
] as const;

export type ReviewExtras = {
  prayer?: string;
  gratitude?: string;
  choice?: string;
  outcome?: string;
};

// Called only by the download button. Do not send personal text to a URL,
// analytics, the account library or browser storage.
export function reflectionText(guide: ReflectionGuide, notes: string[], previousStep = "", extra: ReviewExtras = {}) {
  const choice = stepChoices.find(item => item.id === extra.choice);
  const answer = (value?: string) => value?.trim() || "________________________________________";
  return [
    guide.review ? "GospelArrow · Spiritual growth review · " + guide.review.label
      : "GospelArrow · Weekly reflections" + (guide.weekLabel ? " · " + guide.weekLabel : ""),
    guide.planReading ? "Day " + guide.planReading.day + " · " + guide.title : guide.title, guide.passage, "",
    ...(guide.planReading ? [
      ...(guide.planReading.note ? ["GospelArrow reading note", guide.planReading.note, ""] : []),
      guide.planReading.reference + " · World English Bible", guide.planReading.text, "",
    ] : []),
    ...(guide.alternative ? ["Another way to reflect",
      ...(guide.alternativeVerse ? [guide.alternativeVerse.verse + " · World English Bible", guide.alternativeVerse.text, ""] : []),
      guide.alternative, ""] : []),
    ...(guide.review && previousStep.trim() ? ["A step from an earlier review", previousStep.trim(), ""] : []),
    ...(guide.review && choice ? ["How did it go?", choice.label, choice.prompt, ""] : []),
    ...(guide.review && extra.outcome?.trim() ? ["What I noticed", extra.outcome.trim(), ""] : []),
    ...guide.prompts.flatMap((question, i) => [
      promptLabels(guide)[i], question, answer(notes[i]), "",
    ]),
    ...(guide.review?.period === "month" ? monthlyPause.flatMap(item => [
      item.label, item.question, answer(extra[item.field]), "",
    ]) : []),
    guide.planReading ? "An optional prayer" : guide.review ? "A prayer" : "A prayer for the week", guide.prayer,
    ...(guide.review ? ["", guide.planReading ? "Optional faith challenge" : "An optional activity", guide.review.activity, "", "When you come back", guide.review.followUp] : []),
    ...(guide.returnUrl ? ["", guide.planReading ? "Return to this plan review and choose the day above" : "Open these questions with blank answers", guide.returnUrl] : []),
  ].join("\r\n");
}
