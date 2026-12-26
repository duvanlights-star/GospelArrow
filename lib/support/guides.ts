import { getPassage } from "@/lib/learn/readings";
import { passageKey } from "@/lib/study/pairs";

export const roles = [
  { id: "seek", label: "I need support" },
  { id: "help", label: "I can help" },
  { id: "organise", label: "I organise support" },
] as const;

export const needs = [
  { id: "company", label: "Company at church" },
  { id: "practical", label: "A practical task" },
  { id: "prayer", label: "Prayer" },
] as const;

type Role = (typeof roles)[number]["id"];
type Need = (typeof needs)[number]["id"];
export type SupportQuery = { role?: string | string[]; need?: string | string[] };

const guides = {
  company: {
    passage: "1 Peter 4:8–11",
    verse: "9",
    reflection: "Peter places hospitality alongside love and service. A familiar face at the door can make room for a neighbour.",
    plan: {
      task: "A welcome at the door",
      before: "Agree a meeting point at the church welcome desk. Ask whether a greeting, help finding a seat or simply a wave would suit.",
      action: "Meet at the agreed spot. Let the person choose where to sit and whether to join in. Ask before introducing anyone.",
      review: "Would another welcome help, or would you prefer to come in on your own next time?",
    },
    seek: {
      title: "Find a familiar face at the door",
      steps: [
        "Think of the part that feels hardest, perhaps walking in alone or finding a seat. You can ask for company just for that moment.",
        "Ask a trusted adult you know or speak to your church’s welcome team. Choose a meeting point at the gathering and wait for confirmation.",
        "You can sit quietly, skip introductions or change your mind. One welcome is enough if that is all you want.",
      ],
      message: "Would you be able to meet me at the welcome desk before the next gathering? I’d appreciate help finding a seat and a quiet start. It’s fine if you’re busy.",
      link: "/community/studies?group=letters&session=3",
      label: "Read a study on welcome",
    },
    help: {
      title: "Offer a seat beside you",
      steps: [
        "Think of someone you already know who might appreciate company. Offer a specific moment you can manage, such as meeting at the entrance.",
        "Ask whether they would prefer to sit together or find their own place. Give them time to decide.",
        "Follow their lead about conversation and introductions. Only arrange another meeting if they ask for one.",
      ],
      message: "I’ll be at the next gathering. Would you like me to meet you at the door or keep a seat beside me? You’re welcome to decide on the day.",
      link: "/community/outreach?action=make-room",
      label: "Try a table welcome",
    },
    organise: {
      title: "Set up a welcome with a choice",
      steps: [
        "Ask the person privately what would make arriving easier. A clear sign or a quiet seat might be enough.",
        "With permission, agree a meeting point and one trusted adult to greet them. Confirm who may step in if plans change.",
        "Explain how to cancel. Ask privately afterwards whether a second welcome would be useful.",
      ],
      message: "Could you take one turn at our welcome desk? The task is to offer a greeting and help finding a seat, with introductions only if requested. It’s fine to pass.",
      link: "/churches/leadership?module=listen",
      label: "Practise inclusive listening",
    },
  },
  practical: {
    passage: "1 John 3:16–18",
    verse: "18",
    reflection: "John points to the love of Christ and asks what we do when we see a need. One task quietly shared can put that love into practice.",
    plan: {
      task: "Share a task at a gathering",
      before: "Choose one small job together, such as preparing the song sheets. Agree what the team will take on and a clear finish time.",
      action: "Check that the job is still wanted, do the agreed part and let the organiser know when it is finished.",
      review: "Did that lighten the load? Could we simplify the job or leave it out next time?",
    },
    seek: {
      title: "Hand over one part of a task",
      steps: [
        "Choose a job you could share or pause at your next gathering, such as putting out song sheets. You can ask without explaining why.",
        "Tell the person coordinating the gathering what you can still manage and what needs to change.",
        "Confirm who will take that part. If nobody is available, ask which part can be simplified or left out.",
      ],
      message: "Could someone else put out the song sheets at our next gathering? I need to take a step back from that job. Could we agree a simpler plan if no one is free?",
      link: "/community/studies?group=letters&session=2",
      label: "Read about belonging in one body",
    },
    help: {
      title: "Take one job off someone’s list",
      steps: [
        "Choose a task that fits your time and ability, such as preparing the song sheets or checking the welcome signs.",
        "Offer it privately to the person coordinating the gathering. Ask which part would actually help before starting.",
        "Finish the part you agreed to do and confirm it is covered. A one-off offer can stay a one-off.",
      ],
      message: "I can give fifteen minutes before the next gathering to put out song sheets. Would that take something off your list? No pressure if you already have a plan.",
      link: "/community/outreach?action=lend-a-hand",
      label: "Try a practical favour",
    },
    organise: {
      title: "Share the work behind a gathering",
      steps: [
        "Ask what could be dropped before looking for another volunteer. Agree one useful task and when it ends.",
        "Invite trusted adults to cover specific turns. Describe the job without passing on why someone needs a break.",
        "Agree who will confirm cover or simplify the job if plans change. Review the arrangement before repeating it.",
      ],
      message: "Would you like to take one turn preparing the song sheets? It takes about fifteen minutes before the gathering. I’ll coordinate cover if plans change. You can say no.",
      link: "/churches/leadership?module=serve",
      label: "Practise leading by serving",
    },
  },
  prayer: {
    passage: "Romans 8:26–27",
    verse: "26",
    reflection: "Paul makes room for the times we cannot find words. A request for prayer can be as short as a single sentence.",
    plan: {
      task: "Quiet prayer during the week",
      before: "Agree whether anyone else may be involved. Choose a general prayer such as asking God for peace. Leave names and the story out.",
      action: "Pray quietly for the agreed theme. Keep it off prayer lists and out of group messages. Only make contact if invited.",
      review: "If a follow-up was requested, ask whether to continue quietly or finish here. Otherwise stop at the agreed time.",
    },
    seek: {
      title: "Ask for prayer without telling your story",
      steps: [
        "Choose one trusted adult who will respect your wishes. A simple word like peace or strength can be enough.",
        "Say whether you want quiet prayer or a moment to pray together. You can ask for the request to stay off lists and chats.",
        "Decide whether you would like a follow-up. If you prefer to pray alone, try the guided prayer below.",
      ],
      message: "Would you pray quietly for peace for me this week? I’d prefer to leave the details private. Please keep this off prayer lists and group chats. No follow-up needed.",
      link: "/community/groups?group=peace",
      label: "Follow Peace in hard times",
    },
    help: {
      title: "Offer prayer and leave room for a no",
      steps: [
        "Ask someone you know whether prayer would be welcome. Leave them free to decline or to say nothing.",
        "If they agree, ask if they prefer quiet prayer or a short prayer together. They can choose a theme without giving details.",
        "Honour the agreed boundary. Avoid adding the request to a list or promising a particular outcome.",
      ],
      message: "Would it be helpful if I prayed quietly for you this week? There’s no need to tell me anything. I’ll wait for your yes, and it’s fine to pass.",
      link: "/community/outreach?action=pray-together",
      label: "Try a prayer of comfort",
    },
    organise: {
      title: "Coordinate prayer without sharing a story",
      steps: [
        "Ask privately whether a small team may pray. If only one person was invited, keep the request with that person.",
        "Agree a general theme, a finish date and whether a follow-up is wanted. Invite only the adults the person has agreed to involve.",
        "Pass on the theme alone. Stop on the agreed date or earlier if asked. Let the person decide whether to restart.",
      ],
      message: "Would you take one turn praying quietly for peace this week? We’re keeping the prayer general and off shared lists. You can decline without giving a reason.",
      link: "/churches/leadership?module=equip",
      label: "Learn to support a new volunteer",
    },
  },
} as const;

export function supportPath(role: Role, need: Need) {
  return `/churches/support?role=${role}&need=${need}` as const;
}

export function supportGuide(query: SupportQuery) {
  const role = roles.find(item => item.id === query.role) ?? roles[0];
  const need = needs.find(item => item.id === query.need) ?? needs[0];
  const guide = guides[need.id];
  const verse = getPassage(guide.passage)?.find(item => item.number === guide.verse);
  if (!verse) throw new Error("Missing support reading for " + need.id);
  return {
    role, need, journey: guide[role.id], plan: guide.plan,
    invalid: (query.role !== undefined && role.id !== query.role) || (query.need !== undefined && need.id !== query.need),
    scripture: {
      passage: guide.passage, text: verse.text, verse: guide.passage.split(":")[0] + ":" + verse.number,
      reflection: guide.reflection, explore: `/explore?passage=${passageKey(guide.passage)}` as const,
    },
  };
}
