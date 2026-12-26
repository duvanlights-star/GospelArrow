export function findReferences(references: string[], query: string) {
  const clean = (text: string) => text.toLowerCase().replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/(\d)([a-z])/g, "$1 $2").replace(/[^a-z0-9]+/g, " ").trim();
  const target = clean(query);
  if (!target) return query.trim() ? [] : references;
  const exact: string[] = [];
  const start: string[] = [];
  const partial: string[] = [];
  for (const reference of references) {
    const key = clean(reference);
    if (key === target) exact.push(reference);
    else if (key.startsWith(target)) start.push(reference);
    else if (key.includes(target)) partial.push(reference);
  }
  return [...exact, ...start, ...partial];
}

// Alternate the gaps, keeping the opening word visible until the last step.
// Hints restore hidden words in reading order, including for two-word verses.
export function gaps(count: number, level: number, hints: number) {
  const all = level >= Math.min(3, count);
  let hidden = 0;
  return Array.from({ length: count }, (_, index) => {
    const gap = all || (level > 0 && index % 3 === 1) || (level > 1 && index % 3 === 2);
    return gap && hidden++ >= hints;
  });
}

function words(value: string) {
  return value.normalize("NFKC").match(/[\p{L}\p{M}\p{N}]+(?:['‘’][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
}

const normal = (word: string) => word.toLowerCase().replace(/['‘’]/g, "");

// Give one cue from the original verse. Never include a typed answer in the
// result, even if somebody enters personal text instead of the reading.
export function checkWording(text: string, answer: string) {
  const expected = words(text);
  const typed = words(answer).map(normal);
  if (!typed.length) return { match: false, message: "Type a few words to begin." };
  const position = expected.findIndex((word, i) => normal(word) !== typed[i]);
  // A reader may type a compound such as self-control with a space or
  // without a hyphen. Spaces between ordinary words still matter.
  const compact = (value: string) => value.normalize("NFKC").toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, "").trim().replace(/\s+/g, " ");
  if ((position < 0 && expected.length === typed.length) || compact(text) === compact(answer)) {
    return { match: true, message: "You recalled the words in order." };
  }
  if (position < 0) {
    return { match: false, message: "You have the whole verse. It ends with “" + expected.slice(-3).join(" ") + "”." };
  }
  if (!position) return { match: false, message: "Try beginning with “" + expected[0] + "”." };
  const cue = expected.slice(Math.max(0, position - 3), position).join(" ");
  return { match: false, message: "After “" + cue + "”, the next word is “" + expected[position] + "”." };
}
