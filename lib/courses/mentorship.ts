import { courses, type CourseId } from "./curriculum";
import { lessonPath, mentorPath } from "./paths";
import { absoluteUrl } from "@/lib/seo";

export const agreements = [
  "Decide together what you hope to learn and how often to meet. Try one conversation before agreeing to more.",
  "Choose a shared public setting and a clear end time. Agree how and when to contact each other. Either person can pause or stop.",
  "Keep stories private. Don’t record a meeting or promise secrecy about harm. Follow your church’s safeguarding process if a concern arises.",
  "Ask before offering advice or praying. A mentor listens and helps you think. Decisions about your life, money and relationships remain yours.",
];

const meetings = [
  { title: "Name a hope", open: "What do you hope to learn by reading together? What would help you feel free to ask questions?", close: "Each name one thing that would make another conversation useful. Ask whether you both want to meet again." },
  { title: "Listen before advising", open: "What stayed with you after our last reading? Would it help to talk it through, or would you prefer me to listen?", close: "Reflect back one thing you heard and ask whether you understood it. Leave space for a correction." },
  { title: "Practise together", open: "What was it like to try the last practice? If it didn’t fit, what might be a smaller step?", close: "Consider a practice you could each try. Agree whether you want a check-in and what it should look like." },
  { title: "Look back and decide", open: "Which moment in these readings has changed what you notice or do? Is there a question you still carry?", close: "Thank each other. Decide separately whether to finish, pause or choose another course. Continue only if both agree." },
];

export function mentoringPlan(course: CourseId, lesson: number) {
  const volume = courses[course];
  const series = volume.lessons.map((study, index) => {
    const meeting = meetings[index];
    const url = absoluteUrl(lessonPath(course, index + 1));
    const steps = [
      { time: "0–5 min", title: "Check in", text: meeting.open },
      { time: "5–15 min", title: "Read together", text: "Read " + study.passage + " slowly. " + study.observe },
      { time: "15–25 min", title: "Listen to each other", text: study.mentor },
      { time: "25–30 min", title: "Choose a next step", text: study.practice },
    ];
    return { ...meeting, steps, study, url, path: mentorPath(course, index + 1) };
  });
  const selected = series[lesson - 1];
  const invitation = [
    "Would you be open to a 30-minute Bible conversation about " + selected.study.passage + "?",
    "We could try one meeting, listen to each other and then decide whether to meet again. It’s fine to say no.",
    selected.url,
  ].join("\n\n");
  const text = [
    "GospelArrow · Christian mentorship", volume.title, "Four conversations for adults who already know one another.",
    "Before you begin", ...agreements,
    ...series.flatMap((item, index) => [
      "Meeting " + (index + 1) + " · " + item.title, item.study.title + " · " + item.study.passage, item.url,
      ...item.steps.map(step => step.time + " · " + step.title + "\r\n" + step.text),
      "Close together", item.close, "A prayer, if you both wish", item.study.prayer,
    ]),
    "For an optional review next month, ask which practice still feels useful and what you would change.",
  ].join("\r\n\r\n") + "\r\n";
  return { selected, series, invitation, text };
}
