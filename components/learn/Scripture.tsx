import { BookIcon } from "@/components/ui/Icons";
import { featuredVerses, scriptureHref } from "@/lib/learn/scripture";

function PassageLink({ reference, primary = false }: { reference: string; primary?: boolean }) {
  return (
    <a
      href={scriptureHref(reference)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-[var(--accent-hover)] underline decoration-[var(--accent)]/40 underline-offset-4 transition hover:text-white hover:decoration-white"
    >
      {primary && <BookIcon className="mr-1 h-4 w-4 shrink-0" />}
      <span className="[overflow-wrap:anywhere]">{primary && "Read "}{reference}</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-3.5 w-3.5 shrink-0">
        <path d="M4 12 12 4M4.5 4H12v7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only"> on Bible Gateway, World English Bible (opens in a new tab)</span>
    </a>
  );
}

export function FeaturedScripture({ reference }: { reference: string }) {
  const key = reference.trim().replace(/[-—]/g, "–");
  const excerpt = Object.hasOwn(featuredVerses, key) ? featuredVerses[key] : undefined;
  if (!key) return null;

  return (
    <div className="rounded-r-xl border-l-2 border-[var(--accent)] bg-gradient-to-r from-[var(--accent)]/10 to-[var(--accent)]/[0.025] px-5 py-3 sm:px-7">
      {excerpt && (
        <figure className="pt-2">
          <blockquote cite={scriptureHref(reference)} className="font-serif text-xl leading-relaxed text-[var(--cream)] sm:text-2xl">
            “{excerpt.text}”
          </blockquote>
          <figcaption className="my-2 text-sm text-[var(--text-secondary)]">
            {excerpt.verse} <span aria-hidden="true">·</span> World English Bible
          </figcaption>
        </figure>
      )}
      <PassageLink reference={reference} primary />
    </div>
  );
}

export function ScriptureLinks({ references, heading = "Further reading", level = "h2" }: { references: string[]; heading?: string; level?: "h2" | "h3" }) {
  const Heading = level;
  const passages = [...new Set(references.map((ref) => ref.trim()).filter(Boolean))];
  if (!passages.length) return null;
  return (
    <section>
      <Heading className="text-lg font-bold text-[var(--text-primary)]">{heading}</Heading>
      <ul className="mt-1 flex flex-wrap gap-x-6">
        {passages.map((ref) => <li key={ref}><PassageLink reference={ref} /></li>)}
      </ul>
      <p className="text-xs leading-5 text-[var(--text-muted)]">Passages open in a new tab on Bible Gateway.</p>
    </section>
  );
}
