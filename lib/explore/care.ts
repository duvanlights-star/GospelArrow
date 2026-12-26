// Editorial notes for readers encountering a difficult line on its own.
// The keys are the full readings that contain the surrounding events.
export const careNotes: Partial<Record<string, string>> = {
  "Genesis 39:7–23": "Joseph refuses repeated sexual pressure from someone with power over him. The accusation that follows is false. Responsibility for coercion belongs to the person who uses it. You can skip this reading or turn to verse 21, where Joseph finds kindness in prison.",
  "Matthew 18:5–6": "Jesus welcomes a child and gives a severe warning about causing harm. The millstone is a warning, never an instruction to hurt yourself or anyone else. You can focus on the welcome in verse 5.",
  "Micah 6:6–8": "The speaker’s question about a firstborn child in verse 7 is part of a series of increasingly costly offers. It gives no permission to harm a child. Read the answer in verse 8 about justice, mercy and walking humbly with God.",
  "Genesis 22:1–18": "Genesis 22:1 introduces a test of Abraham. In verses 11–14 the angel stops him, Isaac is spared and a ram is offered in his place. This account gives no one permission to harm a child.",
  "2 Samuel 11–12": "These chapters describe an abuse of royal power, violence and the death of a child. In 2 Samuel 11:27 and 12:7–9, David is held responsible for his actions. Take a pause or choose another reading if you wish.",
  "Acts 2:32–41": "In Acts 2:36–39 Peter addresses the people listening to him and speaks of forgiveness. His words give no grounds for blaming Jewish people as a whole, then or now.",
  "1 Peter 4:8–11": "Read 1 Peter 4:8 alongside the welcome and mutual service in verses 9–11. Love never requires covering up harm or keeping someone from asking for help.",
};

// Keep the same editorial context when a single verse is separated from its
// reading in a search result or study sheet. Match numbered books exactly.
export function careForVerse(reference: string) {
  const [chapter, number] = reference.split(":");
  if (/^2 Samuel 1[12]$/.test(chapter)) return careNotes["2 Samuel 11–12"];
  for (const [passage, note] of Object.entries(careNotes)) {
    const [bookChapter, range] = passage.split(":");
    if (!range || chapter !== bookChapter) continue;
    const [first, last] = range.split("–").map(Number);
    if (Number(number) >= first && Number(number) <= last) return note;
  }
}
