import type { PracticePath } from "@/lib/learn/practice-progress";

type Stage = {
  devotion: string;
  title: string;
  reflection: string;
  practice: string;
  prayer: string;
};

export type Journey = {
  slug: "peace" | "gratitude" | "neighbours";
  title: string;
  description: string;
  stages: Stage[];
  closing: string;
};

// Stage numbers are permanent library identifiers. Keep the sequence stable.
// Each devotional supplies its own WEB text, plan day and discussion question.
export const journeys: Journey[] = [
  {
    slug: "peace",
    title: "Peace in a difficult conversation",
    description: "Prepare for a disagreement with prayer, careful listening and a clear sense of what is yours to do.",
    stages: [
      {
        devotion: "through-the-valley",
        title: "Begin with God beside you",
        reflection: "David describes green pastures and a dark valley in the same psalm. In the valley he speaks directly to the shepherd. One way to prepare for a hard conversation is to begin there, in God’s company.",
        practice: "Choose an ordinary disagreement, real or imagined. Picture the moment just before anyone speaks. Pause over the words about God being with you.",
        prayer: "Shepherd, stay close to me when I am unsure what to say.",
      },
      {
        devotion: "a-closed-door",
        title: "Name what you need",
        reflection: "Jesus describes prayer behind a closed door, away from an audience. The Father already knows what we need. We can put down the argument we have been rehearsing and speak plainly to Him.",
        practice: "Begin quietly with ‘Father, what I need most in this conversation is…’ and see what comes to mind. One word may be enough.",
        prayer: "Father, help me recognise what I need and ask for it honestly.",
      },
      {
        devotion: "after-the-mirror",
        title: "Listen before replying",
        reflection: "James asks us to be quick to hear and slow to speak. A few lines later he asks us to act on what we hear. Giving someone time to finish a thought is one small place to begin.",
        practice: "Imagine the other person explaining their concern. What might you have missed? Think of one question you could ask without assuming the answer.",
        prayer: "Lord, give me the patience to hear a whole sentence before I prepare my reply.",
      },
      {
        devotion: "before-you-press-send",
        title: "Choose a gentle opening",
        reflection: "Proverbs points to the difference a gentle answer can make. We can choose our tone even when we have little say over how someone else responds.",
        practice: "Try saying your main concern in one sentence, privately. Replace a sweeping word like ‘always’ with one specific example. Keep any boundary you need.",
        prayer: "God of wisdom, let my words be gentle and true.",
      },
      {
        devotion: "your-part-in-peace",
        title: "Recognise your part",
        reflection: "Paul makes room for limits when he writes about peace. A conversation depends on more than one person. Peace may mean taking time apart, especially when contact would put someone at risk.",
        practice: "Consider the question and opening sentence you prepared. Decide whether to use them, wait or leave the conversation alone. You can finish this journey without contacting anyone.",
        prayer: "Lord, show me what I can do for peace and help me leave the rest with You.",
      },
    ],
    closing: "Which would help you most next time, a pause for prayer, a question or a boundary?",
  },
  {
    slug: "gratitude",
    title: "Gratitude in ordinary days",
    description: "Notice the gifts behind an ordinary day and find words for thanks, even when some prayers are still unanswered.",
    stages: [
      {
        devotion: "a-gift-before-the-work",
        title: "Receive before you begin",
        reflection: "Ephesians speaks of the good God has prepared for us to do. Read back to verses 8–9. Before the work comes the gift of grace through faith in Christ.",
        practice: "Think about the first task on your list. Before you start, take a moment to thank God for one gift you could never earn.",
        prayer: "God, thank You for Your kindness to me in Jesus before I have done a single thing today.",
      },
      {
        devotion: "close-to-the-vine",
        title: "Trace a gift to its source",
        reflection: "A branch receives its life from the vine. Jesus uses this image to invite His disciples to remain close to Him. Even an ordinary act of patience can be a reason to give thanks.",
        practice: "Recall a kind moment you witnessed recently. What made it possible? Take a moment to thank Jesus for the good you saw.",
        prayer: "Jesus, keep me close to You and help me notice the fruit of Your love.",
      },
      {
        devotion: "a-body-with-many-parts",
        title: "Notice the unseen work",
        reflection: "In Paul’s picture of a body, the eye needs the hand. Even the parts that seem weaker are necessary. Think of the quiet work behind something you use every day.",
        practice: "Choose an object within reach. Think of someone who helped make, carry, mend or clean it. Offer a few words of thanks to God for that person.",
        prayer: "Lord, help me value the people whose work I rarely see.",
      },
      {
        devotion: "a-long-wait",
        title: "Leave room for sorrow",
        reflection: "David’s song begins with questions about a wait that feels endless. By the end he can sing about God’s goodness. The psalm keeps both parts of his prayer together.",
        practice: "Read the opening question and then the last line. Spend a minute with whichever feels closer to your day. If thanks feels difficult, you can stay with the question.",
        prayer: "God, hear what hurts today as well as what brings me joy.",
      },
      {
        devotion: "when-someone-else-succeeds",
        title: "Make thanks a habit",
        reflection: "Paul describes the fruit of the Spirit and warns against envy. Noticing kindness or patience in another person can give us a reason to rejoice with them.",
        practice: "Choose a familiar moment, such as putting away a cup. The next time it comes round, recall one quality from this passage that you noticed in someone and thank God for it.",
        prayer: "Holy Spirit, open my eyes to the good You are growing in others.",
      },
    ],
    closing: "Which ordinary moment could remind you to pause and give thanks again?",
  },
  {
    slug: "neighbours",
    title: "A place at the table",
    description: "Follow Jesus into a crowded house and imagine a gathering where a newcomer could feel at home.",
    stages: [
      {
        devotion: "a-seat-at-the-table",
        title: "Look around the table",
        reflection: "Jesus calls Levi at the tax office. Soon He is eating with tax collectors and sinners. The scribes and Pharisees ask His disciples why He eats with them. How might it feel to hear that question from a guest’s seat?",
        practice: "Picture a meal or gathering you know well. If you arrived there alone for the first time, what would help you feel you belonged?",
        prayer: "Jesus, help me see the room through the eyes of someone arriving alone.",
      },
      {
        devotion: "the-voice-by-the-road",
        title: "Let the guest speak",
        reflection: "People in the crowd try to quiet Bartimaeus. Jesus stops and asks him what he wants. That question gives Bartimaeus room to answer for himself.",
        practice: "Imagine welcoming someone to the gathering you pictured. Practise a question that leaves them a real choice, such as ‘Would you like some company or a little time to settle in?’",
        prayer: "Lord, give me the curiosity to ask and the patience to wait for an answer.",
      },
      {
        devotion: "the-best-seat",
        title: "Notice who gets the best seat",
        reflection: "In James’ example, clothes and a gold ring influence who gets a good seat. A decision that takes only a moment tells both visitors how much they are valued.",
        practice: "Picture where people usually sit. Think of one way to make a comfortable seat easy to find, even for someone who arrives late or knows nobody.",
        prayer: "God, help me offer the same care to each person who comes through the door.",
      },
      {
        devotion: "the-guest-list",
        title: "Take the pressure off",
        reflection: "Jesus challenges His host to invite people who cannot return the favour. An invitation can feel costly if a guest thinks they must bring something or host the next meal.",
        practice: "Try wording a simple invitation that makes the cost clear and leaves someone free to decline. If it is true, you could add, ‘There’s no need to bring anything.’",
        prayer: "Jesus, teach me to give freely and to welcome a neighbour’s choice.",
      },
      {
        devotion: "what-you-can-offer",
        title: "Choose one way to serve",
        reflection: "Peter brings hospitality and the gifts we use to serve each other into the same few lines. A welcome can begin with a small task long before anyone arrives.",
        practice: "Choose one idea from this journey that fits your circumstances. Take a small step, perhaps checking the directions to a familiar venue or leaving a clear path to a seat.",
        prayer: "God, show me how to use what I have to make room for someone else.",
      },
    ],
    closing: "What is one detail of a welcome you would like to remember at your next gathering?",
  },
];

export function journeyPath({ slug, title, stages }: Journey): PracticePath {
  return { slug, title, ids: stages.map((_, index) => `journey:${slug}:${index + 1}`) };
}

export const journeyCatalogue = { pathname: "/learn/journeys" } as const;

export function journeyHref(slug: string, stage: number) {
  return { ...journeyCatalogue, query: { journey: slug, stage } } as const;
}
