import "server-only";
import { cache } from "react";
import { mergePublishedLearnContent, type LearnContentRow } from "@/lib/learn/content";
import { defaultLearnLessons } from "@/lib/learn/defaults";
import { createClient } from "@/lib/supabase/server";

export const getLearnLessons = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_published_learn_content", { requested_kind: "lesson" });
  const rows: LearnContentRow[] = error || !data ? [] : data;
  return mergePublishedLearnContent(defaultLearnLessons(), rows);
});
