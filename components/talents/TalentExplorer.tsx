"use client";

import { PostExplorer, type ExplorerProps } from "@/components/posts/PostExplorer";

export function TalentExplorer(props: ExplorerProps) {
  return <PostExplorer {...props} type="talent" />;
}
