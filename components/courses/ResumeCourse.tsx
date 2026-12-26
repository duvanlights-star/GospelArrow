"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { courseWords, translatedPath } from "@/lib/courses/language";
import { nextLesson, reviews } from "@/lib/courses/progress";
import { studyLanguage } from "@/lib/courses/study-language";
import { localNumber } from "@/lib/discipleship/labels";
import { languages } from "@/lib/gospel/languages";
import { tracker } from "./CourseTracker";

// Keep the full lessons and translations out of the dashboard bundle.
const titles = {
  en: { promise: "Abraham and Sarah", jesus: "The way of Jesus", church: "Life together in Christ" },
  es: { promise: "Abraham y Sara", jesus: "Aprender a seguir a Jesús", church: "La vida en comunidad con Cristo" },
  pt: { promise: "Abraão e Sara", jesus: "Aprendendo a seguir Jesus", church: "A vida em comunidade com Cristo" },
  fr: { promise: "Abraham et Sara", jesus: "Apprendre à suivre Jésus", church: "Vivre ensemble en Christ" },
  sw: { promise: "Abrahamu na Sara", jesus: "Kujifunza kumfuata Yesu", church: "Kuishi pamoja katika Kristo" },
  ar: { promise: "إبراهيم وسارة", jesus: "نتعلّم كيف نتبع يسوع", church: "الحياة معًا في المسيح" },
};

export function ResumeCourse() {
  const state = useSyncExternalStore(tracker.subscribe, tracker.snapshot, () => null);
  const locale = useSyncExternalStore(studyLanguage.subscribe, studyLanguage.active, () => "en" as const);
  if (!state || !Object.keys(state.marks).length) return null;
  const next = nextLesson(state.marks);
  const due = reviews(state.marks).find(item => item.date <= state.today);
  if (!next && !due) return null;
  const ui = locale === "en" ? { lesson: "Lesson", review: "Review" } : courseWords[locale];
  return <section aria-label="Course progress in this browser" className="mt-3 w-full min-w-0 border-t border-white/15 pt-3 [overflow-wrap:anywhere]">
    <p className="text-xs leading-5 text-[var(--text-secondary)]">Bible course · <bdi lang={locale}>{languages[locale].name}</bdi> · This browser</p>
    {[next, due].map(item => item && <Link key={item.key} href={translatedPath(locale, item.course, item.lesson)}
      prefetch={false} hrefLang={locale} lang={locale} dir={languages[locale].dir}
      className="flex min-h-11 items-center gap-2 text-start text-sm font-bold text-[var(--teal)] underline underline-offset-4">
      <span>{item === due && ui.review + " · "}{titles[locale][item.course]} · {ui.lesson} {localNumber(locale, item.lesson)}</span>
      <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
    </Link>)}
  </section>;
}
