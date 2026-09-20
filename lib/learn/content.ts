export type LearnKind = "figure" | "messenger" | "lesson";
export type LearnStatus = "draft" | "published" | "archived";

export type LearnPersonContent = {
  slug: string;
  sortOrder: number;
  name: string;
  dates: string;
  role: string;
  theme: string;
  mission: string;
  image: string;
  summary: string;
  biography: string[];
  additions: string[];
  scriptures: string[];
  videoId?: string;
  videoTitle?: string;
  videoSource?: string;
  videoTheme?: string;
};

export type LearnLessonSection = { heading: string; paragraphs: string[] };

export type LearnLessonContent = {
  slug: string;
  sortOrder: number;
  label: string;
  kicker: string;
  title: string;
  introduction: string;
  sections: LearnLessonSection[];
  scripture: string[];
  prayer: string;
};

export type LearnContentRow = {
  id?: string;
  kind: LearnKind;
  slug: string;
  title: string;
  status: LearnStatus;
  sort_order: number;
  content: LearnPersonContent | LearnLessonContent;
  published_content?: LearnPersonContent | LearnLessonContent | null;
  published_at?: string | null;
  updated_at?: string;
  is_archived?: boolean;
};

export function learnSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || `entry-${Date.now()}`;
}

export function mergePublishedLearnContent<T extends { slug: string; sortOrder: number }>(defaults: T[], rows: LearnContentRow[]) {
  const merged = new Map(defaults.map((item) => [item.slug, item]));
  for (const row of rows) {
    if (row.is_archived || row.status === "archived") {
      merged.delete(row.slug);
      continue;
    }
    const content = (row.published_content ?? row.content) as unknown as T | null;
    if (content) merged.set(row.slug, { ...content, slug: row.slug, sortOrder: row.sort_order });
  }
  return [...merged.values()].sort((left, right) => left.sortOrder - right.sortOrder);
}
