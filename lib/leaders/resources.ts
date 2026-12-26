import { courses, type Lesson } from "@/lib/courses/curriculum";
import { courseSelection, leaderPath, lessonPath, mentorPath, type CourseQuery } from "@/lib/courses/paths";
import { getPassage } from "@/lib/learn/readings";

export type ResourceQuery = CourseQuery & { duration?: string | string[] };
export const lengths = [30, 45, 60] as const;
type Length = (typeof lengths)[number];

const timings = {
  30: [0, 2, 9, 15, 22, 27, 30],
  45: [0, 4, 13, 22, 34, 41, 45],
  60: [0, 5, 17, 30, 45, 55, 60],
};

const care: Record<string, string> = {
  "Genesis 12:1–9": "Leaving home can be painful or involuntary. Let people talk about Abram’s journey without asking anyone to explain their own move.",
  "Genesis 15:1–6": "Leave room for unanswered questions. Avoid promising that someone’s long wait will end in the way they hope.",
  "Genesis 17:1–8": "A discussion about names and family can touch on difficult relationships. Let people choose how they are addressed and what they share.",
  "Genesis 21:1–7": "If someone shares a loss, pause and acknowledge it before moving on. Sarah’s joy can sit alongside someone else’s grief.",
  "Mark 2:13–17": "A first-time visitor may be wondering whether they belong. Explain unfamiliar words and offer a way to join in without speaking.",
  "Mark 10:35–45": "Ask how leaders could share their power. Never use the call to serve to pressure an exhausted person into taking on more work.",
  "Luke 23:39–43": "A conversation about death can stir grief. Give people room to step out and avoid speculating about the fate of people they have lost.",
  "Luke 24:36–49": "Make room for both doubt and joy. Allow an honest question to stand without asking the speaker to defend their faith.",
  "Acts 2:32–41": "Give people time to consider their response. Keep decisions about faith or baptism voluntary and leave space for questions in private.",
  "Acts 16:11–15": "If the group wants to meet in a home, check access needs and offer another option. Leave everyone free to decline an invitation.",
  "1 Corinthians 12:14–22": "Use Paul’s picture of the body with care. Let each person describe their own contribution and avoid ranking gifts or abilities.",
  "1 Peter 4:8–11": "If someone raises a concern about harm, listen without pressing for details in front of the group. Follow your church’s safeguarding process.",
};

function discussion(lesson: Lesson, duration: Length) {
  const boundaries = timings[duration];
  const stages = [
    { title: "Gather", cue: "Explain that everyone may listen or pass. Invite a volunteer to read, or offer to read yourself." },
    { title: "Read and notice", cue: "Read " + lesson.passage + " aloud. Allow a quiet pause before anyone answers.", prompt: lesson.observe },
    { title: "Explore the context", cue: "Share the background from your preparation. Ask which words in the passage support each observation.", prompt: lesson.explore },
    { title: "Discuss together", cue: duration === 30 ? "Invite two brief responses. Leave time for a different perspective." :
      duration === 45 ? "Give people a minute to think, then invite a few voices. Ask what remains unclear." :
        "Offer five minutes in pairs or quiet reflection. Regroup and invite people to share only their own observations.", prompt: lesson.discuss },
    { title: "Choose a practice", cue: "Invite each person to adapt the suggestion to their circumstances. They can keep their choice private.", prompt: lesson.practice },
    { title: "Close in prayer", cue: "Offer this prayer or allow a moment of silence.", prompt: lesson.prayer },
  ];
  return stages.map((stage, index) => ({ ...stage, start: boundaries[index], end: boundaries[index + 1] }));
}

export function leaderResources(query: ResourceQuery, site: string) {
  const { course, lesson, invalid } = courseSelection(query);
  const duration = lengths.find(value => String(value) === query.duration) ?? 45;
  const selected = courses[course].lessons[lesson - 1];
  const passage = getPassage(selected.passage) ?? [];
  const origin = new URL(site).origin;
  const study = lessonPath(course, lesson);
  const mentorship = mentorPath(course, lesson);
  const path = leaderPath(course, lesson) + "&duration=" + duration;
  const stem = course + "-" + lesson;
  return {
    course, lesson, duration, path, selected, passage, study, mentorship,
    invalid: invalid || (query.duration !== undefined && String(duration) !== query.duration),
    courseTitle: courses[course].title,
    goal: courses[course].goal,
    studyUrl: new URL(study, origin).href,
    mentorshipUrl: new URL(mentorship, origin).href,
    prepare: [
      "Read the passage twice. Mark one detail to revisit and one question you can leave open.",
      "Offer a printed passage, a read-aloud option and time to reflect quietly. Check that everyone can see or hear the text.",
      selected.leader,
    ],
    care: care[selected.passage] ?? "Invite reflection without requiring personal stories. Respect anyone’s choice to pass.",
    stages: discussion(selected, duration),
    followUp: "If someone would welcome a conversation, agree privately on a time this week. Ask permission before returning to anything personal.",
    handout: [
      { title: "Notice", text: selected.observe },
      { title: "Look closer", text: selected.explore },
      { title: "Talk or reflect", text: selected.discuss },
      { title: "Try this week", text: selected.practice },
      { title: "A prayer", text: selected.prayer },
    ],
    filenames: {
      leader: "gospelarrow-leader-" + stem + "-" + duration + "min.txt",
      participant: "gospelarrow-participant-" + stem + ".txt",
    },
  };
}

export type LeaderResources = ReturnType<typeof leaderResources>;
export type Audience = keyof LeaderResources["filenames"];

export function resourceText(resource: LeaderResources, audience: Audience) {
  const { selected, passage, courseTitle, lesson, duration, studyUrl } = resource;
  const lines = [
    "GospelArrow · " + (audience === "leader" ? "Leader guide" : "Participant handout"),
    courseTitle + " · Lesson " + lesson, selected.title, studyUrl, "",
    selected.passage + " · World English Bible",
    ...passage.map(verse => verse.number + "  " + verse.text),
    "", "Background", selected.context, "",
  ];
  if (audience === "leader") {
    lines.push("Course goal", resource.goal, "", "Prepare", ...resource.prepare.map(item => "• " + item),
      "", "Pastoral care", resource.care, "", "Timed discussion · " + duration + " minutes");
    for (const stage of resource.stages) {
      lines.push("", stage.start + "–" + stage.end + " min · " + stage.title, stage.cue);
      if (stage.prompt) lines.push(stage.prompt);
    }
    lines.push("", "Follow-up", resource.followUp, selected.mentor, resource.mentorshipUrl);
  } else {
    lines.push("Read at your own pace. You can listen, respond or keep your thoughts private.");
    for (const section of resource.handout) lines.push("", section.title, section.text);
    lines.push("", "A phrase I want to remember", "______________________________________", "",
      "One question I still have", "______________________________________");
  }
  return lines.join("\n").replace(/\r?\n/g, "\r\n") + "\r\n";
}
