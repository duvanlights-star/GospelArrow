import type { Verse } from "@/lib/study/readings";

// Odd positions are whole words. Keep every other character, including line
// punctuation, intact so removing the marks recovers the exact WEB wording.
export function parts(text: string) {
  return text.split(/([\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*)/gu);
}

export function wordKey(word: string) {
  return word.toLowerCase().replaceAll("’", "'");
}

const smallWords = new Set("a an and are as at be but by for from he her him his i in is it of on or that the them they to was were with you your".split(" "));
type Word = { key: string; label: string; count: number; lines: number[] };

export function traceWords(verses: Verse[]) {
  const words = new Map<string, Word>();
  const rows = verses.map(({ text }, index) => {
    const row: Word[] = [];
    for (const [part, label] of parts(text).entries()) {
      if (part % 2 === 0) continue;
      const key = wordKey(label);
      let word = words.get(key);
      if (!word) {
        word = { key, label, count: 0, lines: [] };
        words.set(key, word);
      }
      word.count++;
      if (word.lines.at(-1) !== index) {
        word.lines.push(index);
        row.push(word);
      }
    }
    return row;
  });
  // Suggest repeated words with substance first, but let the reader follow any word.
  for (const row of rows) row.sort((a, b) =>
    Number(smallWords.has(a.key)) - Number(smallWords.has(b.key)) ||
    b.lines.length - a.lines.length || b.count - a.count);
  return { rows, words };
}
