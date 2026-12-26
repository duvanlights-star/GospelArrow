import { studyPath } from "@/lib/discipleship/paths";
import type { SessionId } from "@/lib/discipleship/sessions";
import Link from "next/link";
import { guidePath, languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";
import { Globe } from "@/components/ui/Icons";

export function LanguageLinks({ current, session }: { current?: GuideLanguage; session?: SessionId }) {
  return <nav aria-label={current ? languages[current].choose : "Read the Gospel in your language"}
    className={"items-center text-sm font-semibold text-[var(--text-secondary)] " + (current
      ? "grid grid-cols-3 gap-x-2 max-[21rem]:text-[.8125rem] sm:flex sm:flex-wrap sm:gap-x-4"
      : "grid grid-cols-2 gap-x-1 @min-[19rem]:grid-cols-3 @min-[43rem]:flex @min-[43rem]:flex-wrap @min-[43rem]:gap-x-4")}>
    {!current && <Link href="/gospel" prefetch={false} className="col-span-full inline-flex min-h-11 items-center gap-2 text-[var(--accent-hover)] underline-offset-4 hover:underline">
      <Globe /> Gospel in 6 languages
    </Link>}
    {localeIds.map(id => <Link key={id} href={session ? studyPath(id, session) : guidePath(id)} lang={id} hrefLang={id} dir={languages[id].dir}
      prefetch={false} aria-current={current === id ? "page" : undefined}
      className="inline-flex min-h-11 items-center justify-center [overflow-wrap:anywhere] underline-offset-[6px] hover:text-[var(--text-primary)] hover:underline aria-[current=page]:text-[var(--accent-hover)] aria-[current=page]:underline">
      {languages[id].name}
    </Link>)}
  </nav>;
}
