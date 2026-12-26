import { localeIds } from "@/lib/gospel/languages";
import { absoluteUrl } from "@/lib/seo";
import type { CourseId } from "./curriculum";
import { cataloguePath, translatedPath } from "./language";

export const translatedLocales = localeIds.filter(id => id !== "en");

export function courseAlternates(study?: { course: CourseId; lesson: number }): Record<string, string> {
  const links = Object.fromEntries(localeIds.map(id => [id, absoluteUrl(study
    ? translatedPath(id, study.course, study.lesson)
    : cataloguePath(id))]));
  return Object.assign(links, { "x-default": links.en });
}
