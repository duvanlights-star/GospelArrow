import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessibilityButton } from "@/components/layout/Accessibility";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Dawn } from "@/components/gospel/Dawn";
import { LanguageLinks } from "@/components/gospel/LanguageLinks";
import { Listen } from "@/components/gospel/Listen";
import { GuideTools } from "@/components/gospel/GuideTools";
import { guides } from "@/lib/gospel/guides";
import { guidePath, isLanguage, languages, localeIds } from "@/lib/gospel/languages";
import { guideMetadata, guideSections, narration } from "@/lib/gospel/publication";
import { absoluteUrl } from "@/lib/seo";
import styles from "./reader.module.css";

type Props = { params: Promise<{ language: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return localeIds.map(language => ({ language }));
}

async function getLocale({ params }: Props) {
  const { language } = await params;
  if (!isLanguage(language)) notFound();
  return language;
}

export async function generateMetadata(props: Props) {
  return guideMetadata(await getLocale(props));
}

export default async function GuidePage(props: Props) {
  const locale = await getLocale(props);
  const ui = languages[locale];
  const guide = guides[locale];
  const sections = guideSections(locale);
  const url = absoluteUrl(guidePath(locale));
  const number = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-arab" : locale);
  const contents = [
    ...sections.map((section, index) => ({ id: "reading-" + (index + 1), title: section.title })),
    { id: "prayer", title: guide.prayerTitle }, { id: "next", title: guide.nextTitle },
  ];
  const jumps = <>
    {contents.map(item => <a key={item.id} href={"#" + item.id}>{item.title}</a>)}
    <a href="#share">{ui.share}</a>
  </>;

  return <div id="top" className={styles.reader} lang={locale} dir={ui.dir}>
    <a className="sr-only z-50 rounded-lg bg-[var(--accent-hover)] p-3 font-bold text-black focus:not-sr-only focus:fixed focus:top-3 focus:start-3" href="#guide">{ui.skip}</a>
    <header className="border-b border-[var(--border-subtle)] py-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <Link href="/" prefetch={false} aria-label={`GospelArrow · ${ui.home}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-bold text-[var(--cream)]">
          <BrandIcon className="size-9 rounded-xl" /><bdi lang="en">GospelArrow</bdi>
        </Link>
        <div className="order-last w-full lg:order-0 lg:w-auto"><LanguageLinks current={locale} /></div>
        <AccessibilityButton locale={locale} />
      </div>
    </header>
    <main id="guide" tabIndex={-1}>
      <div className={styles.hero}>
        <div>
          <h1>{guide.title}</h1>
          <p>{guide.intro}</p>
        </div>
        <Dawn className={styles.dawn} />
      </div>
      <div className={styles.tools}>
        <Listen key={locale} locale={locale} paragraphs={narration(locale)} />
        <a download href={guidePath(locale) + "/guide.txt"} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline">
          <svg aria-hidden="true" className="size-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
          </svg>{ui.download}
        </a>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">{ui.about}</p>
      <div className={styles.columns}>
        <nav className={styles.contents} aria-labelledby="contents">
          <h2 id="contents">{ui.contents}</h2>
          {jumps}
        </nav>
        <details className={styles.mobileContents}>
          <summary>{ui.contents}</summary>
          <nav aria-label={ui.contents}>{jumps}</nav>
        </details>
        <article className={styles.article}>
          {sections.map((section, index) => (
            <section id={contents[index].id} key={section.passage}>
              <h2><span aria-hidden="true">{number.format(index + 1)}</span>{section.title}</h2>
              <p>{section.body}</p>
              <details>
                <summary><bdi>{section.reference}</bdi><span className="print:hidden"> · {ui.bible}</span></summary>
                <blockquote lang="en" dir="ltr">
                  <cite>{section.passage} · World English Bible</cite>
                  {section.verses.map(verse => <span key={verse.number}><sup>{verse.number}</sup> {verse.text} </span>)}
                </blockquote>
              </details>
            </section>
          ))}
          <section id="prayer" className={styles.prayer}>
            <h2>{guide.prayerTitle}</h2>
            <p>{guide.prayer}</p>
          </section>
          <section id="next">
            <h2>{guide.nextTitle}</h2>
            <p>{guide.next}</p>
            <div className={styles.next}>
              <Link href="/learn?section=plans&plan=meet-jesus&day=1" hrefLang="en" prefetch={false}>{ui.plan}</Link>
              <Link href="/community" hrefLang="en" prefetch={false}>{ui.community}</Link>
            </div>
          </section>
          <section id="share" className="print:hidden">
            <h2>{ui.share}</h2>
            <p>{ui.invite}</p>
            <GuideTools key={locale} locale={locale} url={url} />
          </section>
        </article>
      </div>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] py-5 text-sm text-[var(--text-secondary)]">
      <span dir="ltr">{url}</span>
      <a className="inline-flex min-h-11 items-center font-semibold text-[var(--accent-hover)] underline underline-offset-4 print:hidden" href="#top">{ui.top} ↑</a>
    </footer>
  </div>;
}
