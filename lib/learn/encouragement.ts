import { readingPlans } from "@/lib/learn/devotions";
import { dailyReading, planHref } from "@/lib/learn/reading-schedule";

type Encouragement = {
  title: string;
  message: string;
  practice: string;
  prayer: string;
};

// Keep editorial words separate from the WEB passage. A shared link uses
// the permanent devotional slug, even after the UTC daily reading changes.
export const encouragements: Record<string, Encouragement> = {
  "an-afternoon-with-jesus": {
    title: "A question is a beginning",
    message: "The first two followers in this story have a question for Jesus. He makes time for them. Your curiosity is a good place to begin.",
    practice: "Choose one question you would like to explore as you read about Jesus.",
    prayer: "Jesus, meet me in my curiosity and help me take the next step towards You.",
  },
  "a-seat-at-the-table": {
    title: "Welcome at the table",
    message: "Jesus sees Levi at work and calls him to follow. An ordinary working day can be a place to hear His invitation.",
    practice: "Before the next routine job, pause and ask how you might follow Jesus while doing it.",
    prayer: "Lord, help me hear Your call in the middle of familiar things.",
  },
  "the-voice-by-the-road": {
    title: "Time to be heard",
    message: "In a crowd full of opinions, Jesus stops to hear what Bartimaeus wants. You can put your own request into words, however simple.",
    practice: "Try a prayer that begins with ‘Jesus, I would like…’ and finish it in your own way.",
    prayer: "Jesus, thank You for stopping to listen. Give me courage to ask for help.",
  },
  "tears-for-a-friend": {
    title: "When words run out",
    message: "Jesus weeps among people who are grieving. If today brings tears, there is room for them in prayer.",
    practice: "Take a quiet moment. If words feel hard to find, let the two words of John 11:35 be enough for now.",
    prayer: "Jesus, sit with all who are missing someone today.",
  },
  "a-prayer-from-the-cross": {
    title: "A few words of hope",
    message: "The man beside Jesus makes one brief request. Jesus promises they will be together in Paradise. Even a very short prayer can hold hope.",
    practice: "Choose a few words you could pray while you wait for the kettle or the bus.",
    prayer: "Jesus, remember me in Your mercy when all I have is a few words.",
  },
  "when-mary-hears-her-name": {
    title: "A familiar voice",
    message: "Mary is still in tears when the risen Jesus speaks her name. Easter hope can reach us in the middle of sorrow.",
    practice: "Read the moment when Mary turns. Spend a minute with the change from searching for Jesus to speaking with Him.",
    prayer: "Risen Lord, help me listen for You when grief fills my thoughts.",
  },
  "after-breakfast": {
    title: "Love in the next small task",
    message: "Jesus turns Peter’s words of love into a call to care for His flock. The next small act of care you offer can be a way of loving Jesus.",
    practice: "Choose one everyday task you could take off someone else’s hands, if they would welcome it.",
    prayer: "Jesus, let my love for You be felt by the people in my care.",
  },
  "through-the-valley": {
    title: "Company in the valley",
    message: "The shepherd in Psalm 23 stays close on the darkest stretch of the path. You can ask for His company one step at a time.",
    practice: "Read verse 4 once slowly. Pick out the words that speak of the shepherd’s presence.",
    prayer: "Shepherd, walk with me through this part of the day.",
  },
  "a-long-wait": {
    title: "An honest prayer",
    message: "David brings the same question to God four times. If you have asked it before, you can still bring it to Him today.",
    practice: "Give an unanswered question a little space in prayer. You can leave it open.",
    prayer: "God of kindness, hear me again while I wait.",
  },
  "a-closed-door": {
    title: "A quiet place to begin",
    message: "Jesus describes a Father who knows our needs before we ask. You can speak plainly, even if your thoughts are still untidy.",
    practice: "Find a brief pause between tasks. Put one thought into a sentence addressed to God.",
    prayer: "Father, thank You for knowing what I am still trying to say.",
  },
  "words-to-carry": {
    title: "Something worth keeping",
    message: "The writer of Psalm 119 treasures God’s word in the heart. One line you return to can give you something good to think about all day.",
    practice: "Read verses 9–16 and choose one word to recall when you next unlock your phone.",
    prayer: "God, bring Your words to mind when I have a choice to make.",
  },
  "the-busy-house": {
    title: "A pause among the chores",
    message: "Jesus notices how much Martha is carrying. In a house full of work, He makes space for Mary to listen.",
    practice: "Let one task that can wait stand for a minute while you listen to this passage.",
    prayer: "Lord, help me receive a moment with You in the busiest part of my day.",
  },
  "before-the-day-fills-up": {
    title: "A moment before the next demand",
    message: "People are looking for Jesus while He is away praying. A quiet moment with God has a place even on a day when others need you.",
    practice: "Choose a natural pause in your day, perhaps just before a meal, for a short prayer.",
    prayer: "Father, give me clarity about what to do next.",
  },
  "close-to-the-vine": {
    title: "Life from the vine",
    message: "A branch draws life from the vine it belongs to. Jesus invites His followers to stay close to Him as they grow.",
    practice: "Choose a familiar word of Jesus and let it guide one small decision today.",
    prayer: "Jesus, keep me close to You as I go about my work.",
  },
  "a-gift-before-the-work": {
    title: "Grace comes first",
    message: "Ephesians speaks of God’s gift before it speaks of our good work. You can begin today by receiving His kindness.",
    practice: "Before looking at your list of jobs, read verses 8–10 in order and pause over the word ‘gift’.",
    prayer: "God, thank You for the grace You offer through Christ.",
  },
  "when-someone-else-succeeds": {
    title: "Small signs of growth",
    message: "Patience and gentleness are among the Spirit’s fruit. They can be as quiet as letting someone finish a sentence.",
    practice: "Try giving the next person you listen to a moment of silence before you reply.",
    prayer: "Holy Spirit, grow patience in the small exchanges of my day.",
  },
  "after-the-mirror": {
    title: "A word put into practice",
    message: "James invites us to act on what we hear. One small choice can carry a Bible reading into the rest of the day.",
    practice: "Pick one of the three instructions in verse 19 to try in a conversation.",
    prayer: "God, help me put one thing I have heard from You into practice.",
  },
  "before-you-press-send": {
    title: "A gentler way to speak",
    message: "Proverbs gives us a reason to pause before answering. A gentle voice can still speak clearly about what needs to change.",
    practice: "Practise saying one difficult sentence quietly. Notice which words you would like to keep.",
    prayer: "God of wisdom, let kindness and honesty meet in my words.",
  },
  "putting-things-right": {
    title: "Room to make amends",
    message: "Zacchaeus welcomes Jesus and speaks about making amends. The chance to put something right can begin with a small, honest decision.",
    practice: "Think of a correction you could make safely, perhaps giving someone credit for an idea.",
    prayer: "Jesus, show me a fair and thoughtful way to repair what I can.",
  },
  "your-part-in-peace": {
    title: "Peace within your reach",
    message: "Paul recognises limits in our efforts to live at peace. You can choose your own next step and leave another person’s response with God.",
    practice: "Name one choice that belongs to you. Taking more time or keeping a safe distance may be wise.",
    prayer: "Lord, give me wisdom to know my part and courage to honour my limits.",
  },
  "justice-in-small-decisions": {
    title: "Mercy in an ordinary choice",
    message: "Micah brings justice, mercy and humility together. An everyday choice about whose turn it is can be a place to practise all three.",
    practice: "Think about the next shared task. Check who has had the hardest part most often.",
    prayer: "God, help me notice what is fair and act with mercy.",
  },
  "bread-to-share": {
    title: "Something as ordinary as bread",
    message: "Isaiah speaks of worship that reaches a hungry neighbour. A simple act of practical care can be part of a life of faith.",
    practice: "At your next meal, pause to pray for people who grow, prepare and share food in your community.",
    prayer: "God, give us daily bread and generous hearts to share what we can.",
  },
  "the-guest-list": {
    title: "A welcome freely given",
    message: "Jesus describes a meal where guests are free from the pressure to return the favour. You can offer that kind of welcome in small ways.",
    practice: "Think of a way to include someone that costs them nothing, such as a seat beside you.",
    prayer: "Jesus, give me joy in offering kindness freely.",
  },
  "the-best-seat": {
    title: "The first few moments",
    message: "James asks us to notice how we greet people. A few moments of equal attention can help a newcomer feel they have a place.",
    practice: "Picture the entrance to a familiar gathering. What would help a first-time visitor find their way?",
    prayer: "Lord, help me welcome each person with the same warmth.",
  },
  "a-body-with-many-parts": {
    title: "A place for different gifts",
    message: "Paul’s picture of a body gives the ear and the eye a place of their own. Your contribution can look different from someone else’s.",
    practice: "Think of one small thing you enjoy doing that helps a group work well together.",
    prayer: "God, help me value what others bring and offer what I can.",
  },
  "what-you-can-offer": {
    title: "Strength to serve",
    message: "Peter reminds those who serve that God supplies strength. You can ask for help with the very task you are doing for someone else.",
    practice: "Choose a manageable part of a task and pause for a brief prayer before you begin.",
    prayer: "God, give me the strength I need for this small act of service.",
  },
  "the-clothes-tabitha-made": {
    title: "The kindness in a stitch",
    message: "The widows show Peter the clothes Tabitha made. An ordinary skill used with love can leave someone with a lasting memory of care.",
    practice: "Recall something made or mended for you. Take a moment to give thanks for the hands behind it.",
    prayer: "Lord, help me see how an everyday skill can become a gift to someone else.",
  },
  "comfort-to-pass-on": {
    title: "Comfort you can receive",
    message: "Paul begins with the comfort God gives us in trouble. There is room in this passage for you to be the one receiving care.",
    practice: "Consider one kind of help you would welcome today. You can simply name it to God.",
    prayer: "Father of mercies, help me receive comfort when I need it.",
  },
  "on-the-mountain": {
    title: "Questions on the mountain",
    message: "Matthew remembers that some disciples doubted when they saw the risen Jesus. His promise to stay with them comes in that very scene.",
    practice: "Read Jesus’ closing promise slowly. Carry one phrase from it into the rest of your day.",
    prayer: "Jesus, stay near me as I learn to follow You with the questions I still have.",
  },
  "a-future-with-god": {
    title: "Hope close enough to touch",
    message: "John’s vision of a new creation includes God wiping away tears. Christian hope makes room for the sorrow of one person.",
    practice: "Spend a quiet minute praying for someone who is grieving. You can include yourself.",
    prayer: "God, hold us close as we look forward to the day You make all things new.",
  },
};

const plan = readingPlans.find(item => item.slug === "follow-jesus")!;

export function dailyEncouragement(reading?: string | string[], date = new Date()) {
  const today = dailyReading(date);
  const selected = plan.days.find(day => day.slug === reading);
  const devotion = selected ?? today.devotion;
  const current = devotion.slug === today.devotion.slug;
  return {
    ...encouragements[devotion.slug],
    devotion,
    current,
    invalid: reading !== undefined && !selected,
    date: current ? today.date : undefined,
    dateLabel: current ? today.dateLabel : undefined,
    href: planHref(plan, plan.days.findIndex(day => day.slug === devotion.slug) + 1),
    path: `/learn/encouragement?reading=${devotion.slug}`,
  };
}
