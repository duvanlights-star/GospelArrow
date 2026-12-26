// Each question asks about the supplied passage. The options and explanations
// are teaching material, kept separate from the numbered World English Bible.
export type PassageStudy = {
  introduction: string;
  question: string;
  choices: [string, string, string];
  answer: 0 | 1 | 2;
  explanation: string;
  evidence: number;
};

export const studies: Partial<Record<string, PassageStudy>> = {
  "Genesis 12:1–9": {
    introduction: "The story moves from Haran to Canaan. Listen for a change of voice. God speaks about the future, then the narrator names the people who set out, the places they reach and the people already living there. Abram’s tent and his altars mark stops along a journey that is still in progress.",
    question: "How far does the blessing extend in God’s first speech to Abram?",
    choices: ["To the people travelling from Haran", "To families throughout the earth", "To the people living near Shechem"],
    answer: 1,
    explanation: "Verse 3 brings all the earth’s families into the promise. The smaller groups appear as the narrator describes Abram’s journey in verses 4–6.",
    evidence: 3,
  },
  "Genesis 15:1–6": {
    introduction: "Genesis has already told of a promise to Abram’s descendants. Here an inheritance raises a practical difficulty. Abram has no child, and he can name the person he expects to inherit his estate. Notice how the conversation moves from the inside of a household to the scale of the night sky.",
    question: "What do the stars help Abram picture?",
    choices: ["How many years he will wait", "How large his estate will become", "How numerous his descendants will be"],
    answer: 2,
    explanation: "God first answers the question of an heir in verse 4. In verse 5 the stars illustrate the number of descendants to come. The timing remains open.",
    evidence: 5,
  },
  "Genesis 17:1–8": {
    introduction: "Abram was seventy-five when he left Haran in Genesis 12:4. He is now ninety-nine. The repeated word covenant describes a binding commitment across generations. Watch how the new name, Abraham, brings a future involving many nations into the present conversation.",
    question: "Which promise does God connect directly to Abram’s change of name?",
    choices: ["He will be the father of many nations", "Kings will come from his family", "His descendants will receive Canaan"],
    answer: 0,
    explanation: "All three promises appear here. Verse 5 gives the reason for the name Abraham. The statements about kings and the land follow in verses 6 and 8.",
    evidence: 5,
  },
  "Genesis 21:1–7": {
    introduction: "Twenty-five years separate Abraham’s departure in Genesis 12:4 from Isaac’s birth. The narrator first recalls what God said and then records the family’s actions. In the last two verses, Sarah tells us in her own voice what is so astonishing about this birth.",
    question: "Who does Sarah imagine sharing her laughter?",
    choices: ["The people who travelled with Abraham", "Everyone who hears the news", "Only the people present at the birth"],
    answer: 1,
    explanation: "In verse 6 Sarah imagines the news carrying her joy to others. Verse 7 gives that joy a very personal setting as she speaks of nursing her son.",
    evidence: 6,
  },
  "Mark 2:13–17": {
    introduction: "Mark takes us from open air beside the sea to Levi’s workplace and then to a meal. The people sharing the table become the subject of a dispute. Track who receives the criticism and who answers it with an image drawn from the care of sick people.",
    question: "Whom do the scribes and Pharisees ask about Jesus’ choice of dinner companions?",
    choices: ["Jesus’ disciples", "Levi’s father", "The tax collectors at the meal"],
    answer: 0,
    explanation: "The question goes to the disciples in verse 16. Jesus hears it and answers in verse 17, explaining His own purpose in calling people to repentance.",
    evidence: 16,
  },
  "Mark 10:35–45": {
    introduction: "A private ambition becomes a lesson for the whole group. James and John imagine the honour of sitting beside Jesus in glory. When the other ten react, Jesus turns to forms of power they recognise among rulers. Watch how He uses His own life to explain what greatness means among His followers.",
    question: "What example does Jesus give at the end of His teaching about greatness?",
    choices: ["The authority exercised by national rulers", "The brothers’ confidence that they can share His cup", "His own service and the life He gives for many"],
    answer: 2,
    explanation: "Verse 45 gives the reason for the call to serve. Jesus describes giving His own life as a ransom. The rulers in verse 42 illustrate the kind of power He warns the disciples against.",
    evidence: 45,
  },
  "Luke 23:39–43": {
    introduction: "In Luke’s account of the execution of Jesus, two men beside Him speak in turn. Both ask something of Him. One raises the question of rescue, the other speaks of a kingdom. Listen for the move from what might happen in the future to what Jesus promises for that day.",
    question: "What does Jesus add to the second man’s request to be remembered?",
    choices: ["An explanation of the man’s past", "A promise that they will be together that day", "A promise that all three will escape execution"],
    answer: 1,
    explanation: "In verse 43 Jesus speaks about being together in Paradise that day. His answer goes beyond the man’s request in verse 42 and differs from the first man’s demand for rescue.",
    evidence: 43,
  },
  "Luke 24:36–49": {
    introduction: "Luke places two ways of recognising the risen Jesus side by side. First come His hands and feet and food eaten in front of the witnesses. Then Jesus helps them understand His suffering and resurrection through the law of Moses, the prophets and the psalms. The passage ends with a task and a pause.",
    question: "What are the witnesses to do before taking the message further?",
    choices: ["Return to the tomb", "Travel immediately to the other nations", "Wait in Jerusalem for power from God"],
    answer: 2,
    explanation: "Verse 47 describes how far the news of forgiveness will travel. Verse 49 gives the immediate instruction to wait in Jerusalem for what the Father has promised.",
    evidence: 49,
  },
  "Acts 2:32–41": {
    introduction: "At the end of Luke’s Gospel, Jesus told His witnesses to wait in Jerusalem for the Father’s promise. Here Peter explains what a crowd can now see and hear. His account of the resurrection leads to a question from the listeners and an invitation to respond.",
    question: "Whom does Peter include when he speaks about the reach of the promise?",
    choices: ["His listeners, their children and people far away whom God calls", "Only the people who witnessed the resurrection", "Only those baptised on the day of the speech"],
    answer: 0,
    explanation: "Verse 39 names people beyond the immediate crowd. The number in verse 41 describes the response on that particular day, without setting a limit on the promise.",
    evidence: 39,
  },
  "Acts 16:11–15": {
    introduction: "The travellers describe a journey by sea and their arrival in Philippi, a Roman colony in Macedonia. On the Sabbath the scene moves outside the city to a river. The account narrows from the travel party to a group of women and then to Lydia, a trader from Thyatira.",
    question: "What does Lydia invite the travellers to do after the baptism?",
    choices: ["Sail with her to Thyatira", "Meet her for the first time at the river", "Stay in her home"],
    answer: 2,
    explanation: "The river is where they have already met. In verse 15 Lydia offers hospitality, and the travellers tell us that she persuades them to accept.",
    evidence: 15,
  },
  "1 Corinthians 12:14–22": {
    introduction: "Paul writes to the church in Corinth using a picture of one body. He lets different parts of that body speak. First we hear parts that doubt their own place. Later we hear parts dismissing the value of others. Listen for how Paul answers both voices.",
    question: "What does Paul conclude about the parts that appear weaker?",
    choices: ["They must take on the work of the eye", "The body needs them", "They can be left out when the head is present"],
    answer: 1,
    explanation: "Verse 22 describes these parts as necessary. This answers the eye and the head in verse 21, each of which claims it can manage without another part.",
    evidence: 22,
  },
  "1 Peter 4:8–11": {
    introduction: "This letter moves from the way Christians love and welcome each other to the way they speak and serve. The picture of a manager in verse 10 links the two. A manager cares for something entrusted to them, and here the writer identifies that trust with the many forms of God’s grace.",
    question: "Where does the writer say the strength for service comes from?",
    choices: ["God supplies it", "It comes from the approval of guests", "It depends on being a gifted speaker"],
    answer: 0,
    explanation: "Verse 11 names speaking and serving as different activities. Those who serve can draw on the strength God gives, with the shared purpose of honouring Him through Jesus Christ.",
    evidence: 11,
  },
};
