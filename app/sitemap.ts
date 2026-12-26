import { allLessons } from "@/lib/courses/publication";
import { courseAlternates } from "@/lib/courses/alternates";
import { localeIds } from "@/lib/gospel/languages";
import { studyAlternates } from "@/lib/discipleship/course";
import { sessionIds } from "@/lib/discipleship/sessions";
import { guideAlternates } from "@/lib/gospel/publication";
import { weeks } from "@/lib/learn/weeks";
import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { quizzes, challenges } from "@/lib/learn/practice";
import { studies } from "@/lib/community/studies";
import { outreachActions, outreachPath } from "@/lib/community/outreach";
import { prayerSchedule } from "@/lib/community/events";
import { readingPlans } from "@/lib/learn/devotions";
import { absoluteUrl } from "@/lib/seo";

const staticRoutes = ["/", "/discover", "/today", "/learn/journey", "/learn/review", "/learn/reflections", "/learn/path", "/learn/plan", "/learn/quiz", "/learn/memorise", "/explore", "/churches/support", "/family", "/study-tools", "/churches/leadership", "/mentorship", "/churches/leaders", "/discipleship", "/churches", "/talents", "/testimonies", "/learn", "/community", "/community/groups", "/community/events", "/community/studies", "/community/outreach", "/learn/journeys", "/news", "/about", "/contact", "/faq", "/posting-guide", "/community-guidelines", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const { data: posts } = await supabase.from("posts").select("id,type,updated_at").in("type", ["talent", "testimony"]).eq("status", "approved").order("updated_at", { ascending: false }).limit(1000).retry(false);
  const routes: MetadataRoute.Sitemap = staticRoutes.map((path) => ({ url: absoluteUrl(path), changeFrequency: path === "/" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 }));
  const postRoutes: MetadataRoute.Sitemap = (posts ?? []).map((post) => ({ url: absoluteUrl(`/${post.type === "talent" ? "talents" : "testimonies"}/${post.id}`), lastModified: post.updated_at, changeFrequency: "weekly", priority: 0.6 }));
  const learnRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/learn?section=daily"), changeFrequency: "daily" },
    ...["plans", "figures", "messengers", "quizzes", "challenges"].map(section => ({ url: absoluteUrl(`/learn?section=${section}`) })),
    // This Next.js version inserts the URL directly into <loc> without XML escaping.
    { url: absoluteUrl("/learn/encouragement"), changeFrequency: "daily" },
    { url: absoluteUrl("/learn/week"), changeFrequency: "weekly" },
    { url: absoluteUrl("/community/encourage"), changeFrequency: "daily" },
    ...weeks.map(week => ({ url: absoluteUrl("/learn/week?guide=" + week.slug) })),
    ...studies.map(item => ({ url: absoluteUrl("/community/studies?group=" + item.slug) })),
    ...outreachActions.map(item => ({ url: absoluteUrl(outreachPath(item.slug)) })),
    ...prayerSchedule.flatMap(({ group }) => [
      { url: absoluteUrl(`/community/groups?group=${group}`) },
      { url: absoluteUrl(`/learn/journeys?journey=${group}`) },
    ]),
    ...quizzes.map(item => ({ url: absoluteUrl(`/learn?section=quizzes&quiz=${item.slug}`).replaceAll("&", "&amp;") })),
    ...challenges.map(item => ({ url: absoluteUrl(`/learn?section=challenges&challenge=${item.slug}`).replaceAll("&", "&amp;") })),
    ...readingPlans.map(plan => ({ url: absoluteUrl(`/learn?section=plans&plan=${plan.slug}&day=1`).replaceAll("&", "&amp;") })),
  ];
  const guideRoutes = Object.values(guideAlternates).map(url => ({ url, alternates: { languages: guideAlternates } }));
  const studyRoutes = sessionIds.flatMap(id => {
    const languages = studyAlternates(id);
    return localeIds.map(locale => ({ url: languages[locale], alternates: { languages } }));
  });
  const courseRoutes = [
    courseAlternates(), ...allLessons().map(({ course, lesson }) => courseAlternates({ course, lesson: Number(lesson) })),
  ].flatMap(languages => localeIds.map(locale => ({ url: languages[locale], alternates: { languages } })));
  return [...routes, ...courseRoutes, ...guideRoutes, ...studyRoutes, ...learnRoutes, ...postRoutes];
}
