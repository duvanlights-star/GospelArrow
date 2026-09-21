"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";

type NewsSource = {
  id: string;
  name: string;
  feed_url: string;
  enabled: boolean;
  updated_at: string;
};

type StoryStatus = "draft" | "published" | "archived";
type NewsStory = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  category: string;
  image_url: string | null;
  status: StoryStatus;
  featured: boolean;
  published_at: string;
  updated_at: string;
};

type SourceDraft = { name: string; feed_url: string; enabled: boolean };
type StoryDraft = Omit<NewsStory, "id" | "updated_at" | "published_at"> & { published_at: string };

const emptySource: SourceDraft = { name: "", feed_url: "", enabled: true };

function localDateTime(iso = new Date().toISOString()) {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function freshStory(): StoryDraft {
  return {
    title: "",
    summary: "",
    source: "",
    url: "",
    category: "Christian News Feed",
    image_url: "",
    status: "draft",
    featured: false,
    published_at: localDateTime(),
  };
}

function requireHttps(value: string, label: string, optional = false) {
  if (optional && !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:") throw new Error();
    return url.toString();
  } catch {
    throw new Error(`${label} must be a complete HTTPS address.`);
  }
}

function isMissingMigration(error: { code?: string; message?: string } | null) {
  return Boolean(error && (error.code === "PGRST205" || /news_sources|news_stories|manage_news/i.test(error.message ?? "")));
}

export function NewsFeedManager({ isAdmin, currentUserId }: { isAdmin: boolean; currentUserId: string }) {
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [stories, setStories] = useState<NewsStory[]>([]);
  const [sourceDraft, setSourceDraft] = useState<SourceDraft>(emptySource);
  const [storyDraft, setStoryDraft] = useState<StoryDraft>(freshStory);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [pendingSourceDeleteId, setPendingSourceDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [available, setAvailable] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const [storyResult, sourceResult] = await Promise.all([
      supabase.from("news_stories").select("id,title,summary,source,url,category,image_url,status,featured,published_at,updated_at").order("updated_at", { ascending: false }),
      isAdmin
        ? supabase.from("news_sources").select("id,name,feed_url,enabled,updated_at").order("name")
        : Promise.resolve({ data: [] as NewsSource[], error: null }),
    ]);
    const migrationMissing = isMissingMigration(storyResult.error) || isMissingMigration(sourceResult.error);
    setAvailable(!migrationMissing);
    if (!migrationMissing && (storyResult.error || sourceResult.error)) setMessage(storyResult.error?.message ?? sourceResult.error?.message ?? "The News Feed could not be loaded.");
    setStories((storyResult.data as NewsStory[] | null) ?? []);
    setSources((sourceResult.data as NewsSource[] | null) ?? []);
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => { void load(); }, [load]);

  function resetSource() {
    setEditingSourceId(null);
    setSourceDraft(emptySource);
  }

  function resetStory() {
    setEditingStoryId(null);
    setStoryDraft(freshStory());
  }

  async function saveSource(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const wasEditing = Boolean(editingSourceId);
      const feed_url = requireHttps(sourceDraft.feed_url, "Feed URL");
      const payload = { name: sourceDraft.name.trim(), feed_url, enabled: sourceDraft.enabled, updated_by: currentUserId };
      const supabase = createClient();
      const result = editingSourceId
        ? await supabase.from("news_sources").update(payload).eq("id", editingSourceId).select("id").maybeSingle()
        : await supabase.from("news_sources").insert({ ...payload, created_by: currentUserId }).select("id").maybeSingle();
      if (result.error) throw new Error(result.error.message);
      if (!result.data) throw new Error("The source change was not confirmed. Please refresh and try again.");
      resetSource();
      await load();
      setMessage(wasEditing ? "News source updated." : "News source added.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The source could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleSource(item: NewsSource) {
    setSaving(true);
    setMessage("");
    const { data, error } = await createClient().from("news_sources").update({ enabled: !item.enabled, updated_by: currentUserId }).eq("id", item.id).select("id").maybeSingle();
    setSaving(false);
    if (error || !data) return setMessage(error?.message ?? "The source change was not confirmed.");
    await load();
  }

  async function removeSource(item: NewsSource) {
    setSaving(true);
    setMessage("");
    const { data, error } = await createClient().from("news_sources").delete().eq("id", item.id).select("id").maybeSingle();
    setSaving(false);
    if (error || !data) return setMessage(error?.message ?? "The source removal was not confirmed.");
    setPendingSourceDeleteId(null);
    if (editingSourceId === item.id) resetSource();
    await load();
  }

  async function saveStory(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const wasEditing = Boolean(editingStoryId);
      const savedStatus = storyDraft.status;
      const url = requireHttps(storyDraft.url, "Story URL");
      const image_url = requireHttps(storyDraft.image_url ?? "", "Image URL", true);
      const payload = {
        title: storyDraft.title.trim(),
        summary: storyDraft.summary.trim(),
        source: storyDraft.source.trim(),
        url,
        category: storyDraft.category.trim(),
        image_url,
        status: storyDraft.status,
        featured: storyDraft.featured,
        published_at: new Date(storyDraft.published_at).toISOString(),
        updated_by: currentUserId,
      };
      const supabase = createClient();
      const result = editingStoryId
        ? await supabase.from("news_stories").update(payload).eq("id", editingStoryId).select("id").maybeSingle()
        : await supabase.from("news_stories").insert({ ...payload, created_by: currentUserId }).select("id").maybeSingle();
      if (result.error) throw new Error(result.error.message);
      if (!result.data) throw new Error("The story change was not confirmed. Please refresh and try again.");
      resetStory();
      await load();
      setMessage(wasEditing ? "Story updated." : savedStatus === "published" ? "Story published." : "Story draft saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The story could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function setStoryStatus(item: NewsStory, status: StoryStatus) {
    setSaving(true);
    setMessage("");
    const { data, error } = await createClient().from("news_stories").update({ status, updated_by: currentUserId }).eq("id", item.id).select("id").maybeSingle();
    setSaving(false);
    if (error || !data) return setMessage(error?.message ?? "The story change was not confirmed.");
    if (editingStoryId === item.id && status === "archived") resetStory();
    await load();
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-sm text-[var(--text-secondary)]"><Spinner label="Loading News Feed manager" /> Loading News Feed manager...</div>;

  if (!available) return <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-6"><h3 className="font-bold text-amber-100">One database update is required</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-amber-100/80">Run <code className="rounded bg-black/20 px-1.5 py-0.5">supabase/news-feed-management.sql</code> once in the Supabase SQL Editor, then refresh this page. It adds News Feed sources, manual story drafts, and the separate moderator permission without changing existing posts.</p><button type="button" onClick={() => void load()} className="mt-4 rounded-lg border border-amber-200/30 px-4 py-2 text-sm font-bold text-amber-100">Check again</button></div>;

  return <div className="space-y-8">
    {message && <p role="status" className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-[var(--text-secondary)]">{message}</p>}

    {isAdmin && <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Automatic reporting</p><h3 className="mt-1 text-xl font-bold">RSS and Atom sources</h3><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">Add trusted publisher feeds once. Enabled sources are checked automatically; no Vercel redeploy is needed.</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-muted)]">{sources.filter((item) => item.enabled).length} active</span></div>
      <form onSubmit={saveSource} className="mt-5 grid gap-3 rounded-xl border border-white/[0.07] bg-black/10 p-4 md:grid-cols-[minmax(10rem,0.6fr)_minmax(16rem,1.4fr)_auto]">
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Publisher name<input required minLength={2} maxLength={100} value={sourceDraft.name} onChange={(event) => setSourceDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Example News" className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)]" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">RSS or Atom feed URL<input required type="url" inputMode="url" value={sourceDraft.feed_url} onChange={(event) => setSourceDraft((current) => ({ ...current, feed_url: event.target.value }))} placeholder="https://publisher.com/feed" className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)]" /></label>
        <div className="flex items-end gap-2"><button disabled={saving} className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black disabled:opacity-50">{editingSourceId ? "Save source" : "Add source"}</button>{editingSourceId && <button type="button" onClick={resetSource} className="rounded-lg border border-white/10 px-3 py-2.5 text-sm text-[var(--text-secondary)]">Cancel</button>}</div>
        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] md:col-span-3"><input type="checkbox" checked={sourceDraft.enabled} onChange={(event) => setSourceDraft((current) => ({ ...current, enabled: event.target.checked }))} className="accent-[var(--accent)]" /> Start using this source immediately</label>
      </form>
      <div className="mt-4 divide-y divide-white/[0.07]">{sources.length === 0 ? <p className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-muted)]">No database sources yet. Add your first trusted feed above.</p> : sources.map((item) => <article key={item.id} className="py-4 first:pt-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex items-center gap-2"><h4 className="font-semibold">{item.name}</h4><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${item.enabled ? "bg-emerald-400/10 text-emerald-300" : "bg-white/5 text-[var(--text-muted)]"}`}>{item.enabled ? "Enabled" : "Paused"}</span></div><a href={item.feed_url} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-xs text-[var(--text-muted)] hover:text-white">{item.feed_url} ↗</a></div><div className="flex shrink-0 flex-wrap gap-2"><button type="button" disabled={saving} onClick={() => { setEditingSourceId(item.id); setSourceDraft({ name: item.name, feed_url: item.feed_url, enabled: item.enabled }); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">Edit</button><button type="button" disabled={saving} onClick={() => void toggleSource(item)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">{item.enabled ? "Pause" : "Enable"}</button><button type="button" disabled={saving} onClick={() => setPendingSourceDeleteId(item.id)} className="rounded-lg border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-300">Remove</button></div></div>
        {pendingSourceDeleteId === item.id && <div role="alertdialog" aria-label={`Confirm removal of ${item.name}`} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-400/10 p-3"><p className="text-sm text-red-100">Remove <strong>{item.name}</strong>? Its automatic stories will disappear on the next refresh.</p><div className="flex gap-2"><button type="button" onClick={() => setPendingSourceDeleteId(null)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">Cancel</button><button type="button" disabled={saving} onClick={() => void removeSource(item)} className="rounded-lg bg-red-400 px-3 py-2 text-xs font-bold text-black disabled:opacity-50">Confirm removal</button></div></div>}
      </article>)}</div>
    </section>}

    <section className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-6">
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Editorial desk</p><h3 className="mt-1 text-xl font-bold">Manual story briefings</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">Add an individual article URL, write a short GospelArrow summary, and publish when it is ready. The full story always remains with its original publisher.</p></div>
      <form onSubmit={saveStory} className="mt-5 grid gap-4 rounded-xl border border-white/[0.07] bg-black/10 p-4 md:grid-cols-2">
        <label className="text-xs font-semibold text-[var(--text-secondary)] md:col-span-2">Headline<input required minLength={3} maxLength={180} value={storyDraft.title} onChange={(event) => setStoryDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)] md:col-span-2">Story URL<input required type="url" inputMode="url" value={storyDraft.url} onChange={(event) => setStoryDraft((current) => ({ ...current, url: event.target.value }))} placeholder="https://publisher.com/story" className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)]" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)] md:col-span-2">Short briefing<textarea required minLength={10} maxLength={600} rows={4} value={storyDraft.summary} onChange={(event) => setStoryDraft((current) => ({ ...current, summary: event.target.value }))} placeholder="Summarise the development in your own words. Do not copy the full article." className="mt-1.5 w-full resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm leading-6 text-white placeholder:text-[var(--text-muted)]" /><span className="mt-1 block text-right text-[10px] text-[var(--text-muted)]">{storyDraft.summary.length}/600</span></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Publisher<input required minLength={2} maxLength={100} value={storyDraft.source} onChange={(event) => setStoryDraft((current) => ({ ...current, source: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Category<input required minLength={2} maxLength={80} value={storyDraft.category} onChange={(event) => setStoryDraft((current) => ({ ...current, category: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Image URL <span className="font-normal text-[var(--text-muted)]">(optional)</span><input type="url" inputMode="url" value={storyDraft.image_url ?? ""} onChange={(event) => setStoryDraft((current) => ({ ...current, image_url: event.target.value }))} placeholder="https://publisher.com/image.jpg" className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)]" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Publication date<input required type="datetime-local" value={storyDraft.published_at} onChange={(event) => setStoryDraft((current) => ({ ...current, published_at: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white" /></label>
        <label className="text-xs font-semibold text-[var(--text-secondary)]">Status<select value={storyDraft.status} onChange={(event) => setStoryDraft((current) => ({ ...current, status: event.target.value as StoryStatus }))} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm text-white"><option value="draft">Draft — staff only</option><option value="published">Published — public</option><option value="archived">Archived — hidden</option></select></label>
        <label className="flex items-end gap-2 pb-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={storyDraft.featured} onChange={(event) => setStoryDraft((current) => ({ ...current, featured: event.target.checked }))} className="accent-[var(--accent)]" /> Feature this story at the top</label>
        <div className="flex flex-wrap gap-2 md:col-span-2"><button disabled={saving} className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black disabled:opacity-50">{editingStoryId ? "Save changes" : storyDraft.status === "published" ? "Publish story" : "Save story"}</button>{editingStoryId && <button type="button" onClick={resetStory} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-[var(--text-secondary)]">Cancel editing</button>}</div>
      </form>

      <div className="mt-6 space-y-3">{stories.length === 0 ? <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[var(--text-muted)]">No manual stories yet. Automatic sources can still fill the public feed.</p> : stories.map((item) => <article key={item.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${item.status === "published" ? "bg-emerald-400/10 text-emerald-300" : item.status === "archived" ? "bg-white/5 text-[var(--text-muted)]" : "bg-amber-400/10 text-amber-200"}`}>{item.status}</span>{item.featured && <span className="rounded-full bg-[var(--accent-glow)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--accent-hover)]">Featured</span>}<span className="text-xs text-[var(--text-muted)]">{item.source} · {new Date(item.published_at).toLocaleDateString()}</span></div><h4 className="mt-2 font-bold leading-6">{item.title}</h4><p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--text-secondary)]">{item.summary}</p><a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--accent-hover)]">Open original story ↗</a></div><div className="flex shrink-0 flex-wrap gap-2"><button type="button" disabled={saving} onClick={() => { setEditingStoryId(item.id); setStoryDraft({ title: item.title, summary: item.summary, source: item.source, url: item.url, category: item.category, image_url: item.image_url ?? "", status: item.status, featured: item.featured, published_at: localDateTime(item.published_at) }); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">Edit</button>{item.status !== "published" && <button type="button" disabled={saving} onClick={() => void setStoryStatus(item, "published")} className="rounded-lg border border-emerald-400/20 px-3 py-2 text-xs font-semibold text-emerald-300">Publish</button>}{item.status !== "archived" && <button type="button" disabled={saving} onClick={() => void setStoryStatus(item, "archived")} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-muted)]">Archive</button>}</div></div></article>)}</div>
    </section>
  </div>;
}
