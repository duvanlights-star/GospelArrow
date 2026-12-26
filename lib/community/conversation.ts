import type { ReadingDiscussion } from "@/lib/learn/discussion";

export const starters = [
  { id: "reading", label: "Bible reading" },
  { id: "prayer", label: "Prayer", question: "How could we pray this week for people who feel overlooked?" },
  { id: "encouragement", label: "Encouragement", question: "What small act of kindness could help a newcomer feel welcome?" },
] as const;

export type Starter = (typeof starters)[number]["id"];

export function starterId(value: unknown): Starter {
  return starters.find(item => item.id === value)?.id ?? "reading";
}

export function conversationPrompt(reading: ReadingDiscussion, choice: Starter) {
  const starter = starters.find(item => item.id === choice);
  if (starter && starter.id !== "reading") {
    const path = "/community?starter=" + starter.id;
    return { question: starter.question, draft: starter.question, invitation: path, returnPath: path };
  }
  const invitation = "/community?discuss=" + reading.id;
  return {
    question: reading.question,
    draft: reading.question + " (" + reading.passage + ")",
    invitation,
    returnPath: reading.context === "selected" ? invitation : "/community",
  };
}

export function starterDraft(text: string, state: {
  draft: string; input: string; canPost: boolean; sending: boolean;
}) {
  if (!state.canPost || state.sending || state.draft || state.input || !text.trim() || text.length > 500) return null;
  return text;
}
