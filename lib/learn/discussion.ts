// Only the public reading identifier travels between Learn and Fellowship Chat.
export function discussionHref(id: string) {
  return { pathname: "/community", query: { discuss: id } } as const;
}

export type ReadingDiscussion = {
  id: string;
  title: string;
  passage: string;
  question: string;
  href: { pathname: "/learn"; query: Record<string, string | number> };
  context: "selected" | "daily" | "unavailable";
};
