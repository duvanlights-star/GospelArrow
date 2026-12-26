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
    question: "Who moves and who benefits in each passage? Notice what God promises Abram and what Jesus promises His disciples as they go.",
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
    question: "Who is missing from each speaker’s idea of a guest list? Notice how Jesus addresses the critics in one scene and the host in the other.",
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
    context: "Acts records listeners interrupting a public address with a question. Romans works back through a chain of questions about hearing and believing.",
    question: "Work backwards from the crowd’s response. Which parts of Paul’s chain can you see in the scene that Peter describes?",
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
    question: "In each letter, what makes love visible? Find one detail about the giver and another about the person receiving care.",
  },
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
