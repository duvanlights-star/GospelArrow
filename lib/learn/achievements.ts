import type { AchievementCatalogue } from "./achievement-catalogue";
import type { PracticePath } from "./practice-progress";

function strongestPath(paths: PracticePath[], done: Set<string>) {
  const best = paths.map(path => ({
    ...path,
    count: path.ids.filter(id => done.has(id)).length,
    next: path.ids.findIndex(id => !done.has(id)) + 1,
  })).sort((a, b) => b.count - a.count)[0];
  return { ...best, next: best.next || 1 };
}

// Always derive milestones from the active library. Undo and clear take effect immediately.
// Study completions stand alone, with no membership, messages or journal access required.
export function achievements(catalogue: AchievementCatalogue, completed: string[]) {
  const done = new Set(completed);
  const readings = catalogue.readings.filter(id => done.has(id)).length;
  const nextDay = catalogue.readings.findIndex(id => !done.has(id)) + 1;
  const challenge = strongestPath(catalogue.challenges, done);
  const journey = strongestPath(catalogue.journeys, done);
  const study = strongestPath(catalogue.studies, done);
  const actions = catalogue.actions.filter(action => done.has(action.id));
  const settings = new Set(actions.map(item => item.setting));
  const nextAction = catalogue.actions.find(action => !settings.has(action.setting));
  const badges = [
    { icon: "book", name: "Open the Word", detail: "Complete your first devotional.", count: readings, goal: 1,
      link: "Read today’s devotional", href: "/learn?section=daily" },
    { icon: "sun", name: "A rhythm of reading", detail: "Complete seven different devotionals, at your own pace.", count: readings, goal: 7,
      link: "Open the reading plan", href: "/learn?section=plans&plan=follow-jesus&day=" + (nextDay || 1) },
    { icon: "lamp", name: "Curious reader", detail: "Finish a Bible quiz and mark it complete.", count: catalogue.quizzes.filter(id => done.has(id)).length, goal: 1,
      link: "Choose a quiz", href: "/learn?section=quizzes" },
    { icon: "leaf", name: "Faith in practice", detail: "Complete every step of one discipleship challenge.", count: challenge.count, goal: challenge.ids.length,
      link: challenge.count ? challenge.title : "Choose a challenge", href: challenge.count ? "/learn?section=challenges&challenge=" + challenge.slug + "&step=" + challenge.next : "/learn?section=challenges" },
    { icon: "mountain", name: "A journey through Scripture", detail: "Complete all five stages of one growth journey.", count: journey.count, goal: journey.ids.length,
      link: journey.count ? journey.title : "Choose a journey", href: journey.count ? "/learn/journeys?journey=" + journey.slug + "&stage=" + journey.next : "/learn/journeys" },
    { icon: "scroll", name: "A closer look", detail: "Finish all three sessions of one Bible study, alone or with others.", count: study.count, goal: study.ids.length,
      link: study.count ? study.title : "Explore Bible studies", href: study.count ? "/community/studies?group=" + study.slug + "&session=" + study.next : "/community/studies" },
    { icon: "heart", name: "A neighbour’s kindness", detail: "Take one outreach action and mark it complete.", count: actions.length, goal: 1,
      link: "Explore outreach", href: "/community/outreach" },
    { icon: "world", name: "Near and far", detail: "Complete one act of service nearby and one online.", count: settings.size, goal: 2,
      link: settings.size === 1 ? "Try another setting" : "Find a way to serve", href: settings.size === 1 && nextAction ? "/community/outreach?action=" + nextAction.slug : "/community/outreach" },
  ] as const;
  const items = badges.map(item => ({ ...item, count: Math.min(item.count, item.goal), earned: item.count >= item.goal }));
  return { items, earned: items.filter(item => item.earned).length };
}
