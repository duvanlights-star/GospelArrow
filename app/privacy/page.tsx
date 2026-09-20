import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = { title: "Privacy", description: "Learn how GospelArrow handles account, community, and connected-service information." };

const sections = [
  ["Information we receive", "When you sign in, GospelArrow receives an account identifier and basic profile information supplied by the identity provider. If you choose to complete your profile, we store your display name, username, biography, ministry area, growth goal, profile image, and optional links."],
  ["Community content", "We store the talents, testimonies, images, YouTube video identifiers, Fellowship Chat messages, comments, reactions, reports, notifications, and moderation records that you submit or create. Reported or hidden content may remain in moderation history so the community can be protected from repeated abuse."],
  ["Connected services", "YouTube videos remain hosted and controlled by YouTube. Optional community-channel and voice-room links open Discord separately; Discord handles membership, messages, calls, microphone permissions, events, and moderation within its service. GospelArrow does not send your Supabase login token or Google credentials to Discord. These providers’ privacy policies, terms, and settings apply when you use them."],
  ["How we use information", "We use information to display your requested profile and posts, provide reactions and notifications, prevent spam, respond to reports, enforce community rules, and maintain the security of the service. We do not need to store your Google or Discord password."],
  ["Your choices", "You can edit or hide your profile, edit eligible comments, remove your own reactions, request an account review, and contact the site administrator about access, correction, or deletion requests. Some safety records may be retained when necessary to protect members."],
  ["Data retention and security", "GospelArrow uses Supabase for database and storage services and applies access controls, rate limits, moderation policies, and storage restrictions. Retention periods and administrator contact details should be documented before launch and applied consistently."],
] as const;

export default function PrivacyPage() {
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Your information</p>
    <h1 className="mt-2 text-3xl font-bold">Privacy notice</h1>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">This notice explains the information GospelArrow uses to provide community profiles, posts, reactions, comments, moderation, and connected-service links. Adapt the contact details and review this notice for the jurisdiction where GospelArrow operates before public launch.</p>
    <div className="mt-8 space-y-6 text-sm leading-7 text-[var(--text-secondary)]">
      {sections.map(([title, body]) => <section key={title}><h2 className="text-lg font-bold text-white">{title}</h2><p>{body}</p></section>)}
    </div>
  </article></AppShell>;
}
