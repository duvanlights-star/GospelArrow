export type ReadingFocus = "explore" | "prayer" | "hope" | "service";

export const readingFocuses: {
  id: ReadingFocus;
  label: string;
  description: string;
  suggestions: string[];
}[] = [
  {
    id: "explore",
    label: "Explore the Gospel",
    description: "Meet the people who spoke with Jesus on the road, at the cross and after His resurrection.",
    suggestions: [
      "devotion:an-afternoon-with-jesus",
      "lesson:gospel",
      "lesson:spirit",
      "devotion:a-prayer-from-the-cross",
      "lesson:resurrection",
      "devotion:after-breakfast",
      "devotion:on-the-mountain",
    ],
  },
  {
    id: "prayer",
    label: "Learn to pray",
    description: "Start with the prayer Jesus taught and explore how to pray in busy moments and long waits.",
    suggestions: [
      "lesson:prayer",
      "devotion:before-the-day-fills-up",
      "devotion:the-busy-house",
      "devotion:words-to-carry",
      "devotion:a-long-wait",
      "devotion:close-to-the-vine",
    ],
  },
  {
    id: "hope",
    label: "Find hope",
    description: "Read about God’s care in the Psalms, the tears Jesus shared and the hope of a new creation.",
    suggestions: [
      "devotion:through-the-valley",
      "lesson:kingdom",
      "devotion:tears-for-a-friend",
      "devotion:when-mary-hears-her-name",
      "devotion:comfort-to-pass-on",
      "devotion:a-future-with-god",
    ],
  },
  {
    id: "service",
    label: "Serve others",
    description: "Discover ways to love a neighbour through listening, sharing a meal and putting gifts to work.",
    suggestions: [
      "lesson:neighbour",
      "devotion:the-voice-by-the-road",
      "devotion:justice-in-small-decisions",
      "devotion:the-guest-list",
      "devotion:a-body-with-many-parts",
      "devotion:what-you-can-offer",
      "devotion:the-clothes-tabitha-made",
    ],
  },
];

export const discussionQuestions: Record<string, string> = {
  "lesson:gospel": "What does Jesus see in Zacchaeus that the crowd seems to miss?",
  "lesson:spirit": "How might the sound of the wind help Nicodemus understand the work of the Spirit?",
  "lesson:kingdom": "Why might Jesus point to birds and flowers when talking about tomorrow’s worries?",
  "lesson:resurrection": "What changes for the women at the tomb when they remember Jesus’ words?",
  "lesson:neighbour": "How does Jesus change the question about neighbours by the end of the story?",
  "lesson:prayer": "How does Jesus make room for other people’s needs in a prayer said behind a closed door?",

  "devotion:an-afternoon-with-jesus": "What might have made Andrew so keen to introduce his brother to Jesus?",
  "devotion:a-seat-at-the-table": "How does Jesus’ picture of a doctor explain His choice of dinner companions?",
  "devotion:the-voice-by-the-road": "What difference does it make that Jesus lets Bartimaeus say what he wants?",
  "devotion:tears-for-a-friend": "What do the people standing near Mary learn about Jesus from His tears?",
  "devotion:a-prayer-from-the-cross": "How does Jesus’ reply go beyond what the man beside Him asks for?",
  "devotion:when-mary-hears-her-name": "How does Mary’s message change after Jesus calls her by name?",
  "devotion:after-breakfast": "Why might Jesus keep bringing Peter’s attention back to the flock?",
  "devotion:through-the-valley": "What changes in the valley when David starts speaking directly to the shepherd?",
  "devotion:a-long-wait": "How does this psalm make room for both hard questions and a song of trust?",
  "devotion:a-closed-door": "What might a closed door make possible for someone learning to pray?",
  "devotion:words-to-carry": "Why might the writer compare the joy of learning God’s ways to finding riches?",
  "devotion:the-busy-house": "What does Jesus notice about Martha when she asks for help with the work?",
  "devotion:before-the-day-fills-up": "After His time in prayer, what reason does Jesus give for going to other towns?",
  "devotion:close-to-the-vine": "What does the connection between a vine and its branches tell us about following Jesus?",
  "devotion:a-gift-before-the-work": "How does starting with God’s generosity shape the way Paul talks about good work?",
  "devotion:when-someone-else-succeeds": "Which fruit of the Spirit might help a group celebrate someone else’s success?",
  "devotion:after-the-mirror": "How does James use a mirror to explain the gap between listening and acting?",
  "devotion:before-you-press-send": "What might a gentle reply sound like when two people still disagree?",
  "devotion:putting-things-right": "What could Zacchaeus’ offer of repayment mean to someone he had overcharged?",
  "devotion:your-part-in-peace": "What limits does Paul recognise when he encourages people to make peace?",
  "devotion:justice-in-small-decisions": "How might humility help a group make a fair decision when opinions differ?",
  "devotion:bread-to-share": "Why does Isaiah bring up hunger and freedom in a passage about fasting?",
  "devotion:the-guest-list": "How might a meal feel different if nobody expected an invitation in return?",
  "devotion:the-best-seat": "What might each visitor learn about this gathering from the welcome they receive?",
  "devotion:a-body-with-many-parts": "What could the eye and the hand teach a church about needing each other?",
  "devotion:what-you-can-offer": "How might a simple act of hospitality help someone recognise God’s grace?",
  "devotion:the-clothes-tabitha-made": "What do Tabitha’s handmade clothes tell Peter about the way she lived out her faith?",
  "devotion:comfort-to-pass-on": "How does the comfort Paul receives from God reach other people?",
  "devotion:on-the-mountain": "What stands out about the way Jesus speaks to a group that includes people with doubts?",
  "devotion:a-future-with-god": "Why might a vision of a whole new creation include the small detail of wiping away tears?",
};
