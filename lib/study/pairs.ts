// The references are keys into GospelArrow’s curated World English Bible readings.
// Keep these prompts with the readings even if a reader switches their order.
export const pairs = [
  {
    title: "Leading by serving", left: "Mark 10:35–45", right: "Philippians 2:3–8",
    context: "James and John ask Jesus for places of honour. Paul writes to a community where rivalry can shape the way people treat one another.",
    question: "Compare the places the brothers want with the place Christ takes. What could someone with authority give up for the good of another?",
  },
  {
    title: "Blessing beyond home", left: "Genesis 12:1–9", right: "Matthew 28:16–20",
    context: "Abram leaves home with a promise for the families of the earth. The risen Jesus sends disciples from a mountain in Galilee.",
    question: "Who sets out and who benefits in each passage? What does God promise Abram and what does Jesus promise His disciples as they go?",
  },
  {
    title: "Faith with questions", left: "Genesis 15:1–6", right: "Psalm 13:1–6",
    context: "Abram names what he still lacks in a conversation with God. The psalmist presses a question through repeated lines of prayer.",
    question: "What do these speakers say before they express trust? Where does one receive a spoken answer while the other keeps praying?",
  },
  {
    title: "Promises across generations", left: "Genesis 17:1–8", right: "Genesis 9:8–17",
    context: "One covenant names Abraham and his descendants. The other, made after the flood, also names living creatures.",
    question: "List everyone included in each promise. What does God undertake to do in each setting, and what is Abraham asked to do?",
  },
  {
    title: "Joy worth sharing", left: "Genesis 21:1–7", right: "Romans 12:1–15",
    context: "Sarah imagines how others will respond to her laughter. Paul asks believers to enter both the joy and the grief of other people.",
    question: "How is Sarah’s joy particular to her story? How could a community celebrate with one household and still make room for a neighbour who grieves?",
  },
  {
    title: "A place at the table", left: "Mark 2:13–17", right: "Luke 14:12–14",
    context: "Mark recounts the criticism Jesus faces while eating with tax collectors. In Luke, Jesus speaks directly to the person who invited Him.",
    question: "Whose presence at the table draws criticism in Mark? In Luke, whom does Jesus ask His host to invite?",
  },
  {
    title: "Receiving mercy", left: "Luke 23:39–43", right: "Ephesians 2:4–10",
    context: "Luke records a request made beside Jesus on the cross. Ephesians describes the place of grace and good works in the life of a community.",
    question: "What can the man beside Jesus offer Him? Trace the order of gift and action in Ephesians. What difference does that order make?",
  },
  {
    title: "Witnesses of the resurrection", left: "Luke 24:36–49", right: "1 Corinthians 15:1–11",
    context: "Luke lets us watch the startled disciples encounter Jesus. Paul reminds readers in Corinth of the message he received and passed on.",
    question: "How does each writer connect Scripture and eyewitnesses? Which details matter to the disciples in the room and which to the readers in Corinth?",
  },
  {
    title: "Hearing good news", left: "Acts 2:32–41", right: "Romans 10:13–15",
    context: "Acts records the crowd’s question after Peter speaks. Romans works back through a chain of questions about hearing and believing.",
    question: "Work backwards from the crowd’s response. Which parts of Paul’s chain can you see in the encounter with Peter?",
  },
  {
    title: "Opening a home", left: "Acts 16:11–15", right: "Romans 16:3–5",
    context: "Lydia invites travelling witnesses to stay with her. In his greetings, Paul remembers co-workers and a church that meets in their house.",
    question: "What does each reading actually tell us about these households? What might we assume about their hospitality that the text leaves open?",
  },
  {
    title: "Belonging to one body", left: "1 Corinthians 12:14–22", right: "Romans 12:1–15",
    context: "In Corinth, imagined body parts speak about their own worth and the worth of others. In Romans, Paul uses the body to introduce a list of gifts.",
    question: "How might one of the practices in Romans answer a voice in Corinthians that says it has no place or no need of others?",
  },
  {
    title: "Gifts in action", left: "1 Peter 4:8–11", right: "1 John 3:16–18",
    context: "Peter names hospitality, speech and service. John asks what happens when someone with resources sees a person in need.",
    question: "In each letter, what makes love visible? What do you notice about the giver and about the person receiving care?",
  },
] as const;

// Read each passage on its own terms before following the shared theme.
export const testamentPairs = [
  {
    title: "Who gets a good seat?", left: "Leviticus 19:15–18", right: "James 2:1–5",
    context: "Israel’s law connects fair judgement with love of neighbour. James asks believers to imagine two people in very different clothes entering their assembly.",
    question: "Whose status could sway a judgement in Leviticus? How do the seats offered in James reveal a judgement about the visitors?",
  },
  {
    title: "When prayer is hard", left: "Psalm 13:1–6", right: "Romans 8:26–27",
    context: "An Israelite song of lament moves from repeated questions to trust. Writing to believers in Rome, Paul includes himself among those unsure how to pray.",
    question: "What does the singer ask God to do? In Romans, who needs help and who intercedes with groans beyond words?",
  },
  {
    title: "Love at the door", left: "Isaiah 58:6–10", right: "1 John 3:16–18",
    context: "Isaiah challenges a community about the fast God desires. The letter of John recalls Christ giving His life and then asks about sharing everyday goods.",
    question: "Which burdens does Isaiah ask people to lift? What does the person with resources see in the letter?",
  },
  {
    title: "Learning to love a neighbour", left: "Deuteronomy 6:4–9", right: "Luke 10:25–37",
    context: "Moses calls Israel to love God in the ordinary rhythms of home and travel. In Luke, a lawyer names love for God and neighbour before Jesus tells a story set on a road.",
    question: "Where can children hear about love for God? How does Jesus shift the lawyer’s question about who counts as a neighbour?",
  },
  {
    title: "Time to listen", left: "Proverbs 15:1–4", right: "James 1:19–25",
    context: "The proverbs set two kinds of reply beside each other. James writes to a community about listening, speaking and putting the word into practice.",
    question: "What can a gentle reply change? In James, what does the person who looks in the mirror forget?",
  },
  {
    title: "A promise for creation", left: "Genesis 9:8–17", right: "Revelation 21:1–5",
    context: "After the flood, God speaks to Noah and his family about a covenant with living creatures. In Revelation, John describes a vision of a new heaven and a new earth.",
    question: "Whom does the rainbow promise include? What does the voice from heaven say will happen to tears and death?",
  },
  {
    title: "Whose sheep are they?", left: "Psalm 23:1–6", right: "John 21:15–19",
    context: "An Israelite singer describes the Lord as a shepherd even in a dark valley. After breakfast the risen Jesus asks Peter three times about his love.",
    question: "How does the shepherd care for the singer? When Jesus asks Peter to feed the flock, whose sheep does He say they are?",
  },
  {
    title: "A cry that gets heard", left: "Exodus 3:1–12", right: "Mark 10:46–52",
    context: "At Horeb, Moses hears what God has seen in Egypt. On the road out of Jericho, many people try to silence Bartimaeus as he calls out to Jesus.",
    question: "Whose cries does God hear before sending Moses? What does Jesus ask Bartimaeus once the crowd calls him over?",
  },
  {
    title: "Making things right", left: "Micah 6:6–8", right: "Luke 19:1–10",
    context: "Micah sets increasingly costly offerings beside a call to justice. In Jericho a wealthy chief tax collector welcomes Jesus while the crowd complains.",
    question: "Which three things does Micah name in verse 8? How does Zacchaeus distinguish giving to the poor from repaying someone he has wronged?",
  },
  {
    title: "Company in grief", left: "Ruth 1:1–18", right: "John 11:32–36",
    context: "In the days of the judges, famine sends Naomi’s family to Moab. After several deaths she sets out for Judah. In John, Mary meets Jesus after her brother has died.",
    question: "What does Naomi say about both daughters-in-law before Ruth chooses to stay? How do the mourners understand Jesus’ tears?",
  },
  {
    title: "Making room to listen", left: "Psalm 119:9–16", right: "Luke 10:38–42",
    context: "In a prayer about God’s instruction, the psalmist asks to be taught. Luke takes us into Martha’s home, where Mary sits at Jesus’ feet.",
    question: "How do the singer’s heart and lips take part in learning? What does Martha ask Jesus to do, and how does He respond?",
  },
  {
    title: "Trust under the stars", left: "Genesis 15:1–6", right: "Romans 5:1–5",
    context: "In a vision Abram asks about his heir and God leads him outside. Paul writes to believers in Rome about being put right with God through faith.",
    question: "What does God show Abram before he believes? In Romans, what gives people hope even in suffering?",
  },
] as const;

// Keep the fourteen cross-Testament connections first in Explore. Two
// already appear among the course comparisons on the study desk.
export const testamentConnections = [...testamentPairs, ...pairs.filter(pair =>
  pair.left === "Genesis 12:1–9" || pair.left === "Genesis 21:1–7"
)] as const;

export const studyPairs = [...pairs, ...testamentPairs];
export const connections = [
  ...testamentConnections,
  ...pairs.filter(pair => !testamentConnections.some(item => item.title === pair.title)),
] as const;

export function passageKey(reference: string) {
  return reference.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function comparisonPath(left: string, right: string) {
  return `/study-tools?left=${passageKey(left)}&right=${passageKey(right)}` as const;
}

export function comparisonFor(reference: string): "/study-tools" | ReturnType<typeof comparisonPath> {
  const match = pairs.find(item => item.left === reference);
  return match ? comparisonPath(match.left, match.right) : "/study-tools";
}
