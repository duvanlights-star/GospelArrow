import { paths } from "./paths";
import { devotions } from "@/lib/learn/devotions";

// The client only needs public titles and keys for personalised lists.
export const tracks = paths.map(({ id, label, sessions }) => ({
  id, label, sessions: sessions.map(({ id, title, passage, day }) => ({ id, title, passage, day })),
}));

export const readingList = devotions.map(({ slug, title, passage }, index) => ({
  id: "devotion:" + slug, title, passage, day: index + 1,
}));
