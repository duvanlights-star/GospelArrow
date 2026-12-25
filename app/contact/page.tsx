import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { loadSitePublicInfo } from "@/lib/site-public-info-server";

export const metadata: Metadata = {
  title: "Contact and help",
  description: "Get help with sign-in, submission reviews, privacy and reporting community concerns on GospelArrow.",
};

const helpTopics = [
  {
    title: "Trouble signing in?",
    body: "Choose the same Google account you used when you first joined GospelArrow. You can still read public posts and Bible lessons while signed out.",
    href: "/faq#sign-in", label: "Get sign-in help",
  },
  {
    title: "Waiting for a post?",
    body: "Check whether your talent or testimony is still in review. If a moderator has asked for changes, you can read the feedback and resubmit it.",
    href: "/my-submissions", label: "Check my submissions",
  },
  {
    title: "Report a concern",
    body: "Sign in and choose Report on the post, comment or Fellowship Chat message. Your report goes privately to the moderation team.",
    href: "/community-guidelines", label: "Read community guidelines",
  },
  {
    title: "Account and privacy",
    body: "Change who can see your profile or update what you share. If your account is restricted, check your profile for appeal options.",
    href: "/profile", label: "Manage my profile",
  },
] as const;

const linkStyle = "font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white";

export default async function ContactPage() {
  const { info, available } = await loadSitePublicInfo();
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Here to help</p>
    <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Contact GospelArrow</h1>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">
      Find the right place to get help. Keep passwords, sign-in codes and personal details out of public posts and chat.
    </p>
    <div className="mt-7 grid gap-4 sm:grid-cols-2">
      {helpTopics.map(({ title, body, href, label }) => (
        <section key={href} className="flex flex-col rounded-2xl border border-white/10 bg-[var(--bg-secondary)] px-5 pt-5 pb-3 text-sm">
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="mt-2 mb-2 flex-1 leading-6 text-[var(--text-secondary)]">{body}</p>
          <Link className={`inline-flex min-h-11 items-center self-start ${linkStyle}`} href={href}>{label}</Link>
        </section>
      ))}
    </div>
    <section className="mt-6 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-glow)] p-5 text-sm leading-7 text-[var(--text-secondary)]">
      <h2 className="text-lg font-bold text-white">Direct contact</h2>
      {!available ? (
        <p className="mt-2" role="status">Contact information could not be loaded. <a className={linkStyle} href="/contact">Try again</a></p>
      ) : info.contact_email ? (
        <p className="mt-2">For website questions or requests to access, correct or delete your data, email <a className={`break-all ${linkStyle}`} href={`mailto:${info.contact_email}`}>{info.contact_email}</a>.</p>
      ) : (
        <p className="mt-2">GospelArrow currently has no public support email. You can still report content and check account appeals through the options above.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/faq" className={linkStyle}>Frequently asked questions</Link>
        <Link href="/privacy" className={linkStyle}>Privacy notice</Link>
      </div>
    </section>
  </article></AppShell>;
}
