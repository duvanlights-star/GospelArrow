// Only these public guides can be linked or added to a reader's library.
export const outreachActions = [
  {
    slug: "listen", title: "Make time to listen", setting: "nearby",
    passage: "James 1:19–25", verse: 19, endVerse: 20,
    idea: "Give someone a few minutes to talk without rushing to offer advice.",
  },
  {
    slug: "lend-a-hand", title: "Offer a practical favour", setting: "nearby",
    passage: "Acts 9:36–42", verse: 36,
    idea: "Offer a neighbour help with one small task you can comfortably do.",
  },
  {
    slug: "make-room", title: "Make room at the table", setting: "nearby",
    passage: "1 Peter 4:8–11", verse: 9,
    idea: "Welcome someone who might like company at a familiar gathering.",
  },
  {
    slug: "encourage", title: "Encourage a storyteller", setting: "online",
    passage: "Romans 12:14–18", verse: 15,
    idea: "Read a testimony and acknowledge the joy or sorrow someone shared.",
  },
  {
    slug: "thank-a-creator", title: "Thank a creator", setting: "online",
    passage: "1 Corinthians 12:14–22", verse: 20, endVerse: 22,
    idea: "Tell someone what stayed with you in their song, poem or artwork.",
  },
  {
    slug: "pray-together", title: "Support someone in prayer", setting: "online",
    passage: "2 Corinthians 1:3–7", verse: 3, endVerse: 4,
    idea: "Pause and pray for people facing a hard week, wherever they are.",
  },
] as const;

export type OutreachAction = (typeof outreachActions)[number];

export function outreachAction(value: unknown) {
  return outreachActions.find(action => action.slug === value) ?? null;
}

export function outreachPath(slug: string) {
  const action = outreachAction(slug);
  return action ? "/community/outreach?action=" + action.slug : "/community/outreach";
}

export function outreachId(slug: string) {
  return "outreach:" + slug;
}
