import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { mergePublishedLearnContent, type LearnKind, type PublishedLearnRow } from "@/lib/learn/content";
import { defaultLearnLessons } from "@/lib/learn/defaults";

const deadlineMs = 2500;

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isTextList(value: unknown) {
  return Array.isArray(value) && value.every(isText);
}

function validRow(row: PublishedLearnRow & { kind: LearnKind }, kind: LearnKind) {
  if (!row || row.kind !== kind || !isText(row.slug) || row.slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)) return false;
  if (row.is_archived || row.status === "archived") return true;
  const item = row.published_content;
  if (!item || typeof item !== "object" || !Number.isInteger(row.sort_order)) return false;
  if (row.status !== "published" && !(row.status === "draft" && Number.isInteger(item.sortOrder))) return false;
  if (kind === "lesson") {
    return "sections" in item && [item.label, item.title, item.introduction, item.kicker, item.prayer].every(isText)
      && (item.reflection == null || isText(item.reflection)) && isTextList(item.scripture)
      && Array.isArray(item.sections) && item.sections.every(section => section && isText(section.heading) && isTextList(section.paragraphs));
  }
  return "biography" in item && [item.name, item.summary, item.dates, item.role, item.theme, item.mission, item.image].every(isText)
    && [item.biography, item.additions, item.scriptures].every(isTextList)
    && [item.videoId, item.videoTitle, item.videoSource, item.videoTheme].every(value => value == null || isText(value));
}

// Only the public RPC knows which built-ins are archived. An empty successful
// result permits the defaults, but an unavailable result must stay distinct.
export const getPublishedLearnRows = cache(async (kind: LearnKind): Promise<PublishedLearnRow[] | null> => {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<null>(resolve => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, deadlineMs);
  });
  try {
    // This RPC is public. Do not fetch a session, draft titles or editor fields.
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const request = supabase.rpc("get_published_learn_content", { requested_kind: kind })
      .select("kind,slug,status,sort_order,published_content:content,is_archived")
      .abortSignal(controller.signal);
    const result = await Promise.race([request, deadline]);
    if (!result || result.error || !Array.isArray(result.data)) return null;
    return result.data.every(row => validRow(row, kind)) ? result.data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer!);
  }
});

export const getPublishedLessons = cache(async () => {
  const rows = await getPublishedLearnRows("lesson");
  return rows && mergePublishedLearnContent(defaultLearnLessons(), rows);
});

// Community uses today's devotional if the requested chapter cannot be verified.
export async function getLearnLessons() {
  return await getPublishedLessons() ?? [];
}
