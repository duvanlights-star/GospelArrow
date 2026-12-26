type WeeklyStep = { title: string; practice: string };

export type WeeklyGuideData = {
  slug: string;
  title: string;
  devotion: string;
  intro: string;
  steps: [WeeklyStep, WeeklyStep, WeeklyStep];
  prayer: string;
};

// Keep this order and these slugs stable for shared guides and progress.
// Each guide moves from reading to prayer to an act of love.
export const weeks: WeeklyGuideData[] = [
  {
    slug: "come-and-see",
    title: "An invitation to spend time",
    devotion: "an-afternoon-with-jesus",
    intro: "Two people ask Jesus where He is staying. His answer gives them a day in His company. By the end of the story Andrew has gone looking for his brother, eager for Simon to meet Jesus too.",
    steps: [
      { title: "Follow the questions", practice: "Read John 1:35–42 and pause after each question in verse 38. What does the invitation in verse 39 offer the two disciples?" },
      { title: "Give Jesus a minute", practice: "Imagine Jesus asking what you are looking for. Give Him an honest answer in a few words, or spend a minute quietly with Him." },
      { title: "Make time for someone", practice: "Offer someone a little unhurried time this week. You might put your phone away during a meal or linger over a conversation they want to finish." },
    ],
    prayer: "Jesus, thank You for making time for people with questions. Help me give someone my full attention this week.",
  },
  {
    slug: "still-waters",
    title: "Rest along the way",
    devotion: "through-the-valley",
    intro: "Before the valley and the long walk through it, David describes a place to lie down. Rest belongs in this song about following God. There may be a small way to make room for it this week.",
    steps: [
      { title: "Notice the pace", practice: "Read Psalm 23:1–6 slowly. Find the places where the shepherd leads David forward and the place where He lets him rest." },
      { title: "Pray beside the water", practice: "Picture the still waters of verse 2. Bring one part of your week that feels hurried to God and ask for His guidance." },
      { title: "Give a little breathing room", practice: "Let someone know that a non-urgent reply can wait, or take a turn at a shared task so another person can pause." },
    ],
    prayer: "Shepherd, guide my steps and teach me when to rest. Help me notice when someone beside me needs a pause too.",
  },
  {
    slug: "room-to-listen",
    title: "The voice Jesus stopped for",
    devotion: "the-voice-by-the-road",
    intro: "Bartimaeus has to raise his voice to be heard. Jesus stands still and asks what he wants. Notice how much space Mark gives this man to speak for himself.",
    steps: [
      { title: "Listen to Bartimaeus", practice: "Read Mark 10:46–52. Pick out the words Bartimaeus speaks before Jesus stops and the request he makes when they are face to face." },
      { title: "Ask for an attentive ear", practice: "Think about a place where many people speak at once. Ask Jesus to help you notice who finds it hard to be heard." },
      { title: "Give the floor back", practice: "If someone is interrupted this week, give them a chance to finish. A simple ‘What were you going to say?’ may be enough." },
    ],
    prayer: "Jesus, You heard Bartimaeus above the crowd. Help me stop and listen before I assume I know what another person needs.",
  },
  {
    slug: "grace-at-work",
    title: "Good work begins with a gift",
    devotion: "a-gift-before-the-work",
    intro: "When a list of unfinished jobs starts to feel like a verdict on your worth, read the order of these verses. Ephesians speaks first of God’s love and the gift of salvation, then of the good works He has prepared.",
    steps: [
      { title: "Look for the giver", practice: "Read Ephesians 2:4–10. In verses 4–7, find two things God has done. How do they help you read verse 10?" },
      { title: "Begin with thanks", practice: "Before starting one job, thank God for a kindness you received freely. Let the thanks stand on its own for a moment." },
      { title: "Help the next person", practice: "Do one useful thing for whoever comes next. Refill a shared supply, clear a workspace or leave a helpful instruction." },
    ],
    prayer: "God of grace, let the work I do this week grow out of the love You have already shown me in Christ.",
  },
  {
    slug: "a-shared-table",
    title: "Who is sitting with Jesus?",
    devotion: "a-seat-at-the-table",
    intro: "Mark moves quickly from Levi’s tax office to a meal with Jesus. Some onlookers question the company He keeps. Jesus answers with a picture of a doctor going where there is a need for care.",
    steps: [
      { title: "See the scene from two seats", practice: "Read Mark 2:13–17 once with Levi in mind and again from the point of view of a disciple hearing the question in verse 16." },
      { title: "Bring a first impression to God", practice: "Recall a time when a first impression of someone proved incomplete. Ask God for the humility to look again." },
      { title: "Make a welcome easier", practice: "At a gathering this week, make room for someone to join a conversation. Explain an inside joke or introduce a topic anyone can take part in." },
    ],
    prayer: "Jesus, thank You for coming close to people who need mercy. Teach me to see beyond the labels I give others.",
  },
  {
    slug: "quiet-prayer",
    title: "A prayer nobody else hears",
    devotion: "a-closed-door",
    intro: "Jesus describes prayer in a room with the door shut. The Father sees even there. If finding words feels difficult, notice what Jesus says the Father already knows.",
    steps: [
      { title: "Notice who is listening", practice: "Read Matthew 6:5–8. Who do the people in verse 5 want to notice them? Who does Jesus invite us to speak to in verse 6?" },
      { title: "Use your everyday words", practice: "Choose an ordinary need. Tell the Father about it in the words you would naturally use, then leave a little silence." },
      { title: "Offer quiet kindness", practice: "Do a small favour that needs no announcement. You might put something back where it will be easy for the next person to find." },
    ],
    prayer: "Father, You know my needs before I can explain them. Help me speak to You simply and care for others quietly.",
  },
  {
    slug: "gentle-words",
    title: "A gentle answer",
    devotion: "before-you-press-send",
    intro: "Proverbs compares gentle speech to a tree of life. A few words can give someone courage to try again. We can choose those words with care even when we cannot control the response.",
    steps: [
      { title: "Listen for the effects of speech", practice: "Read Proverbs 15:1–4. Which words describe what speech can stir up, and which words suggest something that grows?" },
      { title: "Remember a helpful voice", practice: "Recall a gentle answer that helped you. Thank God for what made that person’s words easier to hear." },
      { title: "Encourage a second attempt", practice: "When someone is learning a skill, name one thing you noticed them do well. Leave advice for a moment when they ask for it." },
    ],
    prayer: "God of wisdom, give me words that help someone find courage. Help me speak the truth with gentleness.",
  },
  {
    slug: "one-body",
    title: "A place for every part",
    devotion: "a-body-with-many-parts",
    intro: "A foot wonders whether it belongs. An eye imagines it could manage without a hand. Paul pictures a community where the very differences that trouble us are part of how we care for each other.",
    steps: [
      { title: "Hear both sides", practice: "Read 1 Corinthians 12:14–22. What does the foot say about itself in verse 15? What does Paul say about the parts that seem weaker in verse 22?" },
      { title: "Pray for a team", practice: "Think of a group that works together. Thank God for two people who contribute in quite different ways." },
      { title: "Share a task fairly", practice: "When planning a shared job, offer a choice of roles. Give others room to choose what suits them or to sit this one out." },
    ],
    prayer: "God, thank You for making room for different gifts. Help me welcome the help I need and value what each person brings.",
  },
  {
    slug: "giving-comfort",
    title: "Comfort we can pass on",
    devotion: "comfort-to-pass-on",
    intro: "Paul writes to the Corinthians as someone who has needed comfort himself. In these opening lines, receiving care and offering it to others sit close together. Some weeks we may need to spend more time receiving it.",
    steps: [
      { title: "Trace the comfort", practice: "Read 2 Corinthians 1:3–7. Follow the word ‘comfort’ through verse 4. Where does it come from and who can receive it?" },
      { title: "Let yourself receive care", practice: "Choose one name for God from verse 3 and use it to begin a prayer for comfort for yourself or someone else." },
      { title: "Offer a choice", practice: "If someone you know is having a hard week, offer a simple choice between company and quiet. Respect either answer and give them time to reply." },
    ],
    prayer: "Father of mercies, give us comfort in trouble. Help me offer a listening ear without needing to explain someone else’s pain.",
  },
  {
    slug: "bread-to-share",
    title: "Faith at the kitchen table",
    devotion: "bread-to-share",
    intro: "Isaiah’s words about fasting take us to the needs of hungry and oppressed people. The passage asks us to consider both the bread we can share and the burdens we can help lift.",
    steps: [
      { title: "Find the practical verbs", practice: "Read Isaiah 58:6–10. Choose one action in verse 6 and another in verse 7. How might those actions belong together?" },
      { title: "Pray over a meal", practice: "At a meal this week, pray for people who have too little to eat and for those working to make food easier to reach." },
      { title: "Share what you can", practice: "If you have food to spare, set aside something a local food project needs. You could also help someone find its opening times or thank a volunteer." },
    ],
    prayer: "Lord, open my eyes to hunger and unfairness. Show me one useful way to lighten a neighbour’s load.",
  },
  {
    slug: "called-by-name",
    title: "When Mary hears her name",
    devotion: "when-mary-hears-her-name",
    intro: "Mary Magdalene comes to the tomb in tears. She sees the risen Jesus before she recognises Him. In the middle of all the questions, He speaks one familiar word, her name.",
    steps: [
      { title: "Follow Mary’s words", practice: "Read John 20:11–18. Compare what Mary tells the angels in verse 13 with what she tells the disciples in verse 18." },
      { title: "Pause at the turning point", practice: "Return to verse 16. Leave a moment of quiet after Jesus says Mary’s name, then pray for people who are grieving." },
      { title: "Show someone they are remembered", practice: "Greet someone by the name they prefer or ask about something they told you they were looking forward to. Give them room to choose how much to say." },
    ],
    prayer: "Risen Jesus, meet us in our questions and our tears. Help me notice the person in front of me and offer a thoughtful welcome.",
  },
  {
    slug: "all-things-new",
    title: "Hope for a world made new",
    devotion: "a-future-with-god",
    intro: "John’s vision stretches from a new heaven and earth to the tears on a human face. The promise of God dwelling with His people gives Christians a reason to hope and a reason to care about sorrow today.",
    steps: [
      { title: "Move from the city to the face", practice: "Read Revelation 21:1–5. Look for the largest picture in the passage and the smallest detail of care. What connects them?" },
      { title: "Pray for a place", practice: "Think of one street, town or city where people are carrying sorrow. Ask God to be near those who live there." },
      { title: "Make one place kinder", practice: "Look around a place you share with others. Try one small improvement within your reach, such as clearing a path or making a seat more comfortable." },
    ],
    prayer: "God of hope, I long for the day You wipe away every tear. Give me patience to care for the people around me today.",
  },
];

const firstMonday = Date.UTC(2026, 11, 21);
const weekMs = 7 * 86_400_000;

export function weekSelection(value?: string | string[], now = new Date()) {
  // Count whole weeks from a UTC Monday, including before the anchor.
  // The sequence continues across New Year, leap days and clock changes.
  const offset = Math.floor((now.getTime() - firstMonday) / weekMs);
  const active = weeks[((offset % weeks.length) + weeks.length) % weeks.length];
  const selected = weeks.find(week => week.slug === value);
  const week = selected ?? active;
  const current = week === active;
  return {
    week,
    current,
    invalid: value !== undefined && !selected,
    start: current ? new Date(firstMonday + offset * weekMs).toISOString().slice(0, 10) : "",
    path: "/learn/week?guide=" + week.slug,
  };
}
