import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { loadSitePublicInfo } from "@/lib/site-public-info-server";
import { hasPublicOperatorDetails } from "@/lib/site-public-info";

export const metadata: Metadata = { title: "Privacy", description: "Learn how GospelArrow handles account, community, and connected-service information." };

const sections = [
  ["Information we receive", "When you sign in, GospelArrow receives an account identifier and basic profile information supplied by the identity provider. If you choose to complete your profile, we store your display name, username, biography, ministry area, growth goal, profile image, and optional links."],
  ["Community content", "We store the talents, testimonies, images, YouTube video identifiers, Fellowship Chat messages, comments, reactions, reports, notifications, and moderation records that you submit or create. Reported or hidden content may remain in moderation history so the community can be protected from repeated abuse."],
  ["Connected services", "YouTube videos remain hosted and controlled by YouTube. Optional community-channel and voice-room links open Discord separately; Discord handles membership, messages, calls, microphone permissions, events, and moderation within its service. GospelArrow does not send your Supabase login token or Google credentials to Discord. These providers’ privacy policies, terms, and settings apply when you use them."],
  ["How we use information", "We use information to display your requested profile and posts, provide reactions and notifications, prevent spam, respond to reports, enforce community rules, and maintain the security of the service. We do not need to store your Google or Discord password."],
  ["Your choices", "You can edit or hide your profile, edit eligible comments, remove your own reactions, request an account review, and contact the site administrator about access, correction, or deletion requests. Some safety records may be retained when necessary to protect members."],
  ["Storage and security", "GospelArrow uses Supabase for database and storage services and applies access controls, rate limits, moderation policies, and storage restrictions. No online service can guarantee complete security. Do not post passwords or sensitive personal information."],
] as const;

export default async function PrivacyPage() {
  const { info } = await loadSitePublicInfo();
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Your information</p>
    <h1 className="mt-2 text-3xl font-bold">Privacy notice</h1>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">This notice explains the information GospelArrow uses to provide community profiles, posts, reactions, comments, moderation, and connected-service links.</p>
    {(!hasPublicOperatorDetails(info) || !info.retention_notice) && <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm leading-7 text-amber-100">This notice is incomplete: the site operator has not yet provided all operator, contact, or retention details.</p>}
    <div className="mt-8 space-y-6 text-sm leading-7 text-[var(--text-secondary)]">
      <section><h2 className="text-lg font-bold text-white">Who operates GospelArrow</h2><p>{info.operator_name || "The operator name has not yet been provided."}{info.operator_country && ` Country of operation: ${info.operator_country}.`}</p><p className="mt-2">{info.contact_email ? <>For privacy requests, email <a href={`mailto:${info.contact_email}`} className="break-all font-semibold text-[var(--accent-hover)] underline underline-offset-4">{info.contact_email}</a>.</> : "A public contact email has not yet been provided."}</p><Link href="/contact" className="mt-2 inline-block font-semibold text-[var(--accent-hover)] underline underline-offset-4">Contact and reporting options</Link></section>
      {sections.map(([title, body]) => <section key={title}><h2 className="text-lg font-bold text-white">{title}</h2><p>{body}</p></section>)}
      <section><h2 className="text-lg font-bold text-white">Data retention</h2><p className="whitespace-pre-line">{info.retention_notice || "The site operator has not yet published the retention periods or criteria used for community and account records."}</p></section>
    </div>
  </article></AppShell>;
}
