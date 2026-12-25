import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { loadSitePublicInfo } from "@/lib/site-public-info-server";

export const metadata: Metadata = { title: "Contact", description: "Contact GospelArrow about the community, your account, or your information." };

export default async function ContactPage() {
  const { info } = await loadSitePublicInfo();
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Here to help</p>
    <h1 className="mt-2 text-3xl font-bold">Contact GospelArrow</h1>
    <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">For questions about the website, account access, or your personal information, use the contact details below. Do not include passwords, sign-in codes, or other sensitive credentials.</p>
    <section className="mt-7 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6">
      <h2 className="text-lg font-bold">Site contact</h2>
      {info.contact_email ? <a href={`mailto:${info.contact_email}`} className="mt-3 inline-block break-all text-lg font-semibold text-[var(--accent-hover)] underline underline-offset-4">{info.contact_email}</a> : <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">A public contact email has not been provided yet. This page cannot currently send a message to the site operator.</p>}
      {(info.operator_name || info.operator_country) && <dl className="mt-5 space-y-3 text-sm">{info.operator_name && <div><dt className="text-[var(--text-muted)]">Operated by</dt><dd className="mt-1 font-semibold">{info.operator_name}</dd></div>}{info.operator_country && <div><dt className="text-[var(--text-muted)]">Country of operation</dt><dd className="mt-1">{info.operator_country}</dd></div>}</dl>}
    </section>
    <div className="mt-8 grid gap-6 sm:grid-cols-2">
      <section><h2 className="text-lg font-bold">Report a community concern</h2><p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Use the report action on the relevant post, comment, or Fellowship Chat message to send it to the moderation queue.</p><Link href="/community-guidelines" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)] underline underline-offset-4">Read the community guidelines</Link></section>
      <section><h2 className="text-lg font-bold">Account and privacy requests</h2><p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">For account restrictions, check your profile for the available appeal options. For information access, correction, or deletion, contact the site operator using the email above when available.</p><Link href="/privacy" className="mt-3 inline-block text-sm font-semibold text-[var(--accent-hover)] underline underline-offset-4">Read the privacy notice</Link></section>
    </div>
  </article></AppShell>;
}
