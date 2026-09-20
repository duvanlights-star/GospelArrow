"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { talentCategories } from "@/lib/data/categories";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { Spinner } from "@/components/ui/Spinner";
import { normalizeExternalUrl } from "@/lib/validation/urls";
import { compressImage } from "@/lib/media/images";
import { PencilIcon } from "@/components/ui/Icons";

type Profile = {
  avatar_url: string | null;
  display_name: string | null;
  username: string | null;
  bio: string | null;
  ministry_area: string | null;
  growth_goal: string | null;
  youtube_channel_url: string | null;
  website_url: string | null;
  profile_public: boolean;
};

const emptyProfile: Profile = {
  avatar_url: "",
  display_name: "",
  username: "",
  bio: "",
  ministry_area: "",
  growth_goal: "",
  youtube_channel_url: "",
  website_url: "",
  profile_public: true,
};

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        setError("Please sign in to edit your profile.");
        setLoading(false);
        return;
      }
      const { data, error: profileError } = await supabase.from("profiles").select("avatar_url,display_name,username,bio,ministry_area,growth_goal,youtube_channel_url,website_url,profile_public").eq("id", user.id).maybeSingle();
      if (profileError) setError(profileError.message);
      if (data) setProfile({ ...emptyProfile, ...data, avatar_url: data.avatar_url ?? user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? null });
      else setProfile((current) => ({ ...current, avatar_url: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? null }));
      setLoading(false);
    });
  }, []);

  useEffect(() => () => { if (avatarPreview) URL.revokeObjectURL(avatarPreview); }, [avatarPreview]);

  function updateField(field: keyof Profile, value: string | boolean) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Profile pictures must be JPEG, PNG, or WebP images.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Profile pictures must be 2 MB or smaller.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const tooLarge = bitmap.width > 4000 || bitmap.height > 4000;
      bitmap.close();
      if (tooLarge) {
        setError("Profile pictures must be 4000 × 4000 pixels or smaller.");
        return;
      }
    } catch {
      setError("That image could not be read. Please choose another file.");
      return;
    }
    setError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Please sign in before saving your profile.");
      setSaving(false);
      return;
    }
    const youtubeUrl = normalizeExternalUrl(profile.youtube_channel_url, "youtube");
    const websiteUrl = normalizeExternalUrl(profile.website_url, "website");
    if (youtubeUrl.error || websiteUrl.error) {
      setError(youtubeUrl.error ?? websiteUrl.error ?? "Please check your profile links.");
      setSaving(false);
      return;
    }
    let avatarUrl = profile.avatar_url;
    const previousAvatarUrl = profile.avatar_url;
    let uploadedAvatarPath: string | null = null;
    if (avatarFile) {
      const uploadAvatar = await compressImage(avatarFile, { maxDimension: 1600, quality: 0.86 });
      const extension = uploadAvatar.type === "image/png" ? "png" : uploadAvatar.type === "image/webp" ? "webp" : "jpg";
      const imagePath = `${user.id}/avatar-${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("profile-images").upload(imagePath, uploadAvatar, { contentType: uploadAvatar.type, upsert: false });
      if (uploadError) {
        setError(uploadError.message);
        setSaving(false);
        return;
      }
      uploadedAvatarPath = imagePath;
      avatarUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/profile-images/${imagePath}`;
    }
    const { data: savedProfile, error: saveError } = await supabase.from("profiles").update({
      avatar_url: avatarUrl,
      display_name: profile.display_name?.trim() || null,
      username: profile.username?.trim().toLowerCase() || null,
      bio: profile.bio?.trim() || null,
      ministry_area: profile.ministry_area || null,
      growth_goal: profile.growth_goal?.trim() || null,
      youtube_channel_url: youtubeUrl.url,
      website_url: websiteUrl.url,
      profile_public: profile.profile_public,
      updated_at: new Date().toISOString(),
    }).eq("id", user.id).select("id").maybeSingle();
    if (saveError) {
      if (uploadedAvatarPath) await supabase.storage.from("profile-images").remove([uploadedAvatarPath]);
      setError(saveError.message);
    }
    else if (!savedProfile) setError("We could not save your profile right now. Please refresh and try again.");
    else {
      const storagePrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/profile-images/`;
      if (previousAvatarUrl?.startsWith(storagePrefix) && previousAvatarUrl !== avatarUrl) {
        await supabase.storage.from("profile-images").remove([previousAvatarUrl.slice(storagePrefix.length)]);
      }
      setProfile((current) => ({ ...current, avatar_url: avatarUrl, youtube_channel_url: youtubeUrl.url, website_url: websiteUrl.url }));
      setAvatarFile(null);
      setAvatarPreview(null);
      setMessage("Profile saved successfully.");
      window.dispatchEvent(new Event("gospelarrow-profile-updated"));
    }
    setSaving(false);
  }

  if (loading) return <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 text-[var(--text-secondary)]"><Spinner label="Loading your profile" /> Loading your profile...</div>;

  return <form id="profile-form" onSubmit={save} className="max-w-3xl rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-6 md:p-8">
    <div className="mb-7 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-glow)] p-4">
      <div className="flex items-center gap-4"><div className="relative"><ProfileAvatar src={avatarPreview ?? profile.avatar_url} name={profile.display_name || "Member"} size="md" /><label htmlFor="profile-avatar" aria-label="Change profile picture" title="Change profile picture" className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--bg-secondary)] bg-[var(--accent)] text-black hover:bg-[var(--accent-hover)]"><PencilIcon /></label><input id="profile-avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseAvatar} className="sr-only" /></div><div><p className="text-sm font-semibold text-[var(--accent-hover)]">Edit my profile details</p><p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Use your Google or Discord picture, or choose a custom JPEG, PNG, or WebP image up to 2 MB.</p></div></div>
    </div>
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">Display name
          <input value={profile.display_name ?? ""} onChange={(event) => updateField("display_name", event.target.value)} maxLength={80} placeholder="How people should know you" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        </label>
        <label className="grid gap-2 text-sm font-semibold">Username <span className="font-normal text-[var(--text-muted)]">(optional)</span>
          <input value={profile.username ?? ""} onChange={(event) => updateField("username", event.target.value.replace(/[^a-zA-Z0-9_.-]/g, ""))} maxLength={30} placeholder="your-username" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-semibold">Primary ministry area
        <select value={profile.ministry_area ?? ""} onChange={(event) => updateField("ministry_area", event.target.value)} className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white">
          <option value="">Still discovering my area</option>
          {talentCategories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">Short biography <span className="font-normal text-[var(--text-muted)]">(500 characters maximum)</span>
        <textarea value={profile.bio ?? ""} onChange={(event) => updateField("bio", event.target.value)} maxLength={500} rows={4} placeholder="Introduce yourself and the gifts you are developing..." className="resize-y rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
      </label>
      <label className="grid gap-2 text-sm font-semibold">My growth goal
        <input value={profile.growth_goal ?? ""} onChange={(event) => updateField("growth_goal", event.target.value)} maxLength={160} placeholder="For example: Grow in confident Bible teaching" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        <span className="text-xs font-normal text-[var(--text-muted)]">A clear goal helps the community encourage you meaningfully.</span>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">YouTube channel <span className="font-normal text-[var(--text-muted)]">(optional)</span>
          <input type="url" value={profile.youtube_channel_url ?? ""} onChange={(event) => updateField("youtube_channel_url", event.target.value)} placeholder="https://youtube.com/@yourchannel" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        </label>
        <label className="grid gap-2 text-sm font-semibold">Website or portfolio <span className="font-normal text-[var(--text-muted)]">(optional)</span>
          <input type="url" value={profile.website_url ?? ""} onChange={(event) => updateField("website_url", event.target.value)} placeholder="https://yourwebsite.com" className="rounded-lg border border-white/10 bg-[var(--bg-tertiary)] px-4 py-3 font-normal text-white placeholder:text-[var(--text-muted)]" />
        </label>
      </div>
      <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/10 p-4 text-sm">
        <input type="checkbox" checked={profile.profile_public} onChange={(event) => updateField("profile_public", event.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
        <span><span className="block font-semibold">Show my profile to the community</span><span className="mt-1 block text-xs text-[var(--text-muted)]">You can hide your profile at any time. Your approved posts remain governed by their own visibility.</span></span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-bold text-black disabled:opacity-60">{saving ? <><Spinner label="Saving profile" /> Saving...</> : "Save profile"}</button>
        {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      </div>
    </div>
  </form>;
}
