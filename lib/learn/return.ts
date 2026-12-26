import type { ReadingState } from "./library";
import type { PracticePath } from "./practice-progress";

export type WeekLink = { slug: string; title: string; passage: string };
export type ReturnPaths = {
  weeks: WeekLink[];
  journeys: PracticePath[];
  studies: PracticePath[];
  challenges: PracticePath[];
  readings: string[];
};

export function guideProgress(slug: string, completed: string[]) {
  const values = [1, 2, 3].map(step => completed.includes("week:" + slug + ":" + step));
  return { values, count: values.filter(Boolean).length, next: values.indexOf(false) + 1 };
}

export function guideLink(slug: string, next = 0) {
  return "/learn/week?guide=" + slug + (next ? "#practice-" + next : "");
}

// Library writes prepend a completion. Resolve it against public paths instead
// of recording page views or storing a member's navigation history.
export function resumeActivity(paths: ReturnPaths, state: ReadingState) {
  const { completed, saved } = state;
  for (const id of completed) {
    const [kind, slug] = id.split(":");
    if (kind === "week") {
      const guide = paths.weeks.find(item => item.slug === slug);
      const { count, next } = guideProgress(slug, completed);
      if (guide && count && next) return { title: guide.title, detail: "Practice " + next + " of 3", href: guideLink(slug, next) };
    }
    const group = kind === "step" ? paths.challenges : kind === "journey" ? paths.journeys : kind === "study" ? paths.studies : [];
    const path = group.find(item => item.ids.includes(id));
    if (path) {
      const next = path.ids.findIndex(item => !completed.includes(item)) + 1;
      if (!next) continue;
      const unit = kind === "step" ? "Step" : kind === "journey" ? "Stage" : "Session";
      const base = kind === "step" ? "/learn?section=challenges&challenge=" : kind === "journey" ? "/learn/journeys?journey=" : "/community/studies?group=";
      return { title: path.title, detail: unit + " " + next + " of " + path.ids.length,
        href: base + path.slug + "&" + unit.toLowerCase() + "=" + next };
    }
    if (kind === "devotion" && paths.readings.includes(id)) {
      const day = paths.readings.findIndex(item => !completed.includes(item)) + 1;
      if (day) return { title: "Follow Jesus", detail: "Day " + day + " of " + paths.readings.length,
        href: "/learn?section=plans&plan=follow-jesus&day=" + day };
    }
  }
  for (const id of saved) {
    const guide = paths.weeks.find(item => "guide:" + item.slug === id);
    if (guide && !guideProgress(guide.slug, completed).count) {
      return { title: guide.title, detail: "Saved guide", href: guideLink(guide.slug) };
    }
  }
  return null;
}
