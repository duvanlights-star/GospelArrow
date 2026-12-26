import { paths, discipleshipPlans } from "./paths";
import { planChoices } from "./dashboard";
import { devotions } from "@/lib/learn/devotions";
import { returnPaths } from "@/lib/learn/week-links";

// The client only needs public titles and keys for personalised lists.
export const planDays = discipleshipPlans.map(({ id, label, sessions }) => ({
  id, label, sessions: sessions.map(({ id, title, passage }) => ({ id, title, passage })),
}));

export const tracks = paths.map(({ id, label, sessions }) => ({
  id, label, sessions: sessions.map(({ id, title, passage, day }) => ({ id, title, passage, day })),
}));

export const readingList = devotions.map(({ slug, title, passage }, index) => ({
  id: "devotion:" + slug, title, passage, day: index + 1,
  plans: planChoices("devotion:" + slug, returnPaths.plans),
}));

const tracked = new Set(tracks.flatMap(track => track.sessions.map(item => item.id)));
export const outsidePaths = readingList.filter(item => !tracked.has(item.id));
export const guidedJourneys = returnPaths.journeys;
export const groupStudies = returnPaths.studies;
