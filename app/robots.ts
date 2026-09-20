import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/settings", "/profile", "/submit", "/login", "/my-submissions", "/auth", "/api"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
