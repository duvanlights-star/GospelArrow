export type ExternalUrlKind = "website" | "youtube";

const youtubeHosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"]);

export function normalizeExternalUrl(value: string | null | undefined, kind: ExternalUrlKind) {
  const input = value?.trim() ?? "";
  if (!input) return { url: null, error: null };

  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return { url: null, error: "Enter a complete URL, such as https://yourwebsite.com." };
  }

  if (parsed.protocol !== "https:" || parsed.username || parsed.password || !parsed.hostname) {
    return { url: null, error: "Only secure HTTPS links are allowed." };
  }

  if (kind === "youtube" && !youtubeHosts.has(parsed.hostname.toLowerCase())) {
    return { url: null, error: "The YouTube channel link must use youtube.com or youtu.be." };
  }

  return { url: parsed.toString(), error: null };
}

export function safeExternalUrl(value: string | null | undefined, kind: ExternalUrlKind) {
  return normalizeExternalUrl(value, kind).url;
}
