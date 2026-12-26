import { devotions } from "@/lib/learn/devotions";
import { careNotes } from "@/lib/explore/care";
import { discussionQuestions, readingFocuses, type ReadingFocus } from "@/lib/learn/guidance";
import { devotionVerse, getPassage } from "@/lib/learn/readings";

// Pair each reading with a distinct scene or voice for a longer session.
// Resolve the existing library IDs and the WEB text here on the server.
const sequences: Record<ReadingFocus, [slug: string, companion: string, compare: string][]> = {
  explore: [
    ["an-afternoon-with-jesus", "Mark 1:16–20", "Who starts the conversation in each scene? What do the first disciples leave behind or make time for?"],
    ["a-seat-at-the-table", "Luke 14:12–14", "Listen to what Jesus says to His critics in Mark and to His host in Luke. Who gains a place at the table?"],
    ["the-voice-by-the-road", "Mark 10:35–45", "Jesus asks a similar question twice. How does the brothers’ request differ from the request of Bartimaeus?"],
    ["a-prayer-from-the-cross", "Ephesians 2:4–10", "What can the man beside Jesus offer Him? Trace the order of gift and good works in the letter."],
    ["when-mary-hears-her-name", "Luke 24:1–12", "What message travels from the tomb in each account? How do the people who hear it respond?"],
    ["after-breakfast", "Luke 22:54–62", "Read Peter’s three replies by the fire in Luke. How might they help us hear his conversation with Jesus in John?"],
  ],
  prayer: [
    ["before-the-day-fills-up", "Matthew 26:36–44", "Who is nearby when Jesus prays in each setting? Notice when He seeks solitude and when He asks others to stay awake."],
    ["a-closed-door", "Luke 11:1–4", "Jesus speaks about praying in secret. Which words in the prayer He teaches make room for other people?"],
    ["a-long-wait", "Romans 8:26–27", "Set the psalmist’s repeated questions beside Paul’s description of wordless groaning. Who helps when words fail?"],
    ["words-to-carry", "Deuteronomy 6:4–9", "Where does each passage say to keep God’s words? Find one way to carry them into an ordinary day."],
    ["the-busy-house", "Luke 10:25–37", "The traveller receives practical help. Mary sits and listens. What is needed in each encounter?"],
    ["close-to-the-vine", "Galatians 5:16–25", "What connects a branch to its source of life? Which fruit does Paul name in his letter?"],
  ],
  hope: [
    ["through-the-valley", "Ruth 1:1–18", "In the valley and on the road from Moab, whose presence matters? Notice what is still painful for Naomi."],
    ["tears-for-a-friend", "Romans 12:14–18", "Find the invitation about tears in Romans. What does it look like when Jesus meets Mary?"],
    ["a-gift-before-the-work", "Titus 3:4–7", "Name the source of salvation in each letter. What future does the writer of Titus look towards?"],
    ["comfort-to-pass-on", "Romans 5:1–5", "What does Paul say about comfort in one passage and hope in the other? How could we listen before offering words?"],
    ["on-the-mountain", "Exodus 3:1–12", "Moses asks who he is to go. Some disciples doubt. What assurance accompanies each commission?"],
    ["a-future-with-god", "2 Corinthians 4:16–18", "What is still unseen in Paul’s letter? What does the voice from the throne say will come to an end?"],
  ],
  service: [
    ["justice-in-small-decisions", "Leviticus 19:15–18", "What might doing justice in Micah look like when judging a dispute between neighbours?"],
    ["bread-to-share", "James 2:14–18", "What kinds of religious words or practices leave a hungry person hungry? Find an alternative in each reading."],
    ["the-guest-list", "James 2:1–5", "Who gets invited and where are they seated? Consider both moments from a guest’s point of view."],
    ["a-body-with-many-parts", "Romans 12:1–15", "Which gift named in Romans might answer a voice in Corinth that says it has no need of others?"],
    ["what-you-can-offer", "1 John 3:16–18", "Find a detail about the giver and another about a person in need. How does each letter make love visible?"],
    ["the-clothes-tabitha-made", "Acts 16:11–15", "What do the widows show Peter? What does Lydia offer the travellers? Notice how differently these women serve."],
  ],
};

export const paths = readingFocuses.map(({ id, label }) => ({
  id, label,
  sessions: sequences[id].map(([slug, companion, compare]) => {
    const day = devotions.findIndex(entry => entry.slug === slug) + 1;
    const reading = devotions[day - 1];
    const lines = reading && getPassage(reading.passage);
    const excerpt = reading && devotionVerse(reading);
    const question = discussionQuestions["devotion:" + slug];
    if (!lines || !excerpt || !question || !getPassage(companion)) throw new Error("Missing path reading " + slug);
    const { passage, title, action, verse } = reading;
    return {
      id: "devotion:" + slug, day, title, passage, lines, action, text: excerpt.text, reference: excerpt.verse, question, companion, compare,
      verse: passage.split(":")[0] + ":" + verse,
      note: careNotes[passage],
    };
  }),
}));

export type Path = (typeof paths)[number];
