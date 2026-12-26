import { passageKey } from "@/lib/study/pairs";

// Build from known Bible references, never the current browser address.
export function explorePath(passage: string, verse?: string) {
  const key = passageKey(passage);
  return verse ? `/explore?passage=${key}&verse=${passageKey(verse)}` as const : `/explore?passage=${key}` as const;
}

export function checkPath(passage: string, verse?: string) {
  return `${explorePath(passage, verse)}#understanding` as const;
}

export function memorisePath(passage: string, verse: string) {
  return `/learn/memorise?verse=${passageKey(verse)}&passage=${passageKey(passage)}` as const;
}
