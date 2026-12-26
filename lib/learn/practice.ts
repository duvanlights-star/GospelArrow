// Use the permanent devotion slug so the reading, its WEB text and the
// link to its day in Follow Jesus always come from the same source.
export type QuizQuestion = {
  devotion: string;
  question: string;
  choices: [string, string, string];
  answer: number; // Zero-based index into choices.
  explanation: string;
};

export type BibleQuiz = {
  slug: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
};

export type ChallengeStep = {
  devotion: string;
  title: string;
  practice: string;
};

export type DiscipleshipChallenge = {
  slug: string;
  title: string;
  description: string;
  steps: ChallengeStep[];
};

export const quizzes: BibleQuiz[] = [
  {
    slug: "meeting-jesus",
    title: "Meeting Jesus",
    description: "Follow five encounters with Jesus, from a first conversation on the road to a surprise outside the tomb.",
    questions: [
      {
        devotion: "an-afternoon-with-jesus",
        question: "Two of John’s disciples start following Jesus. What do they ask Him?",
        choices: ["Who sent Him", "Where He is staying", "What He is looking for"],
        answer: 1,
        explanation: "In verse 38 Jesus asks what they are looking for. They ask where He is staying, and He invites them to come and see.",
      },
      {
        devotion: "a-seat-at-the-table",
        question: "Jesus uses an example to explain why He eats with tax collectors and sinners. Which job does He mention?",
        choices: ["A shepherd", "A fisherman", "A doctor"],
        answer: 2,
        explanation: "In verse 17 Jesus says that sick people need a physician. That picture helps explain why He welcomes sinners and calls them to repentance.",
      },
      {
        devotion: "the-voice-by-the-road",
        question: "When Bartimaeus cries out again, what does Jesus ask the people to do?",
        choices: ["Call Bartimaeus over", "Clear a path through the crowd", "Bring Bartimaeus his cloak"],
        answer: 0,
        explanation: "Jesus stops and asks them to call Bartimaeus in verse 49. Then He gives Bartimaeus the chance to say what he wants.",
      },
      {
        devotion: "a-prayer-from-the-cross",
        question: "One of the men beside Jesus on the cross asks Him to save them. What does the other man ask?",
        choices: ["To be taken down", "To be remembered", "To be forgiven"],
        answer: 1,
        explanation: "In verse 42 he asks Jesus to remember him when He comes into His Kingdom. Jesus promises that they will be together in Paradise.",
      },
      {
        devotion: "when-mary-hears-her-name",
        question: "Outside the tomb, who does Mary Magdalene first think Jesus is?",
        choices: ["The gardener", "A guard", "An angel"],
        answer: 0,
        explanation: "Verse 15 says Mary thinks He is the gardener. Then Jesus says her name, and Mary calls Him Teacher.",
      },
    ],
  },
  {
    slug: "prayer-and-faith",
    title: "Prayer and faith",
    description: "Visit a quiet place with Jesus and listen to a psalmist who still has questions for God.",
    questions: [
      {
        devotion: "before-the-day-fills-up",
        question: "Where does Jesus go to pray while it is still dark?",
        choices: ["A synagogue", "A nearby town", "A deserted place"],
        answer: 2,
        explanation: "In verse 35 Jesus goes out to a deserted place to pray. The towns and synagogues come later in the story.",
      },
      {
        devotion: "a-closed-door",
        question: "According to Jesus, when does the Father know what people need?",
        choices: ["Before they ask", "When they close the door", "As they finish praying"],
        answer: 0,
        explanation: "Jesus says in verse 8 that the Father already knows what we need before we ask. A simple prayer is welcome.",
      },
      {
        devotion: "a-long-wait",
        question: "After asking how long his sorrow will last, what does the psalmist say he trusts in?",
        choices: ["His own strength", "His friends’ advice", "God’s loving kindness"],
        answer: 2,
        explanation: "In verse 5 the psalmist puts his trust in God’s loving kindness. His questions and his trust both belong in the same prayer.",
      },
      {
        devotion: "close-to-the-vine",
        question: "In Jesus’ picture of the vine and its branches, who is the farmer?",
        choices: ["Jesus Himself", "His Father", "One of His disciples"],
        answer: 1,
        explanation: "In verse 1 Jesus calls Himself the true vine and His Father the farmer. Later He describes His followers as the branches.",
      },
      {
        devotion: "a-gift-before-the-work",
        question: "How does Ephesians describe being saved by grace through faith?",
        choices: ["A gift from God", "A reward for good works", "A sign of great wisdom"],
        answer: 0,
        explanation: "Verse 8 calls it God’s gift. Verse 10 goes on to describe the good works God has prepared for us to do.",
      },
    ],
  },
  {
    slug: "loving-neighbours",
    title: "Loving our neighbours",
    description: "Look for signs of love in ordinary choices, from who gets a good seat to what a neighbour made by hand.",
    questions: [
      {
        devotion: "after-the-mirror",
        question: "James says to be slow to speak and slow to anger. What should we be quick to do?",
        choices: ["Give an answer", "Listen", "Offer advice"],
        answer: 1,
        explanation: "In verse 19 James asks his readers to be quick to hear. Listening comes first in his advice about speaking and anger.",
      },
      {
        devotion: "the-best-seat",
        question: "In James’ example of favouritism, who is offered a good seat?",
        choices: ["A visitor in worn clothes", "The speaker for the day", "A visitor wearing a gold ring"],
        answer: 2,
        explanation: "In verses 2–3 the visitor with the gold ring and fine clothes gets special attention. James asks his readers to notice how they treat the poorer visitor.",
      },
      {
        devotion: "justice-in-small-decisions",
        question: "Micah speaks of acting justly and loving mercy. How does he say to walk with God?",
        choices: ["Boldly", "Humbly", "Quietly"],
        answer: 1,
        explanation: "Verse 8 brings three things together. Acting justly and loving mercy belong alongside walking humbly with God.",
      },
      {
        devotion: "the-clothes-tabitha-made",
        question: "When Peter arrives in Joppa, what do the widows show him?",
        choices: ["Clothes Tabitha made", "Baskets of bread", "Letters from the disciples"],
        answer: 0,
        explanation: "In verse 39 the widows show Peter tunics and other garments. The clothes give us a glimpse of the care Tabitha showed in her lifetime.",
      },
      {
        devotion: "a-body-with-many-parts",
        question: "Paul compares the community to a body. How does he describe the parts that seem weaker?",
        choices: ["Able to manage on their own", "Ready to take the lead", "Necessary to the body"],
        answer: 2,
        explanation: "Verse 22 says those parts are necessary. Think of the eye and the hand in the previous verse and how much they need each other.",
      },
    ],
  },
];

export const challenges: DiscipleshipChallenge[] = [
  {
    slug: "meeting-jesus",
    title: "Spend time with Jesus",
    description: "Visit five Gospel scenes at your own pace. Try a small way of following Jesus in the middle of an ordinary day.",
    steps: [
      {
        devotion: "the-busy-house",
        title: "Take a seat with Mary",
        practice: "Mary sits at Jesus’ feet to listen. Imagine sitting beside her. Read His reply to Martha and choose a phrase you would like to hear again today.",
      },
      {
        devotion: "putting-things-right",
        title: "Imagine a visit",
        practice: "Zacchaeus welcomes Jesus into his home. Picture Jesus at your kitchen table. What part of your day would you like to tell Him about? Try saying it silently.",
      },
      {
        devotion: "tears-for-a-friend",
        title: "Pause with Jesus",
        practice: "When Jesus sees Mary and the people with her weeping, He weeps too. Spend a quiet moment asking Him to be near those who are grieving today.",
      },
      {
        devotion: "after-breakfast",
        title: "Take care of someone",
        practice: "Jesus asks Peter to look after His sheep. Think of someone you see regularly. Choose one small task that could ease their day, perhaps getting the kettle ready for their next cup of tea.",
      },
      {
        devotion: "on-the-mountain",
        title: "Bring a question",
        practice: "Some of the disciples on the mountain have doubts. Think of one question you would like to ask Jesus. Read His closing promise again with that question in mind.",
      },
    ],
  },
  {
    slug: "prayer-and-faith",
    title: "Find words for prayer",
    description: "Try five ways to pray with Scripture. A few quiet words are enough, and you can return to any step you find helpful.",
    steps: [
      {
        devotion: "through-the-valley",
        title: "Speak to the shepherd",
        practice: "Notice how the psalmist begins to speak directly to God in verse 4. Try that change yourself. Choose one thing the shepherd does in verses 2–3 and thank God for it in your own words.",
      },
      {
        devotion: "words-to-carry",
        title: "Ask to learn",
        practice: "The writer asks God to teach him. Pick a line that catches your attention. Begin a prayer with the words ‘Teach me’ and finish it in your own way.",
      },
      {
        devotion: "when-someone-else-succeeds",
        title: "Pray before a conversation",
        practice: "Choose one fruit of the Spirit, perhaps patience or gentleness. Ask God to help you practise it in your next conversation. Imagine what your first few words might sound like.",
      },
      {
        devotion: "comfort-to-pass-on",
        title: "Ask for comfort",
        practice: "Paul calls God the Father of mercies. Pause for a moment with that name. Ask for comfort for yourself or for someone whose day has been hard.",
      },
      {
        devotion: "a-future-with-god",
        title: "Look ahead in hope",
        practice: "Picture God wiping away tears in John’s vision. Think of a place in the world that longs for peace. Hold it in prayer for a minute, even if you have no words.",
      },
    ],
  },
  {
    slug: "loving-neighbours",
    title: "Make room for a neighbour",
    description: "Explore five everyday ways to care for people around you. Adapt each idea to your time, energy and circumstances.",
    steps: [
      {
        devotion: "before-you-press-send",
        title: "Try a gentler answer",
        practice: "Proverbs describes the power of a gentle answer. Practise a calm way to say no to an everyday request. A kind reply can still set a clear boundary.",
      },
      {
        devotion: "your-part-in-peace",
        title: "Share in someone’s joy",
        practice: "Paul invites us to rejoice with others. Recall a piece of good news you heard recently. Take a moment to thank God for the joy it brought someone else.",
      },
      {
        devotion: "bread-to-share",
        title: "Think about the next meal",
        practice: "Isaiah speaks of sharing bread with hungry people. Find out where someone nearby could get a free meal. If that is difficult today, pause at your next meal to pray for neighbours who are hungry.",
      },
      {
        devotion: "the-guest-list",
        title: "Plan a welcome",
        practice: "Jesus asks His host to invite people who cannot repay him. Imagine a gathering where no one has to spend anything to join in. Choose one idea you could use next time.",
      },
      {
        devotion: "what-you-can-offer",
        title: "Put a skill to use",
        practice: "Peter writes about using gifts to serve one another. Give five minutes to a task you know how to do, perhaps tidying a shared shelf or making a set of directions clearer for the next person.",
      },
    ],
  },
];
