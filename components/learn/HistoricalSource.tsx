// Match the person's name so that a renamed admin entry never inherits
// another person's historical source merely because its slug stayed the same.
const sources = new Map([
  ["Gladys Aylward", { publisher: "SOAS Library Special Collections", href: "https://blogs.soas.ac.uk/archives/2017/09/10/gladys-aylward/" }],
  ["Billy Graham", { publisher: "Billy Graham Evangelistic Association", href: "https://billygraham.org/billy-graham" }],
  ["Corrie ten Boom", { publisher: "United States Holocaust Memorial Museum", href: "https://encyclopedia.ushmm.org/content/en/article/corrie-ten-boom" }],
  ["Hudson Taylor", { publisher: "Boston University School of Theology", href: "https://www.bu.edu/missiology/missionary-biography/t-u-v/taylor-j-hudson-1832-1905/" }],
  ["William Tyndale", { publisher: "The Tyndale Society", href: "https://www.tyndale.org/help-menu/faqs-menu/m-faqs-the-life-of-wm-tyndale" }],
  ["John Wesley", { publisher: "The United Methodist Church", href: "https://www.umc.org/en/content/glossary-wesley-john" }],
  ["Amy Carmichael", { publisher: "Boston University School of Theology", href: "https://www.bu.edu/missiology/missionary-biography/c-d/carmichael-amy-beatrice-1867-1951/" }],
  ["John Bunyan", { publisher: "International John Bunyan Society", href: "https://johnbunyansociety.org/about-bunyan/" }],
]);

export function HistoricalSource({ name }: { name: string }) {
  const source = sources.get(name);
  if (!source) return null;

  return (
    <section className="border-l-2 border-[var(--accent)] pl-4">
      <h3 className="text-xs font-bold tracking-[0.14em] text-[var(--text-secondary)] uppercase">Historical source</h3>
      <a href={source.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent-hover)] transition hover:text-white">
        <span className="underline underline-offset-4">
          <span className="sr-only">Read about {name} at </span>{source.publisher}
        </span>
        <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </section>
  );
}
