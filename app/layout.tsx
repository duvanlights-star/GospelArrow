import type { Metadata } from "next";
import "./globals.css";
import { AccessibilityProvider } from "@/components/layout/Accessibility";
import { absoluteUrl, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    default: "GospelArrow — Discover and Share Your Gift",
    template: "GospelArrow — %s",
  },
  metadataBase: new URL(siteUrl),
  description: "A community for believers to discover talents, share testimonies, and connect in fellowship.",
  applicationName: "GospelArrow",
  openGraph: {
    title: "GospelArrow — Discover and Share Your Gift",
    description: "Discover gifts, share testimonies, learn Scripture, and connect in fellowship.",
    type: "website",
    url: absoluteUrl("/"),
    images: [{ url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, alt: "GospelArrow — Discover and Share Your Gift" }],
  },
  twitter: { card: "summary_large_image", title: "GospelArrow — Discover and Share Your Gift", description: "Discover gifts, share testimonies, learn Scripture, and connect in fellowship.", images: [absoluteUrl("/opengraph-image")] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <div className="p-5 text-lg text-[var(--cream)]">JavaScript is off. <a className="underline" href="/learn/offline">Open today’s full Bible study in plain text</a>.</div>
        </noscript>
        <AccessibilityProvider>{children}</AccessibilityProvider></body>
    </html>
  );
}
