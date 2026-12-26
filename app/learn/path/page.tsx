import { AppShell } from "@/components/layout/AppShell";
import { LearningPath } from "@/components/learning/LearningPath";
import { paths } from "@/lib/learning/paths";
import { absoluteUrl } from "@/lib/seo";

const title = "My learning path";
const description = "Choose six Bible readings for prayer, hope, service or getting to know Jesus. Set your pace and read alone, with family or with your church.";
const url = absoluteUrl("/learn/path");
export const metadata = { title, description, alternates: { canonical: url },
  openGraph: { title, description, url }, twitter: { title, description, card: "summary" } };

type Props = { searchParams: Promise<{ continue?: string | string[] }> };

export default async function PathPage({ searchParams }: Props) {
  const continueReading = (await searchParams).continue === "1";
  return <AppShell pageHeader={{ eyebrow: "Learn", title, description: "Six readings at your pace" }}>
    <article className="@container mx-auto max-w-[74rem] [overflow-wrap:anywhere]">
      <header className="mb-5 flex items-center justify-between gap-5">
        <div>
          <p className="font-bold text-[var(--teal)]">Six readings at your pace</p>
          <h1 className="ga-display mt-2 text-4xl leading-tight text-[var(--cream)] @xl:text-6xl">{title}</h1>
          <p className="mt-3 max-w-xl text-lg leading-7 text-[var(--text-secondary)]">Choose what you’d like to explore today. Your path picks up from My library, starting with saved readings you haven’t finished.</p>
        </div>
        <svg aria-hidden="true" viewBox="0 0 270 170" className="hidden w-[28%] max-w-64 shrink-0 @2xl:block">
          <defs><clipPath id="window"><path d="M12 146C9-42 257-41 258 146Q150 188 12 146Z" /></clipPath></defs>
          <g clipPath="url(#window)">
            <path fill="#28514d" d="M0 0h270v170H0z"/>
            <g stroke="#c6a461" strokeDasharray="1 9" fill="none">
              <circle cx="153" cy="82" r="52"/><circle cx="153" cy="82" r="70"/>
            </g>
            <circle cx="153" cy="82" r="39" fill="#ffd47d" />
            <path d="M0 102l78-42 113 48 79-31v100H0" fill="#629d88"/>
            <path d="M0 151Q118 70 274 74v98H0z" fill="#307469"/>
            <path d="M0 94q130 1 270 55v24H0" fill="#143836"/>
            <path d="M165 92c-125 24 118 18 2 50q-45 11-27 30H77c-18-37 117-37 88-49-33-14-86-13 0-31" fill="#ffdc97"/>
            <path d="M10 151l20-61 20 61zm23 4 25-92 24 92zm155-7 21-62 21 62zm26 9 23-84 23 84z" fill="#102827"/>
          </g>
          <path d="M80 41q9-2 14 6 3-10 13-11m-2-9q6 0 10 5 5-7 10-7" fill="none" stroke="#ffe8b6" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </header>
      <LearningPath paths={paths} continueReading={continueReading} />
    </article>
  </AppShell>;
}
