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
  { id: "meal", label: "A meal" },
  { id: "errands", label: "An errand" },
  { id: "listening", label: "Someone to listen" },
] as const;

type Role = (typeof roles)[number]["id"];
type Need = (typeof needs)[number]["id"];
export type SupportQuery = { role?: string | string[]; need?: string | string[] };

const guides = {
  meal: {
    passage: "Isaiah 58:6–10", verse: "7",
    reflection: "Isaiah speaks about sharing bread in a call to justice. Begin by asking what would actually be welcome at someone’s table.",
    plan: {
      task: "A meal on an agreed day",
      before: "Ask whether a meal would help. Agree portions, food preferences, any restrictions and a handover through a trusted church contact. Keep those details private.",
      action: "Confirm the arrangement before preparing anything. Include an ingredient list and stick to the agreed handover. Never arrive unannounced.",
      review: "Was the meal useful? Let the person choose whether to pause, change the arrangement or ask again.",
    },
    seek: {
      title: "Ask for a meal this week",
      steps: [
        "Choose a meal or a few groceries that would make the day easier. It’s fine to start with just one request.",
        "Speak to someone you trust at church. Agree food preferences and a private way to collect the meal.",
        "If the offer doesn’t suit you, say so. You don’t owe an explanation or a meal in return.",
      ],
      message: "Could someone at church help with one evening meal this week? I’d like to agree the details privately. It’s fine if that isn’t possible.",
      link: "/community/studies?group=mark&session=2", label: "Read about a shared table",
    },
    help: {
      title: "Offer a meal without an obligation",
      steps: [
        "Offer one meal you can comfortably provide. Leave room for a different suggestion or a no.",
        "Ask what food would be welcome and when. If you cannot meet the request, say so before making a plan.",
        "Use the agreed handover. Let the person decide whether to talk or simply take the meal.",
      ],
      message: "Would an evening meal help this week? I can bring one to the church for collection. Please feel free to say no or suggest something else.",
      link: "/community/outreach?action=make-room", label: "Consider hospitality",
    },
    organise: {
      title: "Coordinate meals through one contact",
      steps: [
        "Ask the person to choose one contact and decide what may be shared with each cook.",
        "Agree the number of meals and a finish date. Give one cook each turn so deliveries don’t overlap.",
        "Ask before changing volunteers. Keep names, addresses and dietary details off the shared plan.",
      ],
      message: "Would you be able to prepare one agreed meal for collection at church? We’ll confirm preferences privately before you start. It’s OK to decline.",
      link: "/churches/leadership?module=serve", label: "Practise servant leadership",
    },
  },
  errands: {
    passage: "Galatians 6:9–10", verse: "10",
    reflection: "Paul asks the churches in Galatia to notice opportunities to do good. A small, clearly agreed errand can make a demanding week easier.",
    plan: {
      task: "One agreed errand",
      before: "Agree one item, an accessible collection point and a time. Choose a task without handling anyone else’s money, passwords or identity documents.",
      action: "Confirm the item is ready before setting out. Tell the contact if anything changes and agree the handover privately.",
      review: "Has this finished the task? Leave any new request for a separate conversation.",
    },
    seek: {
      title: "Ask for help collecting something",
      steps: [
        "Identify one item a trusted adult could pick up, such as a study booklet from church.",
        "Ask the church team to set it aside. Choose a handover point that works for you both.",
        "Wait for confirmation. If the time changes, agree a new one privately.",
      ],
      message: "Could you collect a study booklet for me at the next gathering? We can agree a handover privately. No problem if you can’t.",
      link: "/community/studies?group=letters&session=2", label: "Study how we need one another",
    },
    help: {
      title: "Offer one manageable errand",
      steps: [
        "Choose an errand that fits a trip you already plan to make.",
        "Offer to collect a specific item. Ask permission before acting or involving anyone else.",
        "Confirm that the item reached the person. A single errand can be enough.",
      ],
      message: "I’ll be at church this week. Would it help if I collected the booklet for you? I’ll wait for your reply before asking for it.",
      link: "/community/outreach?action=lend-a-hand", label: "Plan a practical favour",
    },
    organise: {
      title: "Arrange a collection and handover",
      steps: [
        "Agree which items your team can collect. Start with ordinary materials provided by the church.",
        "Confirm one volunteer and a meeting point through your normal church arrangements.",
        "If a volunteer is unavailable, pause until the person agrees to a different arrangement.",
      ],
      message: "Could you take one turn collecting church materials for an agreed handover? I’ll confirm the details with you privately if you’re available.",
      link: "/churches/leadership?module=equip", label: "Prepare a volunteer",
    },
  },
  listening: {
    passage: "James 1:19–25", verse: "19",
    reflection: "James connects listening with how we speak and act. A conversation can begin by giving the other person room to choose what to share.",
    plan: {
      task: "An agreed time to listen",
      before: "Ask whether a call, a short conversation after church or quiet company would be welcome. Agree a time limit and who will be present.",
      action: "Listen without pressing for details. Ask before offering advice or prayer. Keep notes and personal stories out of the rota.",
      review: "Would another conversation help? Wait for an invitation before arranging another time.",
    },
    seek: {
      title: "Ask someone to listen",
      steps: [
        "Think about what would help most, perhaps quiet company or a few minutes to talk.",
        "Ask a trusted adult or pastoral team member for a short conversation. You can ask what they can keep private first.",
        "Share only what you choose. You can end the conversation at any point.",
      ],
      message: "Could we have a few minutes to talk after church? I’d mainly appreciate someone listening. It’s fine if another time would be better.",
      link: "/community/studies?group=mark&session=3", label: "Read how Jesus listens",
    },
    help: {
      title: "Make time to hear someone",
      steps: [
        "Offer a short conversation in a setting you can both agree on. Wait for the person to accept.",
        "Ask whether they would like company, listening or a practical idea. Respect a preference for quiet.",
        "Ask how they would like to finish. Avoid promising secrecy or arranging another call without permission.",
      ],
      message: "I can make time to listen after church if you’d like. We could talk or just sit for a while. It’s completely your choice.",
      link: "/community/outreach?action=listen", label: "Try a listening practice",
    },
    organise: {
      title: "Plan a gentle check-in",
      steps: [
        "Ask the person who they would feel comfortable speaking with and whether they want a single conversation.",
        "Confirm the time and boundaries with the agreed listener. Use your church’s usual care process.",
        "Keep any conversation out of volunteer updates. Agree further contact only if the person wants it.",
      ],
      message: "Would you have time for a short conversation after the gathering if the person agrees? We’ll confirm the arrangement privately. You can decline.",
      link: "/churches/leadership?module=listen", label: "Explore how leaders listen",
    },
  },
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
  const reference = guide.passage.split(":")[0] + ":" + verse.number;
  return {
    role, need, journey: guide[role.id], plan: guide.plan,
    invalid: (query.role !== undefined && role.id !== query.role) || (query.need !== undefined && need.id !== query.need),
    scripture: {
      passage: guide.passage, text: verse.text, verse: reference,
      reflection: guide.reflection, explore: `/explore?passage=${passageKey(guide.passage)}&verse=${passageKey(reference)}` as const,
    },
  };
}
