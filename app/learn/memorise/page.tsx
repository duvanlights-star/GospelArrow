import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { MemoryReader } from "@/components/memory/MemoryReader";
import { GuideLanguageProvider } from "@/components/study/StudyLanguage";
import { linkedLanguage } from "@/lib/study/navigation";
import { memorySelection, references, starters } from "@/lib/memory/selection";
import { absoluteUrl } from "@/lib/seo";

type Props = { searchParams: Promise<{ verse?: string | string[]; passage?: string | string[]; lang?: string | string[] }> };
const title = "Memorise Scripture";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { verse } = memorySelection((await searchParams).verse);
  return {
    title: verse.reference + " · " + title,
    description: "Practise a World English Bible verse, read its setting and choose when to revisit it.",
    alternates: { canonical: absoluteUrl("/learn/memorise") },
  };
}

function GrowingWord() {
  return (
    <svg viewBox="0 0 220 145" fill="none" aria-hidden="true" className="hidden w-[22%] max-w-48 shrink-0 @2xl:block">
      <circle cx="110" cy="72" r="68" fill="#263e35" />
      <circle cx="110" cy="72" r="58" stroke="#b1d5ad" strokeDasharray="1 6" />
      <path d="M15 88q48-8 95 14 48-22 95-14l8 40q-57-6-103 10-46-16-103-10Z" fill="#98623b" />
      <path d="M25 79q49-7 85 23v32q-42-25-94-16Z" fill="#f3d9a1" />
      <path d="M195 79q-49-7-85 23v32q42-25 94-16Z" fill="#fff1cd" />
      <path d="M38 88q27-1 57 16m-60-8q29 0 60 15m-63-7q33 0 63 14m30-14q27-17 57-16m-57 23q29-15 60-15m-60 22q30-14 63-14" stroke="#bd9157" strokeWidth="2" strokeLinecap="round" />
      <path d="M109 97Q92 54 129 23m-24 48Q94 47 77 41m31 40q14-21 34-23" stroke="#b9dd9a" strokeWidth="3" strokeLinecap="round" />
      <path d="M105 64Q78 64 66 35q33 0 39 29Z" fill="#79b693" />
      <path d="M110 78q10-32 44-25-10 26-44 25Z" fill="#a9d795" />
      <path d="M111 48q-1-26 26-32-3 23-26 32Z" fill="#e1cf76" />
      <path d="m161 24 2 9 10 2-10 2-2 9-2-9-9-2 9-2ZM57 52l2 7 6 1-6 2-2 6-1-6-7-2 7-1Z" fill="#ffda8b" />
      <path d="m151 94 9-3 6 45-6-4-4 6Z" fill="#be5738" />
    </svg>
  );
}

export default async function Memorise({ searchParams }: Props) {
  const query = await searchParams;
  const selection = memorySelection(query.verse, query.passage);
  const language = linkedLanguage(query.lang);
  return (
    <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Read, recall and revisit" }}>
      <GuideLanguageProvider key={language ?? "default"} linked={language}>
        <MemoryReader selection={selection} references={references} starters={starters}>
          <GrowingWord />
        </MemoryReader>
      </GuideLanguageProvider>
    </AppShell>
  );
}
