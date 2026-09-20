const verses = [
  { text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" },
  { text: "I can do all things through Christ which strengtheneth me.", reference: "Philippians 4:13" },
  { text: "The Lord is my light and my salvation; whom shall I fear?", reference: "Psalm 27:1" },
  { text: "Be strong and of a good courage; be not afraid.", reference: "Joshua 1:9" },
  { text: "Cast thy burden upon the Lord, and he shall sustain thee.", reference: "Psalm 55:22" },
];

const contextualVerses = [
  { keywords: ["worship", "music", "singing"], verses: [{ text: "O come, let us sing unto the Lord: let us make a joyful noise to the rock of our salvation.", reference: "Psalm 95:1" }, { text: "Sing unto him a new song; play skilfully with a loud noise.", reference: "Psalm 33:3" }] },
  { keywords: ["preach", "evangel", "mission", "gospel"], verses: [{ text: "Go ye into all the world, and preach the gospel to every creature.", reference: "Mark 16:15" }, { text: "How beautiful are the feet of them that preach the gospel of peace.", reference: "Romans 10:15" }] },
  { keywords: ["teach", "bible", "writing"], verses: [{ text: "Thy word is a lamp unto my feet, and a light unto my path.", reference: "Psalm 119:105" }, { text: "And these words, which I command thee this day, shall be in thine heart.", reference: "Deuteronomy 6:6" }] },
  { keywords: ["prayer", "encouragement"], verses: [{ text: "Pray without ceasing.", reference: "1 Thessalonians 5:17" }, { text: "Bear ye one another's burdens, and so fulfil the law of Christ.", reference: "Galatians 6:2" }] },
  { keywords: ["healing", "health", "recovery"], verses: [{ text: "I am the Lord that healeth thee.", reference: "Exodus 15:26" }, { text: "He healeth the broken in heart, and bindeth up their wounds.", reference: "Psalm 147:3" }] },
  { keywords: ["salvation", "faith", "journey"], verses: [{ text: "Therefore if any man be in Christ, he is a new creature.", reference: "2 Corinthians 5:17" }, { text: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.", reference: "Ephesians 2:8" }] },
  { keywords: ["deliverance", "freedom", "addiction"], verses: [{ text: "If the Son therefore shall make you free, ye shall be free indeed.", reference: "John 8:36" }, { text: "The Lord is my rock, and my fortress, and my deliverer.", reference: "Psalm 18:2" }] },
  { keywords: ["provision", "answered", "prayer", "finance"], verses: [{ text: "But my God shall supply all your need according to his riches in glory by Christ Jesus.", reference: "Philippians 4:19" }, { text: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" }] },
  { keywords: ["restoration", "renewal", "return"], verses: [{ text: "He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.", reference: "Psalm 23:3" }, { text: "They that wait upon the Lord shall renew their strength.", reference: "Isaiah 40:31" }] },
];

const backgrounds = [
  "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1473177104440-ffee2f376098?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1519491050282-cf00c82424b4?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1400&q=85",
];

function chooseVerse(seed: string, context: string) {
  const value = [...seed].reduce((total, character) => total + character.charCodeAt(0), 0);
  const normalizedContext = context.toLowerCase();
  const matchingGroup = contextualVerses.find((group) => group.keywords.some((keyword) => normalizedContext.includes(keyword)));
  const versePool = matchingGroup?.verses ?? verses;
  return { verse: versePool[value % versePool.length], background: backgrounds[value % backgrounds.length] };
}

export function FaithPlaceholder({ seed, type, context = "", showVerse = true }: { seed: string; type: "talent" | "testimony"; context?: string; showVerse?: boolean }) {
  const { verse, background } = chooseVerse(seed, context);
  return <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#171720] p-5 text-center">
    <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${background}")` }} />
    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />
    {showVerse && <div className="relative max-w-md text-white"><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/75">{type === "talent" ? "A word for your gift" : "A word of encouragement"}</p><p className="mt-3 text-base font-semibold leading-6 md:text-lg">“{verse.text}”</p><p className="mt-2 text-xs font-bold tracking-wide text-white/75">{verse.reference}</p></div>}
  </div>;
}
