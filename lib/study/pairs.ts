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

// The remaining plan pairings each have their own guided comparison.
// The other seven daily studies already use a course or testament pair.
export const planPairs = [
  {
    title: "Two calls to follow", left: "John 1:35–42", right: "Mark 1:16–20",
    context: "John describes a visit with Jesus. Mark takes us to fishermen at work beside the Sea of Galilee.",
    question: "How do Andrew and his brother come to Jesus in John? What do the fishermen leave in Mark?",
  },
  {
    title: "What are you asking for?", left: "Mark 10:46–52", right: "Mark 10:35–45",
    context: "In neighbouring scenes in Mark, two brothers approach Jesus and a man by the road calls to Him.",
    question: "Jesus asks a similar question twice. How does the brothers’ request differ from the request of Bartimaeus?",
  },
  {
    title: "News from the tomb", left: "John 20:11–18", right: "Luke 24:1–12",
    context: "John follows Mary Magdalene from tears to recognition. Luke describes several women returning from the tomb.",
    question: "What does Mary report in John? What reactions to the women’s news does Luke record in verses 11–12?",
  },
  {
    title: "Peter’s replies", left: "John 21:15–19", right: "Luke 22:54–62",
    context: "Luke places Peter beside a courtyard fire after Jesus’ arrest. John describes breakfast with the risen Jesus.",
    question: "What does Peter deny in Luke? What does Jesus entrust to him after each reply in John?",
  },
  {
    title: "Two tax collectors", left: "Luke 19:1–10", right: "Mark 2:13–17",
    context: "In Jericho, Zacchaeus climbs a tree to see Jesus. In Mark, Jesus passes Levi at his tax office.",
    question: "Who invites whom in each encounter? What does Zacchaeus say about repaying someone he has wronged?",
  },
  {
    title: "Prayer alone and with friends", left: "Mark 1:35–39", right: "Matthew 26:36–44",
    context: "Mark describes Jesus praying before dawn. In Gethsemane, Matthew shows Jesus sharing His sorrow with friends.",
    question: "Where does Jesus go to pray in Mark? What does He ask His friends to do in Matthew?",
  },
  {
    title: "Behind a closed door", left: "Matthew 6:5–8", right: "Luke 11:1–4",
    context: "Matthew records Jesus’ warning about praying to impress others. In Luke a disciple asks how to pray.",
    question: "Why close the door in Matthew? Which words in Luke’s prayer include other people?",
  },
  {
    title: "Words for the journey", left: "Psalm 119:9–16", right: "Deuteronomy 6:4–9",
    context: "The psalmist speaks to God about learning. Moses asks Israel to teach children in the course of daily life.",
    question: "Where does each passage place God’s words? When might a family talk about them in Deuteronomy?",
  },
  {
    title: "On the road and at home", left: "Luke 10:38–42", right: "Luke 10:25–37",
    context: "Luke places a story about a wounded traveller next to a visit to Martha and Mary.",
    question: "What does the Samaritan notice on the road? What does Jesus notice about Martha at home?",
  },
  {
    title: "Fruit that grows", left: "John 15:1–8", right: "Galatians 5:16–25",
    context: "Jesus speaks of a vine and its branches. Paul contrasts destructive behaviour with the fruit of the Spirit.",
    question: "What does Jesus say a branch needs? Which qualities does Paul name as fruit of the Spirit?",
  },
  {
    title: "Listening that lasts", left: "James 1:19–25", right: "Luke 10:38–42",
    context: "James describes a forgetful glance in a mirror. In Luke, Mary sits at Jesus’ feet while Martha is busy.",
    question: "What does Mary do when Jesus visits? What does James ask of people who hear the word?",
  },
  {
    title: "A companion on the road", left: "Psalm 23:1–6", right: "Ruth 1:1–18",
    context: "The psalmist walks through a dark valley. Naomi sets out from Moab after losing her husband and sons.",
    question: "Who is with the singer in the valley? Who chooses to travel with Naomi despite her sorrow?",
  },
  {
    title: "Tears beside a friend", left: "John 11:32–36", right: "Romans 12:14–18",
    context: "John describes Mary and others mourning her brother. Paul writes to Rome about sharing joy and sorrow.",
    question: "What does Jesus do when He sees people weeping? Which instruction in Romans echoes this scene?",
  },
  {
    title: "Mercy and a future", left: "Ephesians 2:4–10", right: "Titus 3:4–7",
    context: "Ephesians describes new life with Christ. Titus speaks of renewal by the Holy Spirit.",
    question: "What prompts God to save in each letter? What future does Titus name for those who receive this gift?",
  },
  {
    title: "Comfort to share", left: "2 Corinthians 1:3–7", right: "Romans 5:1–5",
    context: "Paul writes to Corinth about shared suffering and to Rome about the hope that grows through endurance.",
    question: "How does comfort reach others in Corinthians? What sustains hope in Romans?",
  },
  {
    title: "Sent with a promise", left: "Matthew 28:16–20", right: "Exodus 3:1–12",
    context: "On a mountain in Galilee Jesus sends the eleven. At Horeb God sends Moses to Pharaoh.",
    question: "What question does Moses ask? What do some disciples experience, and what assurance accompanies each commission?",
  },
  {
    title: "What lasts beyond tears", left: "Revelation 21:1–5", right: "2 Corinthians 4:16–18",
    context: "John sees a new creation. Paul writes about outward decline and inward renewal during hardship.",
    question: "What is still unseen in Paul’s letter? What does the voice from heaven say will end in Revelation 21:3–4? What does the one on the throne add in verse 5?",
  },
  {
    title: "Peace within reach", left: "Romans 12:14–18", right: "Psalm 23:1–6",
    context: "Paul asks believers to seek peace as far as they can. The psalm describes God’s care even among enemies.",
    question: "What limit does Paul recognise in verse 18? What comfort does the shepherd offer in the valley?",
  },
  {
    title: "A fair hearing", left: "Micah 6:6–8", right: "Leviticus 19:15–18",
    context: "Micah answers questions about offerings. Leviticus addresses Israel about justice in disputes between neighbours.",
    question: "What might acting justly in Micah look like when judging a dispute in Leviticus?",
  },
  {
    title: "When good wishes fall short", left: "Isaiah 58:6–10", right: "James 2:14–18",
    context: "Isaiah asks what kind of fast God desires. James imagines a person without adequate food or clothing.",
    question: "What does Isaiah ask people to share? What does James say is missing when someone offers only good wishes?",
  },
  {
    title: "From invitation to welcome", left: "Luke 14:12–14", right: "James 2:1–5",
    context: "Jesus speaks to a host about a feast. James imagines two visitors arriving in very different clothes.",
    question: "Whom does Jesus ask the host to invite? How does James show favouritism through seating?",
  },
  {
    title: "A garment and an open home", left: "Acts 9:36–42", right: "Acts 16:11–15",
    context: "In Joppa, widows mourn Tabitha. In Philippi, Lydia listens to Paul beside a river and offers hospitality.",
    question: "What do the widows show Peter? What does Lydia offer the travellers?",
  },
  {
    title: "When another person thrives", left: "Galatians 5:22–26", right: "John 15:1–8",
    context: "Paul closes his list of the Spirit’s fruit with a warning about envy. Jesus describes branches growing from one vine.",
    question: "What does Jesus say a branch needs to bear fruit? How might that shape our response to someone else’s success?",
  },
] as const;

export const studyPairs = [...pairs, ...testamentPairs, ...planPairs];
export const connections = [
  ...testamentConnections,
  ...pairs.filter(pair => !testamentConnections.some(item => item.title === pair.title)),
  ...planPairs,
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
