import type { supportPath } from "@/lib/support/guides";

type Need = Parameters<typeof supportPath>[1];

// A suggestion comes from the chosen public passage, never a personal answer.
const links = {
  company: {
    title: "Make room at the table", ask: "Ask for company", offer: "Offer company",
    practice: "Ask someone whether they’d like a seat beside you. Give them room to choose.",
    readings: ["an-afternoon-with-jesus", "a-seat-at-the-table", "the-guest-list", "the-best-seat", "on-the-mountain"],
  },
  listening: {
    title: "Listen with care", ask: "Ask for a listening ear", offer: "Make time to listen",
    practice: "Ask what would be helpful. Leave space for a pause before offering ideas.",
    readings: ["the-voice-by-the-road", "tears-for-a-friend", "when-mary-hears-her-name", "after-the-mirror", "before-you-press-send", "your-part-in-peace", "comfort-to-pass-on"],
  },
  prayer: {
    title: "Pray together", ask: "Ask for prayer", offer: "Offer to pray",
    practice: "Ask whether quiet company or prayer would be welcome. No one needs to explain why.",
    readings: ["a-prayer-from-the-cross", "through-the-valley", "a-long-wait", "a-closed-door", "words-to-carry", "before-the-day-fills-up", "close-to-the-vine"],
  },
  practical: {
    title: "Share a task", ask: "Ask for practical help", offer: "Offer practical help",
    practice: "Name one task and agree what would help before getting started.",
    readings: ["a-gift-before-the-work", "when-someone-else-succeeds", "putting-things-right", "a-body-with-many-parts", "the-clothes-tabitha-made"],
  },
  meal: {
    title: "Share a meal", ask: "Ask for a meal", offer: "Offer a meal",
    practice: "A meal or a few groceries can help. Check what someone would welcome and arrange details privately.",
    readings: ["after-breakfast", "bread-to-share", "what-you-can-offer"],
  },
  errands: {
    title: "Help with an errand", ask: "Ask for an errand", offer: "Offer to run an errand",
    practice: "Consider a small errand that could lighten someone’s day. Agree what is possible first.",
    readings: ["the-busy-house", "justice-in-small-decisions", "a-future-with-god"],
  },
} satisfies Record<Need, { title: string; ask: string; offer: string; practice: string; readings: string[] }>;

export function serviceFor(slug: string) {
  const need = (Object.keys(links) as Need[]).find(id => links[id].readings.includes(slug));
  if (!need) return null;
  const { title, ask, offer, practice } = links[need];
  return { need, title, ask, offer, practice };
}
