import Link from "next/link";
import { AccessibilityButton } from "@/components/layout/Accessibility";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { LanguageLinks } from "@/components/gospel/LanguageLinks";
import { languages, type GuideLanguage } from "@/lib/gospel/languages";
import type { SessionId } from "@/lib/discipleship/sessions";

export function ReaderHeader({ locale, session, children }: { locale: GuideLanguage; session?: SessionId; children?: React.ReactNode }) {
  const ui = languages[locale];
  return <>
    <a className="sr-only z-50 rounded-lg bg-[var(--accent-hover)] p-3 font-bold text-black focus:not-sr-only focus:fixed focus:top-3 focus:start-3" href="#guide">{ui.skip}</a>
    <header className="border-b border-[var(--border-subtle)] py-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <Link href="/" prefetch={false} aria-label={`GospelArrow · ${ui.home}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-bold text-[var(--cream)]">
          <BrandIcon className="size-9 rounded-xl" /><bdi lang="en">GospelArrow</bdi>
        </Link>
        <div className="order-last w-full lg:order-0 lg:w-auto">{children ?? <LanguageLinks current={locale} session={session} />}</div>
        <AccessibilityButton locale={locale} />
      </div>
    </header>
  </>;
}
