import { devotions } from "@/lib/learn/devotions";
import { careNotes } from "@/lib/explore/care";
import { discussionQuestions, readingFocuses, type ReadingFocus } from "@/lib/learn/guidance";
import { devotionVerse, getPassage } from "@/lib/learn/readings";

// Pair each reading with a distinct scene or voice for a longer session.
// Resolve the existing library IDs and the WEB text here on the server.
const sequences: Record<ReadingFocus, [slug: string, companion: string, compare: string][]> = {
  explore: [
    ["an-afternoon-with-jesus", "Mark 1:16–20", "How do Andrew and his brother come to Jesus in John? What do the fishermen leave in Mark?"],
    ["a-seat-at-the-table", "Luke 14:12–14", "Whose presence at the table draws criticism in Mark? In Luke, whom does Jesus ask His host to invite?"],
    ["the-voice-by-the-road", "Mark 10:35–45", "Jesus asks a similar question twice. How does the brothers’ request differ from the request of Bartimaeus?"],
    ["a-prayer-from-the-cross", "Ephesians 2:4–10", "What can the man beside Jesus offer Him? Trace the order of gift and action in Ephesians. What difference does that order make?"],
    ["when-mary-hears-her-name", "Luke 24:1–12", "What does Mary report in John? What reactions to the women’s news does Luke record in verses 11–12?"],
    ["after-breakfast", "Luke 22:54–62", "What does Peter deny in Luke? What does Jesus entrust to him after each reply in John?"],
  ],
  prayer: [
    ["before-the-day-fills-up", "Matthew 26:36–44", "Where does Jesus go to pray in Mark? What does He ask His friends to do in Matthew?"],
    ["a-closed-door", "Luke 11:1–4", "Why close the door in Matthew? Which words in Luke’s prayer include other people?"],
    ["a-long-wait", "Romans 8:26–27", "What does the singer ask God to do? In Romans, who needs help and who intercedes with groans beyond words?"],
    ["words-to-carry", "Deuteronomy 6:4–9", "Where does each passage place God’s words? When might a family talk about them in Deuteronomy?"],
    ["the-busy-house", "Luke 10:25–37", "What does the Samaritan notice on the road? What does Jesus notice about Martha at home?"],
    ["close-to-the-vine", "Galatians 5:16–25", "What does Jesus say a branch needs? Which qualities does Paul name as fruit of the Spirit?"],
  ],
  hope: [
    ["through-the-valley", "Ruth 1:1–18", "Who is with the singer in the valley? Who chooses to travel with Naomi despite her sorrow?"],
    ["tears-for-a-friend", "Romans 12:14–18", "What does Jesus do when He sees people weeping? Which instruction in Romans echoes this scene?"],
    ["a-gift-before-the-work", "Titus 3:4–7", "What prompts God to save in each letter? What future does Titus name for those who receive this gift?"],
    ["comfort-to-pass-on", "Romans 5:1–5", "How does comfort reach others in Corinthians? What sustains hope in Romans?"],
    ["on-the-mountain", "Exodus 3:1–12", "What question does Moses ask? What do some disciples experience, and what assurance accompanies each commission?"],
    ["a-future-with-god", "2 Corinthians 4:16–18", "What is still unseen in Paul’s letter? What does the voice from heaven say will end in Revelation 21:3–4? What does the one on the throne add in verse 5?"],
  ],
  service: [
    ["justice-in-small-decisions", "Leviticus 19:15–18", "What might acting justly in Micah look like when judging a dispute in Leviticus?"],
    ["bread-to-share", "James 2:14–18", "What does Isaiah ask people to share? What does James say is missing when someone offers only good wishes?"],
    ["the-guest-list", "James 2:1–5", "Whom does Jesus ask the host to invite? How does James show favouritism through seating?"],
    ["a-body-with-many-parts", "Romans 12:1–15", "How might one of the practices in Romans answer a voice in Corinthians that says it has no place or no need of others?"],
    ["what-you-can-offer", "1 John 3:16–18", "In each letter, what makes love visible? What do you notice about the giver and about the person receiving care?"],
    ["the-clothes-tabitha-made", "Acts 16:11–15", "What do the widows show Peter? What does Lydia offer the travellers?"],
  ],
};

function session([slug, companion, compare]: (typeof sequences)[ReadingFocus][number]) {
  const day = devotions.findIndex(entry => entry.slug === slug) + 1;
  const reading = devotions[day - 1];
  const lines = reading && getPassage(reading.passage);
  const excerpt = reading && devotionVerse(reading);
  const question = discussionQuestions["devotion:" + slug];
  if (!lines || !excerpt || !question || !getPassage(companion)) throw new Error("Missing path reading " + slug);
  const { passage, title, action, verse } = reading;
  return {
    id: "devotion:" + slug, day, title, passage, lines, action, text: excerpt.text, reference: excerpt.verse, question, companion, compare,
    verse: passage.split(":")[0] + ":" + verse,
    note: careNotes[passage],
  };
}

export const paths = readingFocuses.map(({ id, label }) => ({
  id, label, sessions: sequences[id].map(session),
}));

export type Path = (typeof paths)[number];

// Keep the six-reading paths and their completion rules intact. Each seventh
// reading brings the focus back to an everyday decision and a time of review.
const closing = {
  explore: {
    reading: session(["putting-things-right", "Mark 2:13–17", "Who invites whom in each encounter? What does Zacchaeus say about repaying someone he has wronged?"]),
    review: "Whose encounter with Jesus has stayed with you? What would you like to ask Him now?",
  },
  prayer: {
    reading: session(["after-the-mirror", "Luke 10:38–42", "What does Mary do when Jesus visits? What does James ask of people who hear the word?"]),
    review: "When did you find space to listen this week? What is one small way you could respond to what you heard?",
  },
  hope: {
    reading: session(["your-part-in-peace", "Psalm 23:1–6", "What limit does Paul recognise in verse 18? What comfort does the shepherd offer in the valley?"]),
    review: "Which words offered comfort, or left you with a question? Who could sit with you without trying to fix things?",
  },
  service: {
    reading: session(["the-best-seat", "Leviticus 19:15–18", "Whose status could sway a judgement in Leviticus? How do the seats offered in James reveal a judgement about the visitors?"]),
    review: "Think of one act of service you tried. What did you learn by listening, and whose wishes will guide the next step?",
  },
};

export const sevenDayPlans = paths.map(path => ({
  id: path.id, label: path.label, review: closing[path.id].review,
  sessions: [...path.sessions, closing[path.id].reading].map(item => {
    const { prayer, reflection } = devotions[item.day - 1];
    return { ...item, prayer, reflection };
  }),
}));

export type SevenDayPlan = (typeof sevenDayPlans)[number];

// Keep the first week identical to the existing plan. Explore the other
// themes in a different order for each starting focus. Completion always
// belongs to a devotional, including when a reader extends a plan.
const progression: Record<ReadingFocus, ReadingFocus[]> = {
  explore: ["explore", "prayer", "hope", "service"],
  prayer: ["prayer", "hope", "service", "explore"],
  hope: ["hope", "prayer", "explore", "service"],
  service: ["service", "explore", "prayer", "hope"],
};

const blocks = sevenDayPlans.map(plan => ({
  ...plan,
  sessions: plan.sessions.map(item => ({ ...item, focus: plan.id, theme: plan.label })),
}));
const closingDays = [
  session(["when-someone-else-succeeds", "John 15:1–8", "What does Jesus say a branch needs to bear fruit? How might that shape our response to someone else’s success?"]),
  session(["before-you-press-send", "James 1:19–25", "What can a gentle reply change? In James, what does the person who looks in the mirror forget?"]),
].map(item => {
  const { prayer, reflection } = devotions[item.day - 1];
  return { ...item, prayer, reflection };
});

export const discipleshipPlans = blocks.map(plan => ({
  ...plan,
  sessions: [
    ...progression[plan.id].flatMap(focus => blocks.find(block => block.id === focus)!.sessions),
    ...closingDays.map(item => ({ ...item, theme: "Carry it forward", focus: plan.id })),
  ],
}));

export type DiscipleshipPlan = (typeof discipleshipPlans)[number];
