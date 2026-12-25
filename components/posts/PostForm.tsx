"use client";
import { effectiveAccountStatus } from "@/lib/account/status";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { talentCategories, testimonyCategories } from "@/lib/data/categories";
import { Spinner } from "@/components/ui/Spinner";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";
import { loadSiteSettings } from "@/lib/site-settings-client";
import { compressImage } from "@/lib/media/images";
import { useUnsavedPostWarning } from "@/components/posts/UnsavedPostWarning";

function extractYouTubeId(value: string) {
  const match = value.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ?? null;
}

export function PostForm({ initialType = "talent" }: { initialType?: "talent" | "testimony" }) {
  const [type, setType] = useState(initialType);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [hasImage, setHasImage] = useState(false);
  const { warning, markSaved } = useUnsavedPostWarning(Boolean(title || description || videoUrl || hasImage));
  const [category, setCategory] = useState<string>(initialType === "talent" ? talentCategories[0]?.value ?? "" : testimonyCategories[0]?.value ?? "");
  const [preview, setPreview] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  const categories = type === "talent" ? talentCategories : testimonyCategories;

  useEffect(() => {
    void loadSiteSettings().then(setSiteSettings);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmitted(false);
    setSaving(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const postTitle = String(form.get("title") ?? "").trim();
    const postDescription = String(form.get("description") ?? "").trim();
    const videoUrl = String(form.get("videoUrl") ?? "").trim();
    const image = form.get("image");
    let uploadImage: File | null = image instanceof File && image.size > 0 ? image : null;

    if (postTitle.length < 8) {
      setError("Please write a clear title with at least 8 characters.");
      setSaving(false);
      return;
    }
    if (postDescription.length < 40) {
      setError("Please add at least 40 characters so people can understand your gift or story.");
      setSaving(false);
      return;
    }
    if (videoUrl && !extractYouTubeId(videoUrl)) {
      setError("Please enter a valid YouTube watch, Shorts, or youtu.be URL.");
      setSaving(false);
      return;
    }
    if (uploadImage) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(uploadImage.type)) {
        setError("Please choose a JPEG, PNG, or WebP image.");
        setSaving(false);
        return;
      }
      if (uploadImage.size > 5 * 1024 * 1024) {
        setError("Images must be 5 MB or smaller.");
        setSaving(false);
        return;
      }
      try {
        const bitmap = await createImageBitmap(uploadImage);
        const tooLarge = bitmap.width > 4000 || bitmap.height > 4000;
        bitmap.close();
        if (tooLarge) {
          setError("Images must be 4000 × 4000 pixels or smaller.");
          setSaving(false);
          return;
        }
      } catch {
        setError("That image could not be read. Please choose another file.");
        setSaving(false);
        return;
      }
      uploadImage = await compressImage(uploadImage);
    }

    const supabase = createClient();
    const currentSettings = await loadSiteSettings();
    setSiteSettings(currentSettings);
    if (uploadImage && !currentSettings.image_uploads_enabled) {
      setError("Image uploads are currently disabled by the site administrator.");
      setSaving(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Please sign in before submitting.");
      setSaving(false);
      return;
    }

    const { data: accessProfile } = await supabase.from("profiles").select("account_status,suspended_until").eq("id", user.id).maybeSingle();
    if (accessProfile && effectiveAccountStatus(accessProfile.account_status, accessProfile.suspended_until) !== "active") {
      setError(accessProfile.account_status === "muted" ? "Your account is muted, so new submissions are currently unavailable." : accessProfile.account_status === "disabled" ? "Your account is disabled, so new submissions are currently unavailable." : "Your account is temporarily suspended, so new submissions are currently unavailable.");
      setSaving(false);
      return;
    }

    let imagePath: string | null = null;
    if (uploadImage) {
      const safeName = uploadImage.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      imagePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("post-images").upload(imagePath, uploadImage, { contentType: uploadImage.type, upsert: false });
      if (uploadError) {
        setError(uploadError.message);
        setSaving(false);
        return;
      }
    }

    const { data: insertedPost, error: insertError } = await supabase.from("posts").insert({
      author_id: user.id,
      type,
      title: postTitle,
      description: postDescription,
      category,
      youtube_video_id: extractYouTubeId(videoUrl),
      image_path: imagePath,
      status: currentSettings.require_post_approval ? "pending" : "approved",
    }).select("id").single();
    if (insertError) {
      if (imagePath) await supabase.storage.from("post-images").remove([imagePath]);
      const message = insertError.message.toLowerCase();
      setError(message.includes("duplicate_post") ? "This Talent or Testimony has already been submitted and is awaiting review or already published." : message.includes("post_rate_limit") ? "You have reached the submission limit. Please try again later." : insertError.message);
      setSaving(false);
      return;
    }

    if (!insertedPost?.id) {
      setError("The saved post could not be confirmed. Check My submissions before trying again; your writing is still here.");
      setSaving(false);
      return;
    }

    // Clear the warning only after the database confirms the post was saved.
    // Optional Discord delivery must not leave a saved post looking unsaved.
    markSaved();
    formElement.reset();
    setTitle("");
    setDescription("");
    setVideoUrl("");
    setHasImage(false);
    setPreview(false);

    let announcementNote = "";
    if (!currentSettings.require_post_approval && currentSettings.discord_announcements_enabled && insertedPost?.id) {
      try {
        const announcementResponse = await fetch(`/api/posts/${insertedPost.id}/announce`, { method: "POST" });
        const announcementResult = await announcementResponse.json().catch(() => ({}));
        announcementNote = announcementResult.warning ? ` ${announcementResult.warning}` : announcementResponse.ok ? "" : " The Discord announcement could not be confirmed.";
      } catch { announcementNote = " Your post was saved, but the Discord announcement could not be confirmed."; }
    }
    setMessage(`${currentSettings.require_post_approval ? "Submitted successfully. Your post is awaiting review." : "Published successfully. Your post is now visible to the community."}${announcementNote}`);
    setSubmitted(true);
    setSaving(false);
  }

  const isTalent = type === "talent";

  return <form onSubmit={submit} className="max-w-2xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
    {warning}
    <div className="mb-7 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-glow)] p-4">
      <p className="text-sm font-semibold text-[var(--accent-hover)]">A simple way to encourage others</p>
      <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Share a Talent, a Testimony, or both. You can write your story and optionally include a YouTube video or image.</p>
      <Link href="/posting-guide" className="mt-3 inline-flex text-sm font-bold text-[var(--accent-hover)] hover:underline">Read the posting guide →</Link>
    </div>
    <div className="grid gap-5">
      <label className="grid gap-2 text-sm font-semibold">What are you sharing?
        <select value={type} onChange={(event) => { const nextType = event.target.value as "talent" | "testimony"; setType(nextType); setCategory(nextType === "talent" ? talentCategories[0]?.value ?? "" : testimonyCategories[0]?.value ?? ""); }} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white">
          <option value="talent">Talent</option>
          <option value="testimony">Testimony</option>
        </select>
        <span className="text-xs font-normal text-[var(--text-muted)]">Choose the option that best describes your submission.</span>
      </label>
      <label className="grid gap-2 text-sm font-semibold">Title
        <input required minLength={8} maxLength={100} name="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={isTalent ? "For example: A worship song that encouraged me" : "For example: How God met me in a difficult season"} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        <span className="flex justify-between text-xs font-normal text-[var(--text-muted)]"><span>Use a clear title people can understand.</span><span>{title.length}/100</span></span>
      </label>
      <label className="grid gap-2 text-sm font-semibold">{isTalent ? "Ministry area" : "Story theme"}
        <select key={type} name="category" value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white">
          {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">YouTube video <span className="font-normal text-[var(--text-muted)]">(optional)</span>
        <input type="url" name="videoUrl" value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="Paste a YouTube link if you have one" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        <span className="text-xs font-normal text-[var(--text-muted)]">The video remains hosted on YouTube; GospelArrow stores only its video ID.</span>
      </label>
      <label className="grid gap-2 text-sm font-semibold">{isTalent ? "Tell us about your gift" : "Tell your story"}
        <textarea required minLength={40} maxLength={5000} name="description" value={description} onChange={(event) => setDescription(event.target.value)} rows={8} placeholder={isTalent ? "What is this gift, and how do you hope it serves others?" : "Share your testimony in your own words..."} className="resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        <span className="flex justify-between text-xs font-normal text-[var(--text-muted)]"><span>At least 40 characters · Keep private details about others out.</span><span>{description.length}/5000</span></span>
      </label>
      <label className="grid gap-2 text-sm font-semibold">Optional image <span className="font-normal text-[var(--text-muted)]">(JPEG, PNG, or WebP · 5 MB maximum)</span>
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={(event) => setHasImage(Boolean(event.target.files?.length))} disabled={!siteSettings.image_uploads_enabled} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-3 py-3 text-sm text-[var(--text-secondary)] file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white disabled:cursor-not-allowed disabled:opacity-50" />
        {!siteSettings.image_uploads_enabled && <span className="text-xs font-normal text-amber-200">Image uploads are currently disabled.</span>}
      </label>
      <p className="text-xs leading-5 text-[var(--text-muted)]">Every submission is reviewed before it appears publicly. Please do not include private medical, financial, or identifying information about another person.</p>
      <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-black/10 p-4 text-sm leading-6 text-[var(--text-secondary)]"><input required type="checkbox" name="postingGuideConfirmed" className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" /><span>I have reviewed the <Link href="/posting-guide" className="font-semibold text-[var(--accent-hover)] hover:underline">posting guide</Link>, checked that this is my story or work to share, and removed private details about other people.</span></label>
      {preview && <section aria-label="Post preview" className="rounded-xl border border-[var(--accent)]/30 bg-black/20 p-5"><div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--accent-hover)]"><span>{isTalent ? "Talent" : "Testimony"}</span><span>·</span><span>{categories.find((item) => item.value === category)?.label ?? "Community post"}</span></div><h2 className="mt-3 text-xl font-bold">{title || "Your title will appear here"}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--text-secondary)]">{description || "Your written content will appear here."}</p><p className="mt-4 text-xs text-[var(--text-muted)]">This is how the written content will appear to the community after approval.</p></section>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setPreview((value) => !value)} className="rounded-lg border border-white/10 px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-white">{preview ? "Edit post" : "Preview post"}</button>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black disabled:cursor-wait disabled:opacity-60">{saving ? <><Spinner label="Submitting post" /> Submitting...</> : "Submit for review"}</button>
        <Link href="/" className="text-sm text-[var(--text-secondary)] hover:text-white">Cancel</Link>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}
      {submitted && <p role="status" className="rounded-lg border border-green-400/20 bg-green-400/10 p-3 text-sm text-green-300">{message}</p>}
    </div>
  </form>;
}
