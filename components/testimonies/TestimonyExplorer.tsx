"use client";

import { PostExplorer, type ExplorerProps } from "@/components/posts/PostExplorer";

export function TestimonyExplorer(props: ExplorerProps) {
  return <PostExplorer {...props} type="testimony" />;
}
