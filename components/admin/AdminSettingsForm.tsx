"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type Settings = { require_post_approval: boolean; comments_enabled: boolean; reactions_enabled: boolean; image_uploads_enabled: boolean; discord_announcements_enabled: boolean; news_feed_enabled: boolean };
const defaults: Settings = { require_post_approval: true, comments_enabled: true, reactions_enabled: true, image_uploads_enabled: true, discord_announcements_enabled: false, news_feed_enabled: true };
const items: [keyof Settings, string, string][] = [["require_post_approval", "Review new posts before publishing", "New talent and testimony posts remain pending until approved."], ["comments_enabled", "Enable comments", "Allow signed-in members to comment on approved posts."], ["reactions_enabled", "Enable Like and Pray reactions", "Show community responses on approved posts."], ["image_uploads_enabled", "Enable image uploads", "Allow authors to add an optional image to a story."], ["discord_announcements_enabled", "Announce approved posts in Discord", "Requires a Discord webhook before it can send notifications."], ["news_feed_enabled", "Show Christian News Feed", "Keep the News Feed visible while sources are configured."]];

export function AdminSettingsForm() {
  const [settings, setSettings] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    createClient().from("site_settings").select("require_post_approval,comments_enabled,reactions_enabled,image_uploads_enabled,discord_announcements_enabled,news_feed_enabled").eq("id", 1).single().then(({ data, error }) => {
      if (data) setSettings(data);
      if (error) setLoadError(error.message);
      setLoading(false);
    });
  }, []);

  function toggle(key: keyof Settings) {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
  }

  async function save() {
    setSaving(true);
    setMessage("");
    const { error } = await createClient().from("site_settings").update({ ...settings, updated_at: new Date().toISOString() }).eq("id", 1);
    setSaving(false);
    setMessage(error ? error.message : "Settings saved successfully.");
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-[var(--text-secondary)]"><Spinner label="Loading settings" /> Loading settings...</div>;

  return <div className="max-w-3xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
    <div className="mb-6 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-glow)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
      These switches control the behavior of the GospelArrow website. Fellowship Chat runs here; YouTube videos and linked Discord rooms remain hosted by those separate services. Discord announcements require a configured webhook. Run <span className="font-semibold text-[var(--accent-hover)]">supabase/site-settings-enforcement.sql</span> once so the database enforces the same choices for direct API requests.
    </div>
    {loadError && <p role="alert" className="mb-5 rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">Could not load saved settings: {loadError}. Run <span className="font-semibold">supabase/site-settings.sql</span> in the Supabase SQL Editor, then refresh.</p>}
    <div className="space-y-3">{items.map(([key, title, description]) => <div key={key} className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/10 p-4"><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm leading-5 text-[var(--text-secondary)]">{description}</p></div><button type="button" role="switch" aria-checked={settings[key]} onClick={() => toggle(key)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${settings[key] ? "bg-[var(--accent)]" : "bg-white/15"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${settings[key] ? "left-6" : "left-1"}`} /></button></div>)}</div>
    <div className="mt-6 flex flex-wrap items-center gap-4"><button type="button" onClick={save} disabled={saving || Boolean(loadError)} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black disabled:opacity-60">{saving ? <><Spinner label="Saving settings" /> Saving...</> : "Save settings"}</button>{message && <p role="status" className={`text-sm ${message.includes("successfully") ? "text-emerald-300" : "text-red-300"}`}>{message}</p>}</div>
  </div>;
}
