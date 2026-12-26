import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getPassage } from "@/lib/learn/readings";
import { guides } from "./guides";
import { guidePath, languages, localeIds, type GuideLanguage } from "./languages";

export const guideAlternates = {
  "x-default": absoluteUrl("/gospel"),
  ...Object.fromEntries(localeIds.map(id => [id, absoluteUrl(guidePath(id))])),
};

export function guideMetadata(id?: GuideLanguage): Metadata {
  const title = id ? guides[id].title : "The Gospel in six languages";
  const description = id ? guides[id].intro : "Meet Jesus in English, Spanish, Portuguese, French, Swahili or Arabic. Read a short guide, listen on a supported device or save a copy offline.";
  const url = absoluteUrl(id ? guidePath(id) : "/gospel");
  const images = [{ url: absoluteUrl("/valley-at-dawn.webp"), alt: "" }];
  return {
    title, description,
    alternates: { canonical: url, languages: guideAlternates },
    openGraph: { type: "website", title, description, url, images, siteName: "GospelArrow", locale: languages[id ?? "en"].region },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function guideSections(id: GuideLanguage) {
  return guides[id].sections.map(section => {
    const verses = getPassage(section.passage);
    if (!verses?.length) throw new Error("Missing Gospel reading " + section.passage);
    return { ...section, verses };
  });
}

// Keep the narration in the chosen language even when the Bible excerpts are English.
export function narration(id: GuideLanguage) {
  const guide = guides[id];
  return [
    guide.title, guide.intro,
    ...guide.sections.flatMap(section => [section.title, section.body]),
    guide.prayerTitle, guide.prayer, guide.nextTitle, guide.next,
  ];
}

export function offlineGuide(id: GuideLanguage) {
  const guide = guides[id];
  const sections = guideSections(id);
  return [
    guide.title, guide.intro, languages[id].about,
    ...sections.flatMap(section => [section.title, section.body, section.reference]),
    guide.prayerTitle, guide.prayer, guide.nextTitle, guide.next,
    "GospelArrow", absoluteUrl(guidePath(id)),
    "World English Bible",
    ...sections.flatMap(section => [
      section.passage,
      section.verses.map(verse => verse.number + " " + verse.text).join("\r\n"),
    ]),
  ].join("\r\n\r\n") + "\r\n";
}
