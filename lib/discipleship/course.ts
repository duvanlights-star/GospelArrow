import type { Metadata } from "next";
import { getPassage } from "@/lib/learn/readings";
import { languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { absoluteUrl } from "@/lib/seo";
import { sessionIds, sessions, passages, type SessionId } from "./sessions";
import { studyPath } from "./paths";
import { scriptureLink } from "./scripture";
import { studyLabels, localNumber } from "./labels";

export function isSession(value: string): value is SessionId {
  return sessionIds.some(id => value === id);
}

export function studyAlternates(id: SessionId) {
  return Object.fromEntries([
    ["x-default", absoluteUrl(studyPath("en", id))],
    ...localeIds.map(locale => [locale, absoluteUrl(studyPath(locale, id))]),
  ]);
}

export function studyMetadata(locale: GuideLanguage, id: SessionId): Metadata {
  const study = sessions[locale][id];
  const title = study.title + " · " + study.reference;
  const description = study.question;
  const url = absoluteUrl(studyPath(locale, id));
  const images = [{ url: absoluteUrl("/valley-at-dawn.webp"), alt: "" }];
  return {
    title, description, alternates: { canonical: url, languages: studyAlternates(id) },
    openGraph: { type: "article", title, description, url, images, siteName: "GospelArrow", locale: languages[locale].region },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function studyReading(id: SessionId) {
  const verses = getPassage(passages[id]);
  if (!verses?.length) throw new Error("Missing reading " + passages[id]);
  return verses;
}

export function studyNarration(locale: GuideLanguage, id: SessionId) {
  const labels = studyLabels[locale];
  const study = sessions[locale][id];
  return [
    study.title, study.reference, labels.reflect, study.summary, labels.question, study.question,
    labels.practice, study.practice, labels.prayer, study.prayer,
  ];
}

export function courseText(locale: GuideLanguage) {
  const labels = studyLabels[locale];
  return [
    labels.course, labels.group,
    ...sessionIds.flatMap((id, index) => {
      const edition = scriptureLink(locale, id);
      return [
        labels.session + " " + localNumber(locale, index + 1),
        ...studyNarration(locale, id),
        labels.recap,
        absoluteUrl(studyPath(locale, id)),
        ...(edition ? [edition.url] : []),
        passages[id] + " · World English Bible",
        studyReading(id).map(verse => verse.number + " " + verse.text).join("\r\n"),
      ];
    }),
  ].join("\r\n\r\n") + "\r\n";
}
