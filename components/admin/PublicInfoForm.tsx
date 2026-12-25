"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasPublicOperatorDetails, isPublicContactEmail, publicInfoColumns, type SitePublicInfo } from "@/lib/site-public-info";

export type FeatureChoice = { id: string; title: string; type: string; status: string };
type SaveStatus = { error: boolean; text: string } | null;
const inputClass = "mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2.5 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-60";

export function PublicInfoForm({ initialInfo, available, initialFeaturedPost }: {
  initialInfo: SitePublicInfo; available: boolean; initialFeaturedPost: FeatureChoice | null;
}) {
  const [info, setInfo] = useState(initialInfo);
  const [savedInfo, setSavedInfo] = useState(initialInfo);
  const [infoSaving, setInfoSaving] = useState(false);
  const [infoStatus, setInfoStatus] = useState<SaveStatus>(null);
  const [selectedPost, setSelectedPost] = useState(initialFeaturedPost);
  const [selectedId, setSelectedId] = useState(initialInfo.featured_post_id);
  const [featureSaving, setFeatureSaving] = useState(false);
  const [featureStatus, setFeatureStatus] = useState<SaveStatus>(null);
  const [query, setQuery] = useState("");
  const [choices, setChoices] = useState<FeatureChoice[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    if (!available) return;
    let active = true;
    setSearchLoading(true);
    setSearchError("");
    const timer = window.setTimeout(async () => {
      try {
        let request = createClient().from("posts").select("id,title,type,status").eq("status", "approved")
          .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(20);
        const literalQuery = query.trim().replace(/[\\%_]/g, "\\$&");
        if (literalQuery) request = request.ilike("title", `%${literalQuery}%`);
        const { data, error } = await request;
        if (!active) return;
        setChoices(error ? [] : ((data as FeatureChoice[] | null) ?? []));
        if (error) setSearchError("Approved posts could not be loaded. Try searching again or refresh the page.");
      } catch {
        if (active) { setChoices([]); setSearchError("Approved posts could not be loaded. Please try again."); }
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [available, query]);

  async function saveInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = {
      contact_email: info.contact_email.trim(), operator_name: info.operator_name.trim(),
      operator_country: info.operator_country.trim(), retention_notice: info.retention_notice.trim(),
    };
    if (fields.contact_email && !isPublicContactEmail(fields.contact_email)) {
      setInfoStatus({ error: true, text: "Enter a standard email address, without spaces or URL parameters." }); return;
    }
    if (fields.operator_name.length > 120 || fields.operator_country.length > 80 || fields.retention_notice.length > 3000) {
      setInfoStatus({ error: true, text: "One or more fields exceed their length limit." }); return;
    }
    setInfoSaving(true); setInfoStatus(null);
    try {
      const { data, error } = await createClient().from("site_public_info").update(fields).eq("id", 1).select(publicInfoColumns).maybeSingle();
      if (error || !data) {
        setInfoStatus({ error: true, text: "Public details were not saved. Check your active administrator access and the database migration, then try again." });
      } else {
        setInfo((current) => ({ ...current, ...fields }));
        setSavedInfo((current) => ({ ...current, ...fields }));
        setInfoStatus({ error: false, text: "Public details saved. They appear on Contact and Privacy." });
      }
    } catch {
      setInfoStatus({ error: true, text: "Could not confirm the save. Refresh to check the saved details before retrying." });
    } finally { setInfoSaving(false); }
  }

  async function saveFeature(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeatureSaving(true); setFeatureStatus(null);
    try {
      const { data, error } = await createClient().from("site_public_info").update({ featured_post_id: selectedId })
        .eq("id", 1).select("featured_post_id").maybeSingle();
      if (error || !data) {
        setFeatureStatus({ error: true, text: "The selection was not saved. Only an approved post can be featured; check your administrator access and refresh the list." });
      } else {
        setFeatureStatus({ error: false, text: selectedId ? "Homepage feature saved. The post remains in its usual community listing." : "Homepage spotlight cleared. No post has been hidden or removed." });
      }
    } catch {
      setFeatureStatus({ error: true, text: "Could not confirm the save. Refresh to check the current feature before retrying." });
    } finally { setFeatureSaving(false); }
  }

  return <div className="mt-8 max-w-3xl space-y-8">
    {!available && <p role="alert" className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">Public-information settings could not be loaded. If this is a new installation, back up the database and run <code>supabase/public-info-and-featured.sql</code> after the previous migrations, then refresh. If it is already installed, check the connection and administrator access. Saving is disabled until the settings are available.</p>}
    <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
      <h2 className="text-xl font-bold">Public information</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Give visitors a real way to contact GospelArrow. Everything entered here is public; use a dedicated contact address, not a private personal inbox.</p>
      <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">Before wider promotion, have Privacy and Terms reviewed for your jurisdiction, including lawful basis, service providers, transfers, retention, and request or complaint procedures. These fields do not replace that review.</p>
      {(!hasPublicOperatorDetails(savedInfo) || !savedInfo.retention_notice) && <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm leading-6 text-amber-100">Your public information is incomplete. Add the operator, country, contact email, and your actual data-retention practices. Privacy and Terms still need a review for where you operate; saving these details is not legal approval.</p>}
      <form onSubmit={saveInfo} className="mt-6">
        <fieldset disabled={!available || infoSaving} className="space-y-5">
          <legend className="sr-only">Public contact and privacy details</legend>
          <label className="block text-sm font-semibold" htmlFor="public-contact-email">Public contact email<input id="public-contact-email" type="email" autoComplete="email" maxLength={254} value={info.contact_email} onChange={(event) => setInfo({ ...info, contact_email: event.target.value })} className={inputClass} /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold" htmlFor="public-operator-name">Operator name or organisation<input id="public-operator-name" autoComplete="organization" maxLength={120} value={info.operator_name} onChange={(event) => setInfo({ ...info, operator_name: event.target.value })} className={inputClass} /></label>
            <label className="block text-sm font-semibold" htmlFor="public-operator-country">Country of operation<input id="public-operator-country" autoComplete="country-name" maxLength={80} value={info.operator_country} onChange={(event) => setInfo({ ...info, operator_country: event.target.value })} className={inputClass} /></label>
          </div>
          <div><label className="block text-sm font-semibold" htmlFor="public-retention">Data-retention explanation</label><p id="public-retention-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">Describe how long you actually keep profiles, posts, chat, reports, and backups, or the criteria you use. Include how deletion requests are handled. This text does not schedule deletion or change how the database stores information.</p><textarea id="public-retention" aria-describedby="public-retention-help" rows={6} maxLength={3000} value={info.retention_notice} onChange={(event) => setInfo({ ...info, retention_notice: event.target.value })} className={inputClass} /><p className="mt-1 text-xs text-[var(--text-muted)]">{info.retention_notice.length}/3000 characters</p></div>
          <button type="submit" className="rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black disabled:opacity-60">{infoSaving ? "Saving…" : "Save public details"}</button>
        </fieldset>
        {infoStatus && <p role={infoStatus.error ? "alert" : "status"} className={`mt-4 text-sm ${infoStatus.error ? "text-red-300" : "text-emerald-300"}`}>{infoStatus.text}</p>}
      </form>
    </section>
    <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
      <h2 className="text-xl font-bold">Homepage spotlight</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Choose one approved talent or testimony to feature. This is a spotlight only: it never changes approval, edits content, or removes posts from their listings.</p>
      <form onSubmit={saveFeature} className="mt-6">
        <fieldset disabled={!available || featureSaving}>
          <legend className="sr-only">Select an approved post for the homepage</legend>
          <div className="rounded-xl border border-white/10 bg-black/15 p-4 text-sm"><p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Selected for next save</p><p className="mt-2 font-semibold">{selectedId ? selectedPost?.title ?? "Previously selected post" : "No featured post"}</p>{selectedId && selectedPost?.status !== "approved" && <p className="mt-2 text-amber-200">This post is unavailable or no longer approved. It will not appear in the public spotlight. Choose another post or clear the selection.</p>}<button type="button" onClick={() => { setSelectedId(null); setSelectedPost(null); setFeatureStatus(null); }} className="mt-3 text-sm font-semibold text-[var(--accent-hover)] underline underline-offset-4">Use no featured post</button></div>
          <label className="mt-5 block text-sm font-semibold" htmlFor="feature-search">Find an approved post by title<input id="feature-search" type="search" maxLength={120} value={query} onChange={(event) => setQuery(event.target.value)} className={inputClass} aria-describedby="feature-search-help" /></label>
          <p id="feature-search-help" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">Showing up to 20 recent matches, including talents and testimonies. Search for an older post by its title.</p>
          <div aria-live="polite" className="mt-4 text-sm text-[var(--text-secondary)]">{!available ? "Post selection is unavailable until settings load." : searchLoading ? "Loading approved posts…" : searchError || (choices.length === 0 ? "No approved posts match this title." : `${choices.length} approved posts available.`)}</div>
          {available && !searchLoading && !searchError && <div className="mt-3 max-h-80 space-y-2 overflow-y-auto rounded-lg">{choices.map((post) => <label key={post.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${selectedId === post.id ? "border-[var(--accent)]/50 bg-[var(--accent-glow)]" : "border-white/10 bg-black/10"}`}><input type="radio" name="homepage-feature" value={post.id} checked={selectedId === post.id} onChange={() => { setSelectedId(post.id); setSelectedPost(post); setFeatureStatus(null); }} className="mt-1 accent-[var(--accent)]" /><span><span className="block font-semibold">{post.title}</span><span className="mt-1 block text-xs capitalize text-[var(--text-muted)]">{post.type} · Approved</span></span></label>)}</div>}
          <button type="submit" className="mt-5 rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black disabled:opacity-60">{featureSaving ? "Saving…" : "Save homepage spotlight"}</button>
        </fieldset>
        {featureStatus && <p role={featureStatus.error ? "alert" : "status"} className={`mt-4 text-sm ${featureStatus.error ? "text-red-300" : "text-emerald-300"}`}>{featureStatus.text}</p>}
      </form>
    </section>
  </div>;
}
