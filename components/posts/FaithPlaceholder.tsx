import { scriptureHref } from "@/lib/learn/scripture";

const testimonyVerses = [
  { text: "Rejoice with those who rejoice. Weep with those who weep.", reference: "Romans 12:15", passage: "Romans 12:9–16" },
  { text: "Bear one another’s burdens, and so fulfill the law of Christ.", reference: "Galatians 6:2", passage: "Galatians 6:1–5" },
];

const talentVerses = [
  { text: "Let all that you do be done in love.", reference: "1 Corinthians 16:14", passage: "1 Corinthians 16:13–18" },
  { text: "As each has received a gift, employ it in serving one another, as good managers of the grace of God in its various forms.", reference: "1 Peter 4:10", passage: "1 Peter 4:7–11" },
];

const contextualVerses = [
  {
    categories: ["worship", "singing"],
    verses: [
      { text: "Oh come, let’s sing to Yahweh. Let’s shout aloud to the rock of our salvation!", reference: "Psalm 95:1", passage: "Psalm 95:1–7" },
      { text: "Sing to him a new song. Play skillfully with a shout of joy!", reference: "Psalm 33:3", passage: "Psalm 33:1–5" },
    ],
  },
  {
    categories: ["preaching"],
    verses: [
      { text: "Declare his glory among the nations, his marvelous works among all the peoples.", reference: "Psalm 96:3", passage: "Psalm 96:1–6" },
      { text: "Give thanks to Yahweh! Call on his name! Make his doings known among the peoples.", reference: "Psalm 105:1", passage: "Psalm 105:1–6" },
    ],
  },
  {
    categories: ["teaching", "writing"],
    verses: [
      { text: "Your word is a lamp to my feet, and a light for my path.", reference: "Psalm 119:105", passage: "Psalm 119:105–112" },
      { text: "Show me your ways, Yahweh. Teach me your paths.", reference: "Psalm 25:4", passage: "Psalm 25:1–7" },
    ],
  },
  {
    categories: ["prayer", "answered-prayer"],
    verses: [
      { text: "Pray without ceasing.", reference: "1 Thessalonians 5:17", passage: "1 Thessalonians 5:14–22" },
      { text: "Hear my cry, God. Listen to my prayer.", reference: "Psalm 61:1", passage: "Psalm 61:1–4" },
    ],
  },
  {
    categories: ["salvation", "faith-journey"],
    verses: [
      { text: "We love him, because he first loved us.", reference: "1 John 4:19", passage: "1 John 4:16–21" },
      { text: "Beloved, if God loved us in this way, we also ought to love one another.", reference: "1 John 4:11", passage: "1 John 4:7–12" },
    ],
  },
];

const backgrounds = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1473177104440-ffee2f376098?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1519491050282-cf00c82424b4?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1400&q=85",
];

type FaithPlaceholderProps = {
  seed: string;
  type: "talent" | "testimony";
  category?: string;
  showVerse?: boolean;
};

export function FaithPlaceholder({ seed, type, category = "", showVerse = true }: FaithPlaceholderProps) {
  const value = [...seed].reduce((total, character) => total + character.charCodeAt(0), 0);
  const background = backgrounds[value % backgrounds.length];
  const image = <div aria-hidden="true" className="absolute inset-0 bg-[#171720] bg-cover bg-center" style={{ backgroundImage: `url("${background}")` }} />;

  // Listing cards are already links. Keep them decorative and free of nested controls.
  if (!showVerse) return <>{image}<div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" /></>;

  const group = contextualVerses.find((item) => item.categories.includes(category.toLowerCase()));
  const verses = group?.verses ?? (type === "testimony" ? testimonyVerses : talentVerses);
  const verse = verses[value % verses.length];

  return (
    <div className="relative flex w-full items-center justify-center self-stretch px-5 pt-6 pb-16 text-center text-white">
      {image}
      <div aria-hidden="true" className="absolute inset-0 bg-black/60" />
      <figure className="relative z-10 max-w-lg">
        <p className="text-xs font-semibold tracking-wide text-[var(--accent-hover)]">Scripture selected by GospelArrow</p>
        <blockquote className="mt-2 font-serif text-lg leading-snug text-balance md:text-2xl">“{verse.text}”</blockquote>
        <figcaption className="mt-1 text-xs leading-5">
          <a
            href={scriptureHref(verse.passage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded py-2 underline decoration-white/60 underline-offset-4 hover:decoration-white"
          >
            {verse.reference} · World English Bible <span aria-hidden="true">↗</span>
            <span className="sr-only">. Read {verse.passage} on Bible Gateway in a new tab.</span>
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
