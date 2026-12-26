// Each review follows one reading. These prompts are GospelArrow commentary.
export type ReviewTheme = {
  slug: string;
  prompts: [scripture: string, prayer: string, service: string, next: string];
};

export const weeklyPrompts: Record<string, ReviewTheme["prompts"]> = {
  "come-and-see": [
    "What do you notice about the time Jesus gives the two disciples?",
    "If Jesus asked what you were looking for, how would you answer Him today?",
    "Who made time for you this week, or whose company did you miss?",
    "What would help you leave a few minutes free to listen this week?",
  ],
  "still-waters": [
    "Which image in Psalm 23 describes what you needed this week?",
    "Which part of the shepherd’s care would you like to ask God for today?",
    "When did someone help you rest, or when were you able to give someone a break?",
    "Where could you pause and remember God’s presence in the days ahead?",
  ],
  "room-to-listen": [
    "How do people speak to Bartimaeus before and after Jesus stops?",
    "What do you want to say to Jesus in your own words?",
    "Whose voice was easy to miss in a conversation this week?",
    "How could you make space for that person to speak, if they want to?",
  ],
  "grace-at-work": [
    "How does the gift in Ephesians 2:8 shape the way you read verse 10?",
    "What kindness did you receive freely this week that you could thank God for?",
    "When did helping someone feel joyful or become a burden?",
    "What could you do out of gratitude, or set down for a while?",
  ],
  "a-shared-table": [
    "What does Jesus’ picture of a doctor tell you about His choice of company?",
    "What do you hope for when you imagine sitting at that table?",
    "What helped you or someone else feel welcome this week?",
    "Where could you make room for a newcomer without drawing attention to them?",
  ],
  "quiet-prayer": [
    "Which words about the Father knowing your needs have stayed with you?",
    "If the Father already knows what you need, what would you like to say to Him?",
    "When did a quiet act of care make a difference to you?",
    "What ordinary moment could become a place for a short prayer?",
  ],
  "gentle-words": [
    "What does the picture of a tree of life in verse 4 suggest about the power of speech?",
    "Which conversation would you like to bring to God for wisdom?",
    "Where did a truthful, gentle word help you or someone else this week?",
    "What might help you pause before answering a difficult message?",
  ],
  "one-body": [
    "What does Paul say about the parts that seem weaker?",
    "Which gift in another person could you thank God for today?",
    "Where did you need help from someone different from you?",
    "How could you invite someone into a shared task and respect their choice?",
  ],
  "giving-comfort": [
    "How does comfort move from God to others in verse 4?",
    "What would you like to tell God about a sorrow that is still with you?",
    "What kind of support felt welcome this week, or what was missing?",
    "Would you like to ask for some company or offer it to someone?",
  ],
  "bread-to-share": [
    "Which of Isaiah’s pictures of freedom or practical care drew your attention?",
    "What need would you like to bring to God, including a need of your own?",
    "Where did you see a barrier that made it harder for someone to get help?",
    "What is one thing you could learn from a neighbour or a local food project?",
  ],
  "called-by-name": [
    "How does Mary’s account of Jesus change from verse 13 to verse 18?",
    "What do you long to tell Jesus as you picture Mary turning to Him?",
    "Who helped you feel remembered, or who came to mind this week?",
    "Would a quiet greeting or a little time together be welcome?",
  ],
  "all-things-new": [
    "What do you notice when the vision moves from a whole city to a person’s tears?",
    "Which loss or hope would you like to bring to God today?",
    "When did you need someone simply to stay with you?",
    "What small act of care could make a shared place more welcoming?",
  ],
};

// A separate reading for each calendar month leaves space to look further back.
export const monthlyThemes: ReviewTheme[] = [
  { slug: "close-to-the-vine", prompts: [
    "How does Jesus describe the relationship between the vine and its branches?",
    "What words of Jesus shaped your prayers this month?",
    "Where have you seen a little patience or kindness grow in a relationship?",
    "Which practice would help you stay close to Jesus in the coming month?",
  ] },
  { slug: "tears-for-a-friend", prompts: [
    "What does Jesus do when He meets Mary and the people weeping with her?",
    "Where have you needed room for grief this month?",
    "What helped you feel less alone, or what kind of company did you miss?",
    "How could you make space for someone to grieve at their own pace?",
  ] },
  { slug: "after-the-mirror", prompts: [
    "What does James say happens after someone walks away from the mirror?",
    "What did you hear in Scripture this month that you want to bring back to God?",
    "When did listening lead to a helpful action?",
    "Which one thing you have heard would you like to put into practice?",
  ] },
  { slug: "after-breakfast", prompts: [
    "What responsibility does Jesus give Peter as they talk?",
    "Which question from this conversation would you like to pray about?",
    "Who helped you begin again after a difficult moment this month?",
    "Is there a small responsibility you could share with someone you trust?",
  ] },
  { slug: "a-long-wait", prompts: [
    "What question keeps coming back in Psalm 13, and where do you hear trust?",
    "What question or word of thanks would you like to bring to God after this month?",
    "What did you learn about waiting alongside someone else?",
    "Which line could you borrow when you have few words of your own?",
  ] },
  { slug: "justice-in-small-decisions", prompts: [
    "How does Micah 6:8 answer the questions about offerings in the preceding verses?",
    "Where do you need God’s help to act justly and love mercy?",
    "Who had a say in a decision that affected them this month?",
    "What could you ask before making your next shared decision?",
  ] },
  { slug: "the-busy-house", prompts: [
    "What does Jesus acknowledge when He speaks Martha’s name twice?",
    "Which responsibilities have occupied your thoughts in prayer this month?",
    "What task would you welcome help with, or what help could you offer?",
    "When could you give Jesus your attention for a few minutes?",
  ] },
  { slug: "words-to-carry", prompts: [
    "What different ways of remembering God’s words do you see in the psalm?",
    "Which line would you like to turn into a prayer for understanding?",
    "Has a word you remembered shaped how you treated someone this month?",
    "Where could you put a verse so that you will see it again?",
  ] },
  { slug: "the-best-seat", prompts: [
    "What do the different instructions given to the two visitors reveal about the people welcoming them?",
    "What first impression would you like God to help you reconsider?",
    "Where did you see a welcome offered or withheld this month?",
    "How might you make it easier for a visitor to choose where to sit?",
  ] },
  { slug: "the-clothes-tabitha-made", prompts: [
    "What do the widows show Peter, and what does it tell you about Tabitha’s life?",
    "Whose everyday work would you like to thank God for?",
    "Which ordinary skill met a need in your community this month?",
    "What small skill could you offer, or ask someone to teach you?",
  ] },
  { slug: "your-part-in-peace", prompts: [
    "Which words in verse 18 acknowledge the limits of one person’s responsibility?",
    "What part of a difficult relationship would you like to bring to God?",
    "Who shared your joy or sorrow this month?",
    "What peaceful step is within your control, including keeping a safe boundary?",
  ] },
  { slug: "on-the-mountain", prompts: [
    "What does Jesus promise the disciples who gather on the mountain?",
    "Which hope or doubt from the past month would you like to talk over with Jesus?",
    "Who helped you learn something about following Jesus this month?",
    "What could you practise together with someone who wants to learn with you?",
  ] },
];

// Pair the reading's small action with a question to take into the next
// review. These are invitations, independent of anything a reader writes.
export const followUps: Record<string, string> = {
  "come-and-see": "When you next have a quiet minute, what would you like to ask Jesus?",
  "still-waters": "Looking back at that difficult moment, what kind of company or rest would help next time?",
  "room-to-listen": "What did you learn by giving the other person time to answer?",
  "grace-at-work": "How did that small task fit with the time and energy you had?",
  "a-shared-table": "What difference does the welcome Jesus gives at the table make to your prayer for mercy?",
  "quiet-prayer": "Which ordinary part of your day might give you a little privacy to pray again?",
  "gentle-words": "When you reread your request, what sounded clear and what still needed care?",
  "one-body": "What made asking for help easier or harder than you expected?",
  "giving-comfort": "How might you offer continued care while leaving the other person room to choose?",
  "bread-to-share": "What did you learn about the needs nearby, and what is within your means now?",
  "called-by-name": "Which words from Mary’s encounter with Jesus would you like to remember?",
  "all-things-new": "Would another time or a smaller act of care suit the week ahead?",
  "close-to-the-vine": "Which teaching of Jesus would you like to return to as the decision unfolds?",
  "tears-for-a-friend": "When grief comes to mind again, would quiet, prayer or a trusted person’s company help?",
  "after-the-mirror": "What did asking whether you understood reveal about the disagreement?",
  "after-breakfast": "What kind of welcome could you offer without asking someone to explain their absence?",
  "a-long-wait": "If you prayed those two lines again, which words would you keep or change?",
  "justice-in-small-decisions": "How could the person’s view change the next decision you make together?",
  "the-busy-house": "What did you notice when you paused before starting the task?",
  "words-to-carry": "Which part of the verse came back to you, and when would you like to read it again?",
  "the-best-seat": "What could help a visitor feel free to choose where to sit next time?",
  "the-clothes-tabitha-made": "Which detail of that person’s care could inspire something you do for someone else?",
  "your-part-in-peace": "Which boundary can help you pursue peace safely, even if the other person responds poorly?",
  "on-the-mountain": "What question would you like to bring to a future conversation about Jesus?",
};
