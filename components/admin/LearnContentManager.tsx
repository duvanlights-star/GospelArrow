"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { defaultLearnLessons, defaultLearnPeople } from "@/lib/learn/defaults";
import { StoryArtwork } from "@/components/learn/StoryArtwork";
import { FeaturedScripture } from "@/components/learn/Scripture";
import { Spinner } from "@/components/ui/Spinner";
import { cleanLearnDraft, learnSlug, type LearnContentRow, type LearnKind, type LearnLessonContent, type LearnPersonContent, type LearnStatus } from "@/lib/learn/content";
import { createClient } from "@/lib/supabase/client";

type EditableEntry = {
  key: string;
  kind: LearnKind;
  slug: string;
  status: LearnStatus;
  sortOrder: number;
  content: LearnPersonContent | LearnLessonContent;
  row?: LearnContentRow;
  builtIn: boolean;
  isNew?: boolean;
};

const kindLabels: Record<LearnKind, string> = { figure: "Biblical Figures", messenger: "Kingdom Messengers", lesson: "The Good News" };

function cloneContent<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function builtInEntries(): EditableEntry[] {
  const people = [
    ...defaultLearnPeople("figures").map((content) => ({ kind: "figure" as const, content })),
    ...defaultLearnPeople("messengers").map((content) => ({ kind: "messenger" as const, content })),
  ];
  return [
    ...people.map(({ kind, content }) => ({ key: `${kind}:${content.slug}`, kind, slug: content.slug, status: "published" as const, sortOrder: content.sortOrder, content, builtIn: true })),
    ...defaultLearnLessons().map((content) => ({ key: `lesson:${content.slug}`, kind: "lesson" as const, slug: content.slug, status: "published" as const, sortOrder: content.sortOrder, content, builtIn: true })),
  ];
}

function entryTitle(entry: EditableEntry) {
  return entry.kind === "lesson" ? (entry.content as LearnLessonContent).label : (entry.content as LearnPersonContent).name;
}

function mergeAdminEntries(rows: LearnContentRow[]) {
  const entries = new Map(builtInEntries().map((entry) => [entry.key, entry]));
  for (const row of rows) {
    const key = `${row.kind}:${row.slug}`;
    const existing = entries.get(key);
    entries.set(key, {
      key,
      kind: row.kind,
      slug: row.slug,
      status: row.status,
      sortOrder: row.sort_order,
      content: row.content,
      row,
      builtIn: existing?.builtIn ?? false,
    });
  }
  return [...entries.values()].sort((left, right) => left.kind.localeCompare(right.kind) || left.sortOrder - right.sortOrder || entryTitle(left).localeCompare(entryTitle(right)));
}

function blankPerson(kind: "figure" | "messenger", sortOrder: number): EditableEntry {
  const content: LearnPersonContent = { slug: "", sortOrder, name: "", dates: "", role: "", theme: "", mission: "", image: "", summary: "", biography: ["", "", ""], additions: [], scriptures: [] };
  return { key: `${kind}:new`, kind, slug: "", status: "draft", sortOrder, content, builtIn: false, isNew: true };
}

function blankLesson(sortOrder: number): EditableEntry {
  const content: LearnLessonContent = { slug: "", sortOrder, label: "", kicker: "", title: "", introduction: "", sections: [{ heading: "", paragraphs: [""] }], scripture: [], prayer: "" };
  return { key: "lesson:new", kind: "lesson", slug: "", status: "draft", sortOrder, content, builtIn: false, isNew: true };
}

const fieldClass = "rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-2.5 text-sm font-normal text-white outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]";
const labelClass = "grid gap-2 text-xs font-semibold text-[var(--text-secondary)]";

export function LearnContentManager() {
  const [kind, setKind] = useState<LearnKind>("figure");
  const [entries, setEntries] = useState<EditableEntry[]>(builtInEntries);
  const [selected, setSelected] = useState<EditableEntry | null>(null);
  const [draft, setDraft] = useState<LearnPersonContent | LearnLessonContent | null>(null);
  const [sortOrder, setSortOrder] = useState(100);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [setupRequired, setSetupRequired] = useState(false);

  const visibleEntries = useMemo(() => entries.filter((entry) => entry.kind === kind), [entries, kind]);

  const selectEntry = useCallback((entry: EditableEntry) => {
    setSelected(entry);
    setDraft(cloneContent(entry.content));
    setSortOrder(entry.sortOrder);
    setMessage("");
  }, []);

  const load = useCallback(async (preferredKey?: string) => {
    setLoading(true);
    const { data, error } = await createClient().from("learn_content").select("id,kind,slug,title,status,sort_order,content,published_content,published_at,updated_at").order("sort_order");
    if (error) {
      setSetupRequired(error.code === "42P01" || error.message.toLowerCase().includes("learn_content"));
      setEntries(builtInEntries());
      setLoading(false);
      return;
    }
    setSetupRequired(false);
    const next = mergeAdminEntries((data ?? []) as LearnContentRow[]);
    setEntries(next);
    if (preferredKey) {
      const nextSelected = next.find((entry) => entry.key === preferredKey);
      if (nextSelected) selectEntry(nextSelected);
    }
    setLoading(false);
  }, [selectEntry]);

  useEffect(() => { void load(); }, [load]);

  function startNew() {
    const nextOrder = Math.max(0, ...visibleEntries.map((entry) => entry.sortOrder)) + 10;
    const entry = kind === "lesson" ? blankLesson(nextOrder) : blankPerson(kind, nextOrder);
    selectEntry(entry);
  }

  function updatePerson(field: keyof LearnPersonContent, value: string | string[] | number) {
    setDraft((current) => current ? { ...(current as LearnPersonContent), [field]: value } : current);
  }

  function updateLesson(field: keyof LearnLessonContent, value: string | string[] | number) {
    setDraft((current) => current ? { ...(current as LearnLessonContent), [field]: value } : current);
  }

  function updateLessonSection(index: number, field: "heading" | "paragraphs", value: string | string[]) {
    setDraft((current) => {
      if (!current) return current;
      const lesson = current as LearnLessonContent;
      return { ...lesson, sections: lesson.sections.map((section, sectionIndex) => sectionIndex === index ? { ...section, [field]: value } : section) };
    });
  }

  function validate() {
    if (!draft || !selected) return "Select an entry first.";
    if (selected.kind === "lesson") {
      const lesson = draft as LearnLessonContent;
      if (lesson.label.trim().length < 2 || lesson.title.trim().length < 5) return "Add a chapter label and a clear lesson title.";
      if (lesson.introduction.trim().length < 40) return "The introduction must contain at least 40 characters.";
      if (lesson.sections.length === 0 || lesson.sections.some((section) => section.heading.trim().length < 3 || section.paragraphs.join(" ").trim().length < 30)) return "Every lesson section needs a heading and meaningful teaching content.";
    } else {
      const person = draft as LearnPersonContent;
      if (person.name.trim().length < 2 || person.summary.trim().length < 20) return "Add the person’s name and a meaningful summary.";
      if (person.biography.filter((item) => item.trim()).length < 2) return "Add at least two biography sections.";
      if (person.mission.trim().length < 20) return "Explain the person’s mission in at least 20 characters.";
    }
    return null;
  }

  async function save(status: LearnStatus) {
    if (!draft || !selected) return;
    const validationError = status === "archived" ? null : validate();
    if (validationError) { setMessage(validationError); return; }
    setSaving(true);
    setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMessage("Your admin session has expired. Please sign in again."); setSaving(false); return; }
    const title = selected.kind === "lesson" ? (draft as LearnLessonContent).label.trim() : (draft as LearnPersonContent).name.trim();
    const slug = selected.slug || learnSlug(title);
    const content = { ...cleanLearnDraft(draft), slug, sortOrder };
    const storedStatus = status === "draft" && selected.status === "archived" ? "archived" : status;
    const values = { kind: selected.kind, slug, title, status: storedStatus, sort_order: sortOrder, content, updated_by: user.id, ...(status === "published" ? { published_content: content, published_at: new Date().toISOString() } : {}) };
    let error;
    if (selected.row?.id) ({ error } = await supabase.from("learn_content").update(values).eq("id", selected.row.id));
    else ({ error } = await supabase.from("learn_content").insert({ ...values, created_by: user.id }));
    if (error) setMessage(error.code === "23505" ? "An entry with this name already exists in this section." : error.message);
    else {
      const key = `${selected.kind}:${slug}`;
      await load(key);
      setMessage(status === "published" ? "Published successfully." : status === "archived" ? "Entry archived." : storedStatus === "archived" ? "Draft saved. The entry remains archived until you publish." : "Draft saved. The public page is unchanged until you publish.");
    }
    setSaving(false);
  }

  if (loading) return <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-[var(--text-secondary)]"><Spinner label="Loading Learn content" /> Loading Learn content...</div>;

  return <div>
    {setupRequired && <div role="alert" className="mb-5 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">The Learn editor database is not ready yet. Run <strong>supabase/learn-content.sql</strong>, then refresh this page. Built-in Learn content remains available.</div>}
    <div role="tablist" aria-label="Learn content types" className="mb-5 flex flex-wrap gap-2">{(Object.keys(kindLabels) as LearnKind[]).map((item) => <button key={item} type="button" role="tab" aria-selected={kind === item} onClick={() => { setKind(item); setSelected(null); setDraft(null); setMessage(""); }} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${kind === item ? "border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent-hover)]" : "border-white/10 text-[var(--text-secondary)] hover:text-white"}`}>{kindLabels[item]}</button>)}</div>
    <div className="grid items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">{kindLabels[kind]}</p><p className="mt-1 text-sm text-[var(--text-muted)]">{visibleEntries.length} entries</p></div><button type="button" onClick={startNew} disabled={setupRequired} className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-black disabled:opacity-50">+ Add</button></div><div className="mt-4 max-h-[640px] space-y-2 overflow-y-auto">{visibleEntries.map((entry) => <button key={entry.key} type="button" onClick={() => selectEntry(entry)} className={`w-full rounded-xl border p-3 text-left transition ${selected?.key === entry.key ? "border-[var(--accent)] bg-[var(--accent-glow)]" : "border-white/[0.07] hover:border-white/20"}`}><div className="flex items-start justify-between gap-2"><span className="text-sm font-semibold text-white">{entryTitle(entry)}</span><span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${entry.status === "published" ? "bg-emerald-400/10 text-emerald-300" : entry.status === "archived" ? "bg-white/10 text-[var(--text-muted)]" : "bg-amber-400/10 text-amber-200"}`}>{entry.row ? entry.status : "Built in"}</span></div><p className="mt-1 text-xs text-[var(--text-muted)]">Order {entry.sortOrder}{entry.builtIn ? " · Built-in source" : ""}</p></button>)}</div></aside>
      <section className="min-w-0 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-5 md:p-7">{!selected || !draft ? <div className="py-16 text-center"><h3 className="text-xl font-bold">Choose an entry to edit</h3><p className="mt-2 text-sm text-[var(--text-secondary)]">Or add a new {kind === "lesson" ? "lesson" : "person"} using the template.</p></div> : <>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">{selected.isNew ? "New" : "Editing"} · {kindLabels[selected.kind]}</p><h3 className="mt-1 text-2xl font-bold">{entryTitle({ ...selected, content: draft }) || "Untitled entry"}</h3><p className="mt-1 text-xs text-[var(--text-muted)]">{selected.builtIn ? "Publishing creates an editable override; the original remains a safe fallback." : "Custom Learn entry"}</p></div><label className="grid gap-1 text-xs font-semibold text-[var(--text-secondary)]">Display order<input type="number" value={sortOrder} onChange={(event) => setSortOrder(Number(event.target.value))} className={`${fieldClass} w-28`} /></label></div>
        {selected.kind === "lesson" ? <LessonEditor lesson={draft as LearnLessonContent} update={updateLesson} updateSection={updateLessonSection} setDraft={setDraft} /> : <PersonEditor person={draft as LearnPersonContent} update={updatePerson} />}
        <div className="mt-7 rounded-xl border border-white/[0.07] bg-black/10 p-4"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Preview</p>{selected.kind === "lesson" ? <LessonPreview lesson={draft as LearnLessonContent} /> : <PersonPreview person={draft as LearnPersonContent} />}</div>
        <div className="mt-6 flex flex-wrap items-center gap-2"><button type="button" onClick={() => void save("draft")} disabled={saving || setupRequired} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving && <Spinner label="Saving Learn content" />}Save draft</button><button type="button" onClick={() => void save("published")} disabled={saving || setupRequired} className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black disabled:opacity-50">Publish</button>{!selected.isNew && <button type="button" onClick={() => void save("archived")} disabled={saving || setupRequired} className="rounded-lg border border-red-400/30 px-4 py-2.5 text-sm font-semibold text-red-300 disabled:opacity-50">Archive</button>}{message && <p role="status" className={`w-full pt-2 text-sm ${message.includes("success") || message.includes("saved") || message.includes("archived") ? "text-emerald-300" : "text-red-300"}`}>{message}</p>}</div>
      </>}</section>
    </div>
  </div>;
}

function PersonEditor({ person, update }: { person: LearnPersonContent; update: (field: keyof LearnPersonContent, value: string | string[] | number) => void }) {
  return <div className="grid gap-4 md:grid-cols-2">
    <label className={labelClass}>Name<input value={person.name} onChange={(event) => update("name", event.target.value)} maxLength={120} className={fieldClass} /></label>
    <label className={labelClass}>Dates or Bible books<input value={person.dates} onChange={(event) => update("dates", event.target.value)} maxLength={160} placeholder="Genesis 12–25 or 1902–1970" className={fieldClass} /></label>
    <label className={labelClass}>Role<input value={person.role} onChange={(event) => update("role", event.target.value)} maxLength={120} className={fieldClass} /></label>
    <label className={labelClass}>Card theme<input value={person.theme} onChange={(event) => update("theme", event.target.value)} maxLength={160} placeholder="Faith that follows God’s promise" className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Short summary<textarea value={person.summary} onChange={(event) => update("summary", event.target.value)} rows={3} maxLength={500} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Mission<textarea value={person.mission} onChange={(event) => update("mission", event.target.value)} rows={3} maxLength={1000} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Biography sections <span className="font-normal text-[var(--text-muted)]">Separate paragraphs with a blank line. Include at least two paragraphs.</span><textarea value={person.biography.join("\n\n")} onChange={(event) => update("biography", event.target.value.split("\n\n"))} rows={10} maxLength={8000} className={fieldClass} /></label>
    {person.additions.length > 0 && <label className={`${labelClass} md:col-span-2`}>Additional biography paragraphs <span className="font-normal text-[var(--text-muted)]">These appear at the end of the biography.</span><textarea value={person.additions.join("\n\n")} onChange={(event) => update("additions", event.target.value.split("\n\n"))} rows={7} maxLength={8000} className={fieldClass} /></label>}
    <label className={`${labelClass} md:col-span-2`}>Scripture references <span className="font-normal text-[var(--text-muted)]">One reference per line.</span><textarea value={person.scriptures.join("\n")} onChange={(event) => update("scriptures", event.target.value.split("\n"))} rows={4} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Image URL <span className="font-normal text-[var(--text-muted)]">Leave blank for the default illustration.</span><input type="url" value={person.image} onChange={(event) => update("image", event.target.value)} placeholder="https://..." className={fieldClass} /></label>
    <label className={labelClass}>YouTube video ID <span className="font-normal text-[var(--text-muted)]">Optional 11-character ID.</span><input value={person.videoId ?? ""} onChange={(event) => update("videoId", event.target.value.trim())} maxLength={11} className={fieldClass} /></label>
    <label className={labelClass}>Video source<input value={person.videoSource ?? ""} onChange={(event) => update("videoSource", event.target.value)} maxLength={120} placeholder="BibleProject" className={fieldClass} /></label>
    <label className={labelClass}>Video title<input value={person.videoTitle ?? ""} onChange={(event) => update("videoTitle", event.target.value)} maxLength={160} className={fieldClass} /></label>
    <label className={labelClass}>Video section heading<input value={person.videoTheme ?? ""} onChange={(event) => update("videoTheme", event.target.value)} maxLength={160} className={fieldClass} /></label>
  </div>;
}

function LessonEditor({ lesson, update, updateSection, setDraft }: { lesson: LearnLessonContent; update: (field: keyof LearnLessonContent, value: string | string[] | number) => void; updateSection: (index: number, field: "heading" | "paragraphs", value: string | string[]) => void; setDraft: React.Dispatch<React.SetStateAction<LearnPersonContent | LearnLessonContent | null>> }) {
  return <div className="grid gap-4 md:grid-cols-2">
    <label className={labelClass}>Chapter label<input value={lesson.label} onChange={(event) => update("label", event.target.value)} maxLength={80} placeholder="The Gospel" className={fieldClass} /></label>
    <label className={labelClass}>Kicker<input value={lesson.kicker} onChange={(event) => update("kicker", event.target.value)} maxLength={120} placeholder="Chapter one · The foundation" className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Lesson title<input value={lesson.title} onChange={(event) => update("title", event.target.value)} maxLength={160} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Introduction<textarea value={lesson.introduction} onChange={(event) => update("introduction", event.target.value)} rows={5} maxLength={3000} className={fieldClass} /></label>
    <div className="space-y-4 md:col-span-2">{lesson.sections.map((section, index) => <fieldset key={index} className="rounded-xl border border-white/[0.07] p-4"><div className="flex items-center justify-between gap-3"><legend className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--accent)]">Teaching section {index + 1}</legend>{lesson.sections.length > 1 && <button type="button" onClick={() => setDraft((current) => current ? { ...(current as LearnLessonContent), sections: (current as LearnLessonContent).sections.filter((_, itemIndex) => itemIndex !== index) } : current)} className="text-xs text-red-300">Remove</button>}</div><label className={`${labelClass} mt-3`}>Heading<input value={section.heading} onChange={(event) => updateSection(index, "heading", event.target.value)} maxLength={160} className={fieldClass} /></label><label className={`${labelClass} mt-3`}>Paragraphs <span className="font-normal text-[var(--text-muted)]">Separate paragraphs with a blank line.</span><textarea value={section.paragraphs.join("\n\n")} onChange={(event) => updateSection(index, "paragraphs", event.target.value.split("\n\n"))} rows={6} className={fieldClass} /></label></fieldset>)}<button type="button" onClick={() => setDraft((current) => current ? { ...(current as LearnLessonContent), sections: [...(current as LearnLessonContent).sections, { heading: "", paragraphs: [""] }] } : current)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-white">+ Add teaching section</button></div>
    <label className={`${labelClass} md:col-span-2`}>Scripture references <span className="font-normal text-[var(--text-muted)]">One passage per line. The first is the opening reading.</span><textarea value={lesson.scripture.join("\n")} onChange={(event) => update("scripture", event.target.value.split("\n"))} rows={4} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Reflection question (optional)<textarea value={lesson.reflection ?? ""} onChange={(event) => update("reflection", event.target.value)} rows={2} maxLength={500} className={fieldClass} /></label>
    <label className={`${labelClass} md:col-span-2`}>Closing prayer<textarea value={lesson.prayer} onChange={(event) => update("prayer", event.target.value)} rows={3} maxLength={1000} className={fieldClass} /></label>
  </div>;
}

function PersonPreview({ person }: { person: LearnPersonContent }) {
  return <div className="mt-3 flex max-w-xl flex-wrap items-start gap-4 rounded-xl border border-white/[0.07] bg-[var(--bg-secondary)] p-4"><div className="relative aspect-[2/1] w-32 shrink-0 overflow-hidden rounded-lg"><StoryArtwork slug={person.slug} src={person.image} /></div><div className="min-w-[10rem] flex-1"><p className="text-xs uppercase tracking-wide text-[var(--accent)]">{person.dates || "Dates or passage"}</p><h4 className="mt-1 font-bold">{person.name || "Person’s name"}</h4><p className="mt-1 text-xs text-[var(--text-muted)]">{person.theme || "Theme"}</p><p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">{person.summary || "A short summary will appear here."}</p></div></div>;
}

function LessonPreview({ lesson }: { lesson: LearnLessonContent }) {
  const reading = lesson.scripture.find((ref) => ref.trim());
  return <div className="mt-3 max-w-xl rounded-xl border border-white/[0.07] bg-[var(--bg-secondary)] p-5">
    <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">{lesson.kicker || "Chapter introduction"}</p>
    <h4 className="mt-2 text-xl font-bold">{lesson.title || "Lesson title"}</h4>
    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">{lesson.introduction || "The lesson introduction will appear here."}</p>
    {reading && <div className="mt-3"><FeaturedScripture reference={reading} /></div>}
    <p className="mt-3 text-xs text-[var(--text-muted)]">{lesson.sections.length} teaching {lesson.sections.length === 1 ? "section" : "sections"}</p>
    {lesson.reflection?.trim() && <p className="mt-3 font-serif text-lg text-[var(--cream)]">{lesson.reflection}</p>}
  </div>;
}
