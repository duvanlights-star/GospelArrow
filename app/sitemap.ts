import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { readingPlans } from "@/lib/learn/devotions";
import { absoluteUrl } from "@/lib/seo";

const staticRoutes = ["/", "/discover", "/talents", "/testimonies", "/learn", "/community", "/news", "/about", "/contact", "/faq", "/posting-guide", "/community-guidelines", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const { data: posts } = await supabase.from("posts").select("id,type,updated_at").in("type", ["talent", "testimony"]).eq("status", "approved").order("updated_at", { ascending: false }).limit(1000).retry(false);
  const routes: MetadataRoute.Sitemap = staticRoutes.map((path) => ({ url: absoluteUrl(path), changeFrequency: path === "/" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 }));
  const postRoutes: MetadataRoute.Sitemap = (posts ?? []).map((post) => ({ url: absoluteUrl(`/${post.type === "talent" ? "talents" : "testimonies"}/${post.id}`), lastModified: post.updated_at, changeFrequency: "weekly", priority: 0.6 }));
  const learnRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/learn?section=daily"), changeFrequency: "daily" },
    ...["plans", "figures", "messengers"].map(section => ({ url: absoluteUrl(`/learn?section=${section}`) })),
    // This Next.js version inserts the URL directly into <loc> without XML escaping.
    ...readingPlans.map(plan => ({ url: absoluteUrl(`/learn?section=plans&plan=${plan.slug}&day=1`).replaceAll("&", "&amp;") })),
  ];
  return [...routes, ...learnRoutes, ...postRoutes];
}
