export const courseIds = ["promise", "jesus", "church"] as const;
export type CourseId = (typeof courseIds)[number];

export type Lesson = {
  title: string;
  passage: string;
  context: string;
  observe: string;
  explore: string;
  discuss: string;
  practice: string;
  prayer: string;
  mentor: string;
  leader: string;
};

export type Course = {
  title: string;
  intro: string;
  goal: string;
  lessons: Lesson[];
};

// Course IDs and lesson positions are stable across the twelve weeks.
export const courses: Record<CourseId, Course> = {
  promise: {
    title: "God’s promises to Abraham and Sarah",
    intro: "A family leaves home. Years pass, and the promise that sent them on their way still seems out of reach. Follow Abram and Sarai, later called Abraham and Sarah, from the road out of Haran to the laughter at Isaac’s birth.",
    goal: "Trace what God promises this family, how they respond while they wait and how their story reaches beyond their household.",
    lessons: [
      {
        title: "A blessing for other families",
        passage: "Genesis 12:1–9",
        context: "The reading opens with a voice before we see a single mile of the journey. Yahweh, the name this Bible uses for God, calls Abram to leave the familiar places and people that have shaped his life.",
        observe: "In verses 1–3, what does God ask Abram to do, what does God say He will do, and who else will benefit?",
        explore: "The promise widens as God speaks. He begins with one man, describes a nation and finally brings every family on earth into view. Verse 4 records Abram’s first response. He goes. In Canaan he finds people already living there, and God speaks of a gift to his descendants. Abram builds two altars, places of worship, while his own home is still a tent. He can honour God on the way, with much of the promise still ahead.",
        discuss: "How might a church’s plans change if it asked which families beyond its own doors could benefit from what it has received?",
        practice: "Choose one ordinary thing you have received, perhaps a skill someone taught you. Think of one way to make it available to a neighbour this week. Ask first and leave them free to decline.",
        prayer: "God of Abram, help me see who else could share in the good You have given me. Amen.",
        mentor: "Which detail about Abram’s journey helps you imagine trusting God before you know how everything will turn out?",
        leader: "Draw three circles for Abram, his household and the families of the earth. Let people place details from the reading in each. Leave time to notice the people already in Canaan in verse 6.",
      },
      {
        title: "The question beneath the stars",
        passage: "Genesis 15:1–6",
        context: "God has spoken of descendants, yet Abram has no child. In a vision God reassures him. Abram answers with a practical question about who will inherit his household’s property.",
        observe: "Whom does Abram name in verse 2, and how does God answer his concern in verses 4–5?",
        explore: "Abram can name the heir he expects, Eliezer of Damascus. God answers first about one heir, a child of Abram’s own, then takes him outside to attempt a count of the stars. A worry about one missing child gives way to a picture of descendants beyond counting. Verse 6 says God counts Abram’s trust as righteousness. The conversation includes both a frank question and faith, and it ends before any birth is reported.",
        discuss: "How could Abram’s exchange with God guide the way we listen to someone whose prayers seem unanswered?",
        practice: "If you wish, form a two-sentence prayer. Bring God one honest question, then name one thing in this passage that gives you reason to trust Him. It is fine to leave the question open.",
        prayer: "God, You heard Abram’s question. Help me speak honestly to You and listen patiently to others. Amen.",
        mentor: "If a friend worried that asking questions showed too little faith, which part of this conversation would you read with them?",
        leader: "Read the exchange with two willing voices. Pause after verse 3 before hearing God’s reply. Keep the discussion with Abram’s story so nobody needs to explain a private loss or a longing for children.",
      },
      {
        title: "A new name at ninety-nine",
        passage: "Genesis 17:1–8",
        context: "Abram was seventy-five when he left Haran. At ninety-nine he hears God speak again about generations to come. The word covenant describes a binding commitment, and here God explains the commitment He is making.",
        observe: "What reason does God give for Abram’s new name in verse 5, and who is included in the covenant in verses 7–8?",
        explore: "The opening call to live faithfully before God is followed by a long account of what God Himself will do. In verse 5 Abram receives the name Abraham because God has made him the father of many nations. Yet the kings and generations in the next verses still lie ahead. Every use of his new name can recall that future. The covenant includes land and descendants, and it ends on a relationship. God commits Himself to being their God.",
        discuss: "What does the last sentence of verse 8 add to our understanding of the gifts God promises Abraham?",
        practice: "Read the passage twice. First notice the invitation to Abraham in verse 1. Then list the commitments God makes. Choose one quality of God these commitments reveal and reflect on how it might shape a promise you make.",
        prayer: "Faithful God, help me listen to Your words with care and honour the commitments I make to others. Amen.",
        mentor: "How would you explain the word covenant to a new reader using Abraham’s change of name?",
        leader: "Use two columns for what Abraham receives now and what remains ahead. Ask where the new name belongs and invite more than one answer. Keep the land promise tied to the people named in this passage.",
      },
      {
        title: "Sarah’s laughter",
        passage: "Genesis 21:1–7",
        context: "Twenty-five years separate Abraham’s departure at seventy-five from Isaac’s birth at a hundred. After hearing so much about future generations, we now hear Sarah describe the ordinary wonder of feeding her child.",
        observe: "How often do verses 1–2 refer back to what God said, and whom does Sarah imagine joining her laughter in verse 6?",
        explore: "Three times in the opening two verses the narrator links what happens to God’s earlier words. Then the story slows down enough to record a name, an eighth day and a father’s age. Sarah gives the news a voice of its own. She sees God at work in her laughter and imagines other people sharing it. Isaac’s birth fulfils a particular promise to this family. The wider blessing for all families from Genesis 12 still stretches beyond this scene.",
        discuss: "How could a group celebrate Sarah’s joy while making space for people whose own waiting has turned out differently?",
        practice: "Look back through these four readings. Choose one promise and trace how each scene adds to it. End with a sentence about what has happened by Isaac’s birth and one thing still to come.",
        prayer: "God of Sarah, thank You for joys we can share. Give us tenderness towards those who carry grief. Amen.",
        mentor: "How would you tell this story to someone who has been told that enough faith will guarantee the outcome they want?",
        leader: "Build a timeline with ages seventy-five, ninety-nine and one hundred. Place the scene under the stars between the first two without assigning it a date. Let Sarah’s own words close the reading. Avoid inviting personal accounts of fertility or loss.",
      },
    ],
  },
  jesus: {
    title: "Learning the way of Jesus",
    intro: "Follow Jesus from a tax office to a shared meal, through a dispute about status and on to the cross. Then join the startled witnesses who see the risen Jesus eat in front of them.",
    goal: "Explain how Jesus’ welcome, service, death and resurrection shape the way His followers use influence and speak about forgiveness.",
    lessons: [
      {
        title: "Who is welcome at the table?",
        passage: "Mark 2:13–17",
        context: "Mark moves quickly from Jesus teaching a crowd beside the sea to His encounter with Levi at a tax office. By the time the scene moves indoors, many people have joined Jesus and His disciples for a meal.",
        observe: "Who sits with Jesus in verse 15, whom do the critics question in verse 16, and who answers them?",
        explore: "The invitation Levi hears at work becomes visible at the table. Jesus is close enough to eat with people whose company some observers find troubling. His picture of a doctor explains why He goes where there is need. In verse 17 He also speaks of repentance, a turning away from sin towards God. Read the order of the scene carefully. Levi hears Jesus call him and gets up to follow before the debate about his place at the meal begins.",
        discuss: "How might the picture of a doctor help a community welcome people honestly while leaving room for change?",
        practice: "Think about an ordinary gathering you attend. Notice one thing a newcomer would have to guess, such as where to sit or how to join in. If the opportunity comes, offer a simple explanation and let them choose.",
        prayer: "Jesus, thank You for calling people who need mercy. Help me receive that mercy and make room for others. Amen.",
        mentor: "What might a person watching this meal learn about Jesus before hearing His explanation?",
        leader: "Sketch the table and trace who speaks to whom. Ask what the text tells us about Levi and what a reader might be assuming. Avoid labelling present-day groups as the people at the edge of the table.",
      },
      {
        title: "Two seats of honour",
        passage: "Mark 10:35–45",
        context: "James and John ask Jesus for places beside Him in glory. The other ten disciples hear of it and are angry. Jesus gathers all twelve for a lesson about authority.",
        observe: "Which seats do the brothers request in verse 37, and what words does Jesus use for someone who wants to be great or first in verses 43–44?",
        explore: "The brothers picture glory as a seating arrangement. Jesus asks what they are prepared to share with Him, using the images of a cup and a baptism. Verse 45 gives a clue to the cost He has in view. Jesus describes giving His own life as a ransom, a price paid to set others free. That choice challenges the way powerful rulers dominate people. Anyone seeking the first place among His followers is asked to consider whose good their authority serves.",
        discuss: "What could change in a church decision if the person with the most influence took responsibility for serving those most affected?",
        practice: "At the next decision you help make, consider who will do the work. Ask what would make it manageable and let them decide what they can take on. Be prepared to change the plan.",
        prayer: "Jesus, You gave Your life for others. Help me use whatever influence I have for their good. Amen.",
        mentor: "How would you recognise the difference between a leader choosing to serve and a leader pressuring someone else to serve?",
        leader: "Try a fictional case where the same volunteers always tidy up after an event. Invite the group to rethink who decides and who does the work. Make it clear that anyone can decline a task.",
      },
      {
        title: "A request from the cross",
        passage: "Luke 23:39–43",
        context: "Luke brings us close enough to hear two men being executed alongside Jesus. Both address Him. Their words raise a question about what kind of king Jesus could be while He is suffering too.",
        observe: "What does each man ask Jesus to do, and which details about time and company does Jesus add in verse 43?",
        explore: "One man challenges Jesus to prove His identity by rescuing them all. The other takes responsibility for his own actions, speaks up for Jesus’ innocence and asks to be remembered when Jesus comes into His kingdom. Jesus answers a request about the future with a promise for that very day. He also promises something more intimate than a place in a king’s memory. The man will be with Him in Paradise. Here mercy reaches someone with no time to build a record of service.",
        discuss: "How does Jesus’ reply challenge the idea that a person has to prove their worth before asking Him for mercy?",
        practice: "Read the second man’s request slowly. If you like, put one hope into a brief prayer of your own. Spend a moment with the promise of Jesus’ company before adding anything else.",
        prayer: "Jesus, You heard a man in pain beside You. Help me trust Your mercy and offer others my attention. Amen.",
        mentor: "Which part of Jesus’ reply would you draw attention to for someone who feels it is too late to turn to Him?",
        leader: "Give advance notice that the reading describes an execution. Read it without acting it out. Put each request beside Jesus’ recorded answer and resist speculating about either man’s earlier life.",
      },
      {
        title: "From fear to witness",
        passage: "Luke 24:36–49",
        context: "After His death Jesus stands among His followers. They fear they are seeing a spirit. Luke follows their changing reactions as Jesus invites them to look, eats some food and explains the Scriptures.",
        observe: "What does Jesus show and do in verses 39–43, and what does He ask the witnesses to wait for in verse 49?",
        explore: "Luke leaves room for a surprising mixture of joy and disbelief. Jesus shows His hands and feet and eats in front of them. He then helps them read His suffering and bodily resurrection in the light of Israel’s Scriptures. In verses 46–48 the news also has a destination. Turning to God and receiving forgiveness are to be proclaimed in Jesus’ name to all nations, beginning in Jerusalem. The witnesses have a message, yet their first instruction is to wait for power from God.",
        discuss: "How might Jesus’ patience with these witnesses shape the way Christians respond to questions about the resurrection?",
        practice: "Try summarising the scene in three sentences. Describe what the witnesses saw, what Jesus helped them understand and what He asked them to wait for. Check each sentence against the reading.",
        prayer: "Risen Jesus, meet me in my questions. Help me understand the Scriptures and speak about You with care. Amen.",
        mentor: "If someone asked why Luke includes a meal in this account, what would you point out in the verses just before it?",
        leader: "Pause at verse 43 and gather the reactions Luke names. Read the rest and note the movement from a small group of witnesses to all nations. Save the final promise for comparison with the opening of the next course.",
      },
    ],
  },
  church: {
    title: "Life together in Christ",
    intro: "Begin with a crowd asking what to do next. Follow the good news to a riverside gathering, then listen to two letters about belonging, sharing gifts and serving one another.",
    goal: "Connect the gift of the Holy Spirit with a community where people can respond freely, receive care and contribute in different ways.",
    lessons: [
      {
        title: "A promise for those far away",
        passage: "Acts 2:32–41",
        context: "At the end of Luke’s Gospel, Jesus tells His witnesses to wait in Jerusalem for the Father’s promise. Here Peter is speaking to a crowd about what they can now see and hear.",
        observe: "In verses 32–33, what does Peter say God has done and what has Jesus poured out? Who is included in the promise in verse 39?",
        explore: "Peter begins with the resurrection of Jesus. He explains the crowd’s experience by connecting the risen Jesus with the promised Holy Spirit. The listeners’ question in verse 37 turns a public speech into a conversation about their response. Peter calls them to turn to God and be baptised in Jesus’ name, speaking of forgiveness and the Spirit as a gift. The promise reaches their children and people far away whom God calls. The new community begins with something received.",
        discuss: "What kind of welcome could help someone ask the crowd’s question without feeling pushed into a public decision?",
        practice: "Imagine a newcomer asking what baptism means. Write or think through a two-sentence answer using verses 38–39. Leave room for a question you might want to explore with a trusted Christian.",
        prayer: "God, thank You for the gift of Your Spirit. Help us welcome people who are working out how to respond to Jesus. Amen.",
        mentor: "What would you say to someone who thinks the promise in this passage was only for people standing near Peter?",
        leader: "Compare Luke 24:49 with Acts 2:33. Let people trace the promise before discussing responses. Keep Peter’s words to his listeners in their setting and challenge any suggestion of collective blame against Jewish people.",
      },
      {
        title: "Lydia opens her home",
        passage: "Acts 16:11–15",
        context: "The travellers arrive in Philippi, a Roman colony in Macedonia. On the Sabbath they go outside the city to look for a place of prayer. A group of women has gathered beside the river.",
        observe: "What does verse 14 tell us about Lydia’s work and worship, and who offers hospitality in verse 15?",
        explore: "The travellers begin by sitting down with people who have already gathered. Lydia is a trader in purple goods and a worshipper of God. The narrator credits the Lord with opening her heart to Paul’s message. Then Lydia speaks for herself. After she and her household are baptised, she presses the travellers to accept her hospitality. The people who came with something to offer must now decide whether to receive. Their willingness to stay lets Lydia shape what this new relationship looks like.",
        discuss: "What might a church miss if it always treated a newcomer as the person who needs help?",
        practice: "Notice a contribution someone has freely offered, perhaps a suggestion or a practical kindness. If it would be welcome, thank them specifically. Practise receiving help without immediately trying to repay it.",
        prayer: "Lord, open my heart to listen. Help me recognise the gifts of people I am only beginning to know. Amen.",
        mentor: "How might the travellers’ experience of Lydia change the way they approach the next group they meet?",
        leader: "Trace the verbs belonging to the travellers, the Lord and Lydia. Discuss a form of hospitality that needs neither a spare room nor money. Avoid assumptions about Lydia’s wealth or the ages of her household.",
      },
      {
        title: "When the eye dismisses the hand",
        passage: "1 Corinthians 12:14–22",
        context: "Paul uses the parts of a human body to help Christians in Corinth think about belonging. He imagines feet, ears, eyes and even a head speaking about their place in the whole.",
        observe: "What do the foot and ear say about themselves in verses 15–16, and what do the eye and head say to other parts in verse 21?",
        explore: "The first voices doubt their own place because they lack another part’s function. The later voices claim they can manage without someone else. Paul answers both by asking what would happen if the whole body performed just one task. God has arranged different members together. Verse 22 goes further. Parts that seem weaker to an observer are necessary. The word seem invites us to question who gets to judge another person’s value and how reliable that judgement is.",
        discuss: "How could a group respond differently to someone who feels they have little to offer and to someone who dismisses another person’s contribution?",
        practice: "Think of a recent gathering and list three kinds of work that made it possible. Include something easily missed. Consider one way to involve the people doing that work in future decisions, if they wish.",
        prayer: "God, You bring different people together. Help me value others and accept my own place among them. Amen.",
        mentor: "Which part of Paul’s picture might help a person who has confused being visible with being valuable?",
        leader: "Write down the two kinds of statements Paul imagines. Invite a response to each from verses 17–22. Keep the examples fictional and avoid assigning body parts or labels of weakness to people in the room.",
      },
      {
        title: "Gifts entrusted to us",
        passage: "1 Peter 4:8–11",
        context: "This short passage brings love, hospitality, speaking and practical service together. The writer addresses the whole community and asks each person to consider what they have received.",
        observe: "What should people do with a gift in verse 10, and where does verse 11 locate the strength to serve and the glory that follows?",
        explore: "The writer begins with love and makes it concrete in the welcome people offer each other. A manager looks after something entrusted to them. In verse 10 that trust is God’s grace, expressed in different gifts for the benefit of others. Verse 11 gives two examples. Speakers must handle words about God with care, and those who serve depend on strength God supplies. The purpose is to honour God through Jesus. As in Abram’s story in Genesis 12, a gift to one becomes a blessing to others.",
        discuss: "How could a community share a task so that both the person receiving help and the person offering it are treated with love?",
        practice: "Choose a small way to serve within your time and energy. Ask whether it would help, agree on its limits and accept a no. Afterwards, consider what you received from others along the way.",
        prayer: "God, thank You for the many forms Your grace takes. Give us strength to serve with love and freedom to receive help. Amen.",
        mentor: "Looking back at the crowd, Lydia, the body and these gifts, which picture would you return to before committing to a new responsibility?",
        leader: "Discuss a fictional shared meal. Ask how to welcome guests, share tasks and make declining easy. Clarify that love in verse 8 never requires concealing harm or silencing someone who seeks help. End with an optional moment of thanks.",
      },
    ],
  },
};
