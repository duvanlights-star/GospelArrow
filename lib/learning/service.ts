import type { supportPath } from "@/lib/support/guides";

type Need = Parameters<typeof supportPath>[1];
type Action = { need: Need; title: string; practice: string };

const links = {
  company: { ask: "Ask for company", offer: "Offer company" },
  listening: { ask: "Ask for a listening ear", offer: "Make time to listen" },
  prayer: { ask: "Ask for prayer", offer: "Offer to pray" },
  practical: { ask: "Ask for practical help", offer: "Offer practical help" },
  meal: { ask: "Ask for a meal", offer: "Offer a meal" },
  errands: { ask: "Ask for help with an errand", offer: "Offer to run an errand" },
} satisfies Record<Need, { ask: string; offer: string }>;

// Suggestions follow the passage. Personal notes and answers never shape them.
const actions: Record<string, Action> = {
  "an-afternoon-with-jesus": {
    need: "company", title: "Give a question some time",
    practice: "Jesus makes time for two people who are curious about Him. Invite someone to take a short walk or sit with you after a gathering. Let them choose what to talk about.",
  },
  "a-seat-at-the-table": {
    need: "company", title: "Widen the circle",
    practice: "Jesus shares a table with people others question Him about. At your next meal with friends, consider who might welcome an invitation without needing to explain why they came.",
  },
  "the-voice-by-the-road": {
    need: "listening", title: "Let the person answer",
    practice: "Jesus asks Bartimaeus what he wants. When others speak for someone, make room for that person to say what would help, in their own way and time.",
  },
  "tears-for-a-friend": {
    need: "listening", title: "Sit with sorrow",
    practice: "Jesus weeps when He meets Mary in her grief. If someone you know is mourning, ask whether they would like to talk, sit quietly or have time alone.",
  },
  "a-prayer-from-the-cross": {
    need: "prayer", title: "Remember someone in prayer",
    practice: "The man beside Jesus asks to be remembered. If someone has asked you to pray for them, pause to do that today. Keep their story private.",
  },
  "when-mary-hears-her-name": {
    need: "listening", title: "Listen to someone’s news",
    practice: "Mary hears Jesus call her name and later brings news to the disciples. Make room for someone to tell their own story. Ask before passing anything on.",
  },
  "after-breakfast": {
    need: "meal", title: "Care beyond the table",
    practice: "After breakfast, Jesus asks Peter to care for His flock. Is there someone you could ask about a meal this week? Check what would suit them before making plans.",
  },
  "through-the-valley": {
    need: "company", title: "Walk alongside someone",
    practice: "The shepherd stays near on a dark path. If a familiar journey feels difficult, ask a trusted person to come with you, or offer to accompany someone who would welcome it.",
  },
  "a-long-wait": {
    need: "prayer", title: "Pray an unfinished question",
    practice: "The psalmist keeps asking how long. Bring a question of your own to God, or offer to pray with someone who is waiting. Leave the timing open.",
  },
  "a-closed-door": {
    need: "prayer", title: "Keep a request private",
    practice: "Jesus describes prayer behind a closed door. If someone asks for prayer, agree what they want you to pray about and keep it off shared lists unless they ask otherwise.",
  },
  "words-to-carry": {
    need: "prayer", title: "Carry a line into the day",
    practice: "The psalmist stores God’s words in the heart. Choose one line to pray before a routine task. If you pray with a friend, let them choose a line too.",
  },
  "the-busy-house": {
    need: "errands", title: "Give the host a pause",
    practice: "Martha feels left to serve alone. Ask whether collecting one item on your way to a gathering would give the host time to sit down and listen too.",
  },
  "before-the-day-fills-up": {
    need: "prayer", title: "Protect a little quiet",
    practice: "Jesus finds a quiet place to pray before others come looking for Him. If someone wants time for prayer, ask when to leave them undisturbed. You can ask for that space too.",
  },
  "close-to-the-vine": {
    need: "prayer", title: "Let Jesus’ words shape a prayer",
    practice: "Jesus connects remaining in Him with the requests we make. Recall a teaching of His about loving others and ask for help to live it in one relationship.",
  },
  "a-gift-before-the-work": {
    need: "practical", title: "Give without a debt",
    practice: "Paul describes good works as growing from God’s gift of grace. Offer a manageable task, such as putting chairs away, without expecting a favour in return.",
  },
  "when-someone-else-succeeds": {
    need: "practical", title: "Help someone else flourish",
    practice: "Paul sets kindness beside a warning about envy. Think of someone whose work you admire. Ask if a small contribution behind the scenes would help them.",
  },
  "after-the-mirror": {
    need: "listening", title: "Act on what you heard",
    practice: "James links quick listening to doing what the word says. At the end of a conversation, check what you understood and ask whether any follow-up would be welcome.",
  },
  "before-you-press-send": {
    need: "listening", title: "Leave space for a reply",
    practice: "Proverbs describes the difference a gentle answer can make. Before sending a tense message, replace one assumption with a genuine question. It is also fine to pause.",
  },
  "putting-things-right": {
    need: "practical", title: "Repair a small wrong",
    practice: "Zacchaeus names a concrete way to put things right. If you have left someone else with extra work, offer to take back a task without asking for reassurance.",
  },
  "your-part-in-peace": {
    need: "listening", title: "Know what is yours to do",
    practice: "Paul recognises limits to what one person can do for peace. If you need help thinking through a conflict, ask someone you trust to listen. You can keep a safe distance.",
  },
  "justice-in-small-decisions": {
    need: "listening", title: "Make a decision more just",
    practice: "Micah brings justice and humility together. Before deciding a meeting time or sharing out a task, ask whose voice is missing. Offer those affected a private way to have a say.",
  },
  "bread-to-share": {
    need: "meal", title: "Share bread on someone’s terms",
    practice: "Isaiah connects sharing bread with lifting burdens. Ask whether a meal would ease the week. Let the person choose a suitable time and say what they can eat.",
  },
  "the-guest-list": {
    need: "meal", title: "A meal with no return invitation",
    practice: "Jesus asks His host to think about guests who cannot repay him. Make an invitation that carries no expectation to bring food, pay or host in return.",
  },
  "the-best-seat": {
    need: "company", title: "Offer a real choice of seats",
    practice: "James challenges the different welcomes given to two visitors. At a gathering, keep good seats available to newcomers too. Ask where someone would feel comfortable.",
  },
  "a-body-with-many-parts": {
    need: "practical", title: "Ask before sharing the work",
    practice: "Paul’s picture of a body gives each member a place. Before assigning jobs, ask which part a person would enjoy and what support would make it possible. Leave room to pass.",
  },
  "what-you-can-offer": {
    need: "practical", title: "Put one gift to use",
    practice: "Peter treats a gift as something entrusted to us for others. Offer one skill for a short time and check it meets a real need before starting.",
  },
  "the-clothes-tabitha-made": {
    need: "errands", title: "Notice an everyday need",
    practice: "The widows show Peter the clothes Tabitha made. If someone needs an item repaired, ask whether collecting it from a local repair group on your next trip would help.",
  },
  "comfort-to-pass-on": {
    need: "listening", title: "Offer the comfort you received",
    practice: "Paul describes comfort travelling from one person to another. Think of a time someone listened well to you. Offer that same attention without assuming their experience matches yours.",
  },
  "on-the-mountain": {
    need: "company", title: "Learn alongside someone",
    practice: "Jesus sends His followers to teach what He commanded, even as some are unsure. Invite someone who is curious to read one of His teachings together and make space for questions.",
  },
  "a-future-with-god": {
    need: "listening", title: "Give grief room today",
    practice: "John pictures God wiping away tears. If a friend is grieving, offer quiet company or a listening ear. Let them choose, and give them time without asking them to feel hopeful today.",
  },
};

export function serviceFor(slug: string) {
  if (!Object.hasOwn(actions, slug)) return null;
  const action = actions[slug];
  return { ...action, ...links[action.need] };
}
