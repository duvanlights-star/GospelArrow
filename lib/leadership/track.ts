import { courses, type CourseId } from "@/lib/courses/curriculum";
import { leaderPath, lessonPath, mentorPath } from "@/lib/courses/paths";
import { getPassage } from "@/lib/learn/readings";
import { comparisonFor } from "@/lib/study/pairs";

export type ResponseOption = { action: string; feedback: string; words: string };
type Module = {
  slug: string;
  title: string;
  course: CourseId;
  lesson: number;
  question: string;
  reflection: string;
  scenario: string;
  options: ResponseOption[];
  practice: string[];
  debrief: string[];
  prayer: string;
};

export const modules: Module[] = [
  {
    slug: "serve",
    title: "Lead by serving",
    course: "jesus",
    lesson: 2,
    question: "Who carries the work?",
    reflection: "James and John ask for places of honour. When the other ten bristle, Jesus calls all twelve to consider how they use authority. In verse 45 he gives his own life as a ransom for many. A leader who has received that gift can give up a place of honour and notice who has been carrying the cost of a decision.",
    scenario: "The planning team wants to add a second welcome table on Sundays. The people who open the building are already arriving early. You chair the meeting. What would you do first?",
    options: [
      {
        action: "Offer to open the building yourself for a month.",
        feedback: "Taking a turn can help you understand the work. Before you commit, check what the team needs and what you can sustain. Otherwise the extra burden may simply move to you.",
        words: "I can help with one morning. Could we walk through what setting up involves?",
      },
      {
        action: "Pause the decision and ask the opening team for advice.",
        feedback: "This gives the people affected a say in the decision. Put a date on the pause and make it possible for them to recommend a simpler welcome.",
        words: "Could we revisit this next week after we’ve heard what would make mornings easier?",
      },
      {
        action: "Invite the planners to take turns at the new table.",
        feedback: "Sharing visible work can be a good start. Notice the tasks before and after the welcome too. Make it easy for a volunteer to decline without explaining why.",
        words: "Who would like to try setting up and packing away once, if we go ahead?",
      },
    ],
    practice: [
      "Pick one routine task. Trace the work from the first preparation to the last person leaving.",
      "With permission, ask someone who does it what they would keep, change or stop. Listen before offering a solution.",
      "Agree one small change together. Take a fair share and check back after the next gathering.",
    ],
    debrief: [
      "What did you learn about the task that was invisible from the chair?",
      "How did verses 42–45 shape who could influence the decision? What will you do at the next meeting?",
    ],
    prayer: "Jesus, you gave your life for us. Help me notice the work I overlook and use my influence to serve. Amen.",
  },
  {
    slug: "listen",
    title: "Listen with care",
    course: "church",
    lesson: 3,
    question: "Whose voice shapes the conversation?",
    reflection: "In Paul’s picture the foot doubts its place, then the eye dismisses the hand. Both misunderstand a body whose members God has arranged. Verse 22 calls the parts that seem weaker necessary. Pay attention to whose ideas shape a decision, without assuming that silence means agreement or a lack of gifts.",
    scenario: "At a Bible study, two confident speakers answer every question. You have ten minutes left and want to hear what the group has noticed. How might you reopen the discussion?",
    options: [
      {
        action: "Go round the circle and offer everyone a turn.",
        feedback: "Predictable turns can help people prepare. A round can also feel like a test. Demonstrate how to pass and leave a way to contribute later.",
        words: "You can offer one observation, say ‘pass’ or simply listen. We can come back to this.",
      },
      {
        action: "Invite people to discuss a verse in pairs.",
        feedback: "A smaller conversation may be easier for some. Offer quiet individual reading too, and let each person decide whether their own words reach the wider group.",
        words: "Would you like to read verse 22 alone or with someone? Share only your own thoughts afterwards.",
      },
      {
        action: "Leave a quiet minute before inviting another response.",
        feedback: "Time to think can change who gets to speak. Read the question aloud and display it as well. If the same voices return first, invite them to listen for a while.",
        words: "Let’s take a minute. If you’ve already spoken, could you make space for a new thought first?",
      },
    ],
    practice: [
      "Prepare one short question about the passage. Make it available to hear and to read.",
      "Allow quiet thinking time. Invite a spoken response, a written thought to keep privately, or a pass.",
      "If someone shares, reflect their point back and check your understanding. Let that point guide a follow-up question.",
    ],
    debrief: [
      "What shifted when you changed the pace or the way people could take part?",
      "Where did you see the need for different members in verses 17–22? What barrier could you remove next time?",
    ],
    prayer: "God, you have placed many members in one body. Give me patience to listen and humility to learn. Amen.",
  },
  {
    slug: "prepare",
    title: "Prepare a study",
    course: "promise",
    lesson: 2,
    question: "What does this passage promise?",
    reflection: "Abram brings a specific question about his heir. God takes him outside to see the stars and speaks about his descendants. Verse 6 describes Abram trusting God. A careful study asks who received this promise before asking how we might trust God with a question of our own.",
    scenario: "A co-leader suggests opening with ‘If we believe enough, God will give us the family we hope for.’ You are preparing Genesis 15 together. How would you revise the study?",
    options: [
      {
        action: "Start with what Abram says in verses 2 and 3.",
        feedback: "This lets the group hear Abram’s concern in his own words. Follow it through to God’s answer. The promise about an heir is addressed to Abram, so avoid predicting anyone else’s future.",
        words: "What is Abram asking, and which words in verses 4 and 5 answer him?",
      },
      {
        action: "Begin with the stars and ask what they symbolise.",
        feedback: "The picture is memorable. Verse 5 tells us what it means here. Let the group trace the connection with an heir before offering other interpretations.",
        words: "How does God explain the stars to Abram? What earlier question does that answer?",
      },
      {
        action: "Focus the study on the faith described in verse 6.",
        feedback: "Trust is central to this scene. Read the exchange leading up to it so the group sees that honest questions can accompany trust. Leave personal experiences of family or loss private.",
        words: "How does reading Abram’s questions change the way you hear verse 6?",
      },
    ],
    practice: [
      "Read the passage twice. Mark who speaks and identify the promise and its recipient.",
      "Draft three questions. What happens? How does God’s reply address Abram’s concern? What might honest trust look like today?",
      "Rehearse with a willing partner. Ask them to flag any question that assumes a particular family experience or asks for private details.",
    ],
    debrief: [
      "Which question sent people back to the text? Where did you supply an answer too soon?",
      "How would you respond if someone heard verse 6 as a measure of their own worth?",
    ],
    prayer: "God of Abram, help me hear your words carefully and speak about them with tenderness. Amen.",
  },
  {
    slug: "equip",
    title: "Equip a leader",
    course: "church",
    lesson: 4,
    question: "How can someone try leading with support?",
    reflection: "Peter places hospitality, speaking and serving together. In verses 10 and 11 a gift is entrusted to a person for the good of others. God supplies strength and receives the glory through Jesus Christ. Help another person discover how to serve by offering a real choice, a small responsibility and support.",
    scenario: "Someone who has been helping with a small group asks how to learn to lead. Next week you will read 1 Peter together. What first step would you offer?",
    options: [
      {
        action: "Invite them to watch you lead with one question in mind.",
        feedback: "Observation becomes useful when it has a focus. Ask what they want to learn and agree when you will compare notes. Leave the next step open.",
        words: "Would it help to notice how I respond to a pause? We could talk about it afterwards.",
      },
      {
        action: "Prepare a five-minute opening for them to lead.",
        feedback: "A short task can be a manageable first attempt. Let them shape the opening, practise together and agree how you can help if they want to stop.",
        words: "Would you like to choose an opening question? We can rehearse and I can take over if you signal.",
      },
      {
        action: "Ask them to lead a discussion alongside you.",
        feedback: "Working together can build confidence. Clarify who will do what and keep responsibility for the group with the established leader. A smaller part is always an option.",
        words: "Which part interests you? I’ll look after the timing and handle any difficult moments.",
      },
    ],
    practice: [
      "Within your church’s usual supervision arrangements, ask a willing adult what they would like to practise. Make declining easy.",
      "Agree a small task, rehearse it and arrange a way to hand back. Stay present and ready to help.",
      "Ask for their impressions first. With permission, name one concrete strength you noticed and let them choose a next step.",
    ],
    debrief: [
      "Which decision did you leave in the learner’s hands? What support did you keep in place?",
      "How did you recognise God’s provision in verses 10 and 11? What would you change before offering another opportunity?",
    ],
    prayer: "Lord, thank you for the gifts you entrust to others. Help me make room for them to serve in your strength. Amen.",
  },
];

export const coachingNote = "Talk with a trusted coach about your own decisions. Leave out names and private stories. You can also rehearse the case together.";

export function leadershipModule(value: unknown) {
  const index = modules.findIndex(item => item.slug === value);
  const position = index < 0 ? 0 : index;
  const selected = modules[position];
  const { course, lesson } = selected;
  const { passage } = courses[course].lessons[lesson - 1];
  const verses = getPassage(passage);
  if (!verses?.length) throw new Error("Missing leadership passage for " + selected.slug);
  return {
    selected, position, passage, verses, invalid: index < 0 && value !== undefined,
    study: lessonPath(course, lesson),
    compare: comparisonFor(passage),
    leaders: leaderPath(course, lesson),
    mentor: mentorPath(course, lesson),
  } as const;
}

export function developmentPlan(resource: ReturnType<typeof leadershipModule>, site: string) {
  const { selected, position, passage, verses, study, compare, leaders, mentor } = resource;
  const origin = new URL(site).origin;
  const numbered = (items: string[]) => items.map((item, i) => (i + 1) + ". " + item);
  return [
    "GospelArrow · Church leadership development",
    "Module " + (position + 1) + " of " + modules.length + " · " + selected.title,
    selected.question, "",
    passage + " · World English Bible",
    ...verses.map(verse => verse.number + " " + verse.text), "",
    selected.reflection, "",
    "PRACTISE THE CASE",
    selected.scenario,
    ...numbered(selected.options.map(option => option.action)), "",
    "Choose a response and rehearse it aloud. Then compare the coaching notes.",
    ...selected.options.flatMap((option, i) => [
      "", (i + 1) + ". " + option.feedback, "Try saying “" + option.words + "”",
    ]), "",
    "FIELD PRACTICE",
    ...numbered(selected.practice),
    "When I will try this _____________________________________", "",
    "COACH DEBRIEF", coachingNote,
    ...numbered(selected.debrief),
    "One change I will try ____________________________________", "",
    "PRAYER", selected.prayer, "",
    "Return to this module · " + origin + "/churches/leadership?module=" + selected.slug,
    "Bible lesson · " + origin + study,
    "Compare passages · " + origin + compare,
    "Leader guide · " + origin + leaders,
    "Mentoring questions · " + origin + mentor,
  ].join("\r\n");
}
