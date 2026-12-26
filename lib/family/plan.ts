import { courses, type CourseId } from "@/lib/courses/curriculum";
import { lessonPath } from "@/lib/courses/paths";
import { getPassage } from "@/lib/learn/readings";

export const groups = ["mixed", "younger", "older"] as const;
export type Group = typeof groups[number];
export const groupNames = { mixed: "Mixed ages", younger: "Younger children", older: "Older children" };
export type FamilyQuery = { week?: string | string[]; group?: string | string[] };

export const rhythm = "Choose a familiar moment, perhaps after a meal or before bed. A trusted adult leads, whether there are two of you or a full room. Anyone can speak, sign, draw, listen or pass.";
export const privacy = "Keep names, photos and personal stories offline. No account is needed.";

type Session = {
  title: string;
  course: CourseId;
  lesson: number;
  context: string;
  adult: string;
  questions: Record<Group, [string, string]>;
  activity: string;
  prayer: string;
  later: string;
};

export const sessions: Session[] = [
  {
    title: "Under the stars", course: "promise", lesson: 2,
    context: "Abram is wondering who will inherit what he owns. Yahweh is the name for God in this story. Listen for the moment God takes Abram outside.",
    adult: "God’s promise of children here is for Abram. Families take many forms. Nobody needs to explain who lives with them.",
    questions: {
      younger: ["What does God ask Abram to count?", "What might you see if you looked up with Abram?"],
      older: ["What concern does Abram bring to God after hearing that God is his shield?", "How do Abram’s questions fit with his trust in God in verse 6?"],
      mixed: ["What does Abram ask God, and what does God show him?", "How might the stars help Abram remember God’s promise?"],
    },
    activity: "Make a night sky with dots on paper or trace stars in the air. Let one person start counting while someone else adds more stars. Together, retell what God promised Abram.",
    prayer: "God of Abram, thank you for listening to hard questions. Help us trust you while we wait. Amen.",
    later: "When daylight fades, see who remembers the picture God gave Abram.",
  },
  {
    title: "Room at the table", course: "jesus", lesson: 1,
    context: "Jesus calls Levi, a tax collector, to follow him. Some people question the company Jesus keeps at dinner. A physician is a doctor.",
    adult: "Keep the conversation about the people in the story. Avoid asking children to label someone they know as a sinner.",
    questions: {
      younger: ["Where is Levi sitting when Jesus calls him?", "What could you do to make room for one more person at a pretend meal?"],
      older: ["What bothers the scribes and Pharisees about this meal?", "How does the picture of a doctor help explain why Jesus calls people to turn back to God?"],
      mixed: ["Who joins Jesus at the table?", "Why might a doctor choose to spend time with sick people, and what does that tell us about Jesus?"],
    },
    activity: "Imagine a picnic on the floor or a table. Think of a guest who likes quiet and another who loves to talk. Take turns suggesting a place for each one. Practise a welcome that leaves room to say no.",
    prayer: "Jesus, thank you for calling Levi to follow you. Help us notice who might need a place at the table. Amen.",
    later: "At a meal this week, offer someone at home a choice about where to sit or how to help.",
  },
  {
    title: "Many parts, one body", course: "church", lesson: 3,
    context: "Paul writes to a church in Corinth. He imagines parts of a body talking to one another to help the church understand what it means to belong.",
    adult: "Bodies work in different ways. Everyone belongs, including anyone who would rather observe today.",
    questions: {
      younger: ["Which body parts talk in Paul’s picture?", "If a foot could thank a hand, what might it say?"],
      older: ["How does the foot’s worry in verse 15 differ from the eye’s attitude in verse 21?", "What might change in a church that took verse 22 seriously?"],
      mixed: ["What would be missing if a whole body were just one big eye?", "Why might Paul call a part that seems weaker necessary?"],
    },
    activity: "Invent a tiny orchestra. Someone could hum, tap a rhythm or signal when to start and stop. Try the parts separately and together. Notice what each part adds, including the spaces between sounds.",
    prayer: "God, you made many different parts of one body. Help us see how much each person matters. Amen.",
    later: "Notice one quiet contribution to a shared task and find a way to say thank you.",
  },
  {
    title: "Gifts to share", course: "church", lesson: 4,
    context: "Peter asks Christians to use the gifts God gives them to serve each other. Being hospitable means helping someone feel welcome.",
    adult: "Love in verse 8 never means hiding harm. If something feels unsafe, children can tell a trusted adult and keep asking for help.",
    questions: {
      younger: ["What does Peter ask people to do with a gift?", "What could you say to help someone feel welcome?"],
      older: ["How does Peter connect a person’s gifts with God’s grace?", "What difference might it make to serve with the strength God supplies?"],
      mixed: ["What examples of serving can you find in verses 9 to 11?", "How could two people use different gifts to help with the same task?"],
    },
    activity: "Imagine someone at home has had a tiring day. Draw or describe two ways to help, perhaps finding a favourite story or making a quiet space. Pick one to try together and ask first.",
    prayer: "God, thank you for the gifts you give us. Give us strength to use them with love, so that our lives point to Jesus. Amen.",
    later: "Return to a favourite reading from these four weeks. What do you notice this time?",
  },
];

export function familySession(query: FamilyQuery = {}) {
  const index = sessions.findIndex((_, i) => query.week === String(i + 1));
  const week = index < 0 ? 1 : index + 1;
  const group = groups.find(value => value === query.group) ?? "mixed";
  const invalid = (query.week !== undefined && index < 0) || (query.group !== undefined && query.group !== group);
  const session = sessions[week - 1];
  const lesson = courses[session.course].lessons[session.lesson - 1];
  const verses = getPassage(lesson.passage);
  if (!verses?.length) throw new Error("Missing family reading");
  return {
    week, group, invalid, session, verses, passage: lesson.passage,
    questions: session.questions[group], coursePath: lessonPath(session.course, session.lesson),
  };
}

export function familyPlan() {
  return [
    "GospelArrow · Family Bible time", "Four weeks at home · About 10 minutes each", rhythm, privacy,
    "Choose one set of questions each week. Take a shorter turn whenever that suits your household.",
    ...sessions.flatMap((session, index) => {
      const { passage, verses } = familySession({ week: String(index + 1) });
      return [
        "WEEK " + (index + 1) + " · " + session.title, "For the adult · " + session.adult,
        "Read together · 3 minutes", session.context, passage + " · World English Bible",
        verses.map(verse => verse.number + " " + verse.text).join("\r\n"),
        "Talk together · 2 minutes",
        ...groups.map(group => [groupNames[group], ...session.questions[group]].join("\r\n")),
        "Try it together · 4 minutes", session.activity, "Pray if you wish · 1 minute", session.prayer,
        "Later this week", session.later,
      ];
    }),
  ].join("\r\n\r\n") + "\r\n";
}
