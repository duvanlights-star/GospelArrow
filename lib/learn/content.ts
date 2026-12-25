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
  reflection?: string;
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

// Keep spaces and blank lines while editing. Normalising on every keystroke
// would swallow the space in "1 John" and prevent adding a second passage.
export function cleanLearnDraft(draft: LearnLessonContent | LearnPersonContent) {
  function lines(items: string[]) {
    return items.map((item) => item.trim()).filter(Boolean);
  }
  function paragraphs(items: string[]) {
    return lines(items.join("\n\n").split(/\n\s*\n/));
  }
  if ("sections" in draft) {
    return {
      ...draft,
      scripture: lines(draft.scripture),
      reflection: draft.reflection?.trim(),
      sections: draft.sections.map((section) => ({ ...section, paragraphs: paragraphs(section.paragraphs) })),
    };
  }
  return {
    ...draft,
    biography: paragraphs(draft.biography),
    additions: paragraphs(draft.additions),
    scriptures: lines(draft.scriptures),
  };
}

export function learnSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || `entry-${Date.now()}`;
}

export type PublishedLearnRow = Pick<LearnContentRow, "slug" | "sort_order" | "status" | "is_archived" | "published_content">
  & Partial<Pick<LearnContentRow, "content">>;

export function mergePublishedLearnContent<T extends { slug: string; sortOrder: number }>(defaults: T[], rows: PublishedLearnRow[]) {
  const merged = new Map(defaults.map((item) => [item.slug, item]));
  for (const row of rows) {
    if (row.is_archived || row.status === "archived") {
      merged.delete(row.slug);
      continue;
    }
    // A draft can have a previously published snapshot. Never fall through
    // to the editable copy when that snapshot is missing or explicitly null.
    const content = Object.hasOwn(row, "published_content") ? row.published_content
      : row.status === "published" ? row.content : null;
    if (content) {
      const sortOrder = row.status === "draft" ? content.sortOrder : row.sort_order;
      merged.set(row.slug, { ...content, slug: row.slug, sortOrder } as unknown as T);
    }
  }
  return [...merged.values()].sort((left, right) => left.sortOrder - right.sortOrder);
}
