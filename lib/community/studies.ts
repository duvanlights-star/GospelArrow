import type { PracticePath } from "@/lib/learn/practice-progress";

export type StudySession = {
  title: string;
  devotion: string;
  observe: string;
  reflection: string;
  question: string;
  practice: string;
  prayer: string;
};

export type StudyGroup = {
  slug: "mark" | "psalms" | "letters";
  title: string;
  description: string;
  sessions: StudySession[];
};

// Keep the sequence stable. A public invitation and a private completion
// both refer to the same group and one-based session number.
export const studies: StudyGroup[] = [
  {
    slug: "mark",
    title: "Meeting Jesus in Mark",
    description: "Follow Jesus from a quiet place at dawn to a crowded table and a roadside near Jericho.",
    sessions: [
      {
        title: "Everyone is looking for Jesus",
        devotion: "before-the-day-fills-up",
        observe: "Look at the places in verses 35–39. Where is Jesus when the others find Him, and where does He propose going next?",
        reflection: "Simon and his companions bring news that everyone is looking for Jesus. His reply turns their attention to the people in other towns where He wants to preach. Mark puts this decision just after a time of prayer.",
        question: "How might the morning look different to Simon and to the people in the next town?",
        practice: "Before you begin your next task, pause to pray for someone whose needs are easy to miss.",
        prayer: "Jesus, help us make room for prayer when many things ask for our attention.",
      },
      {
        title: "An unexpected dinner party",
        devotion: "a-seat-at-the-table",
        observe: "Trace the word ‘follow’ from the tax office to the meal. Notice who asks the question in verse 16 and who answers it.",
        reflection: "Levi gets up and follows Jesus. At the table Mark tells us that many others followed Him too. When the scribes and Pharisees ask the disciples about the company Jesus keeps, Jesus answers with a picture of a physician and a call to repentance.",
        question: "What does the meal help us understand about the invitation Jesus gives Levi?",
        practice: "Imagine telling the story from Levi’s seat at the table. Which moment would you describe first?",
        prayer: "Jesus, thank You for coming close to people who need mercy. Help us respond to Your call.",
      },
      {
        title: "The day the crowd changed its tune",
        devotion: "the-voice-by-the-road",
        observe: "Compare what people say to Bartimaeus in verses 48 and 49. What happens between those two responses?",
        reflection: "Many voices try to silence Bartimaeus. Jesus stops, and the message from the crowd changes to encouragement. Jesus gives Bartimaeus room to speak for himself. By the end of the account, the man who sat by the road is following Jesus along it.",
        question: "What might the people in the crowd have learnt from the way Jesus stopped for Bartimaeus?",
        practice: "In a conversation today, leave a little extra time for the other person to finish speaking.",
        prayer: "Jesus, slow us down enough to hear the person at the edge of the crowd.",
      },
    ],
  },
  {
    slug: "psalms",
    title: "Praying the Psalms",
    description: "Find words for a long wait, a walk through the valley and a desire to learn God’s ways.",
    sessions: [
      {
        title: "A question asked four times",
        devotion: "a-long-wait",
        observe: "Count the questions that begin with ‘How long’ in verses 1–2. Look for a request in verse 3 and a change of tone in verse 5.",
        reflection: "The psalm makes the daily weight of sorrow audible through repetition. David asks for an answer and speaks of trust in God’s kindness. The song ends without telling us what happened to the trouble that prompted it.",
        question: "What difference does it make to hear the repeated questions before the closing song?",
        practice: "Read the psalm slowly. Pause between the questions and the words of trust for as long as you like.",
        prayer: "God of kindness, receive our questions when the wait feels long.",
      },
      {
        title: "The shepherd and the host",
        devotion: "through-the-valley",
        observe: "Find the pictures of water, a staff, a table and a cup. What does each picture add to the psalm?",
        reflection: "The shepherd leads, restores and comforts. In verse 5 the scene moves to a table where God acts as host. Enemies are still present, yet the writer describes a place prepared for him and a cup that overflows.",
        question: "How does the picture of a host in verse 5 build on the picture of a shepherd?",
        practice: "At your next drink of water, recall one of the psalm’s images and let it become a short prayer.",
        prayer: "Shepherd, guide us in the valley and help us receive the care You offer.",
      },
      {
        title: "From the heart to the lips",
        devotion: "words-to-carry",
        observe: "Notice what the writer does with the heart in verses 10–11 and with the lips in verse 13. What does the writer ask God to do?",
        reflection: "In this part of Psalm 119, keeping God’s word close involves asking for help, speaking, thinking and taking delight. The writer compares the joy of learning God’s ways to the pleasure of finding riches.",
        question: "Which of the writer’s habits might help a group move from reading a passage to living it?",
        practice: "Choose a phrase to carry through one ordinary task. Afterwards, consider whether it changed what you noticed.",
        prayer: "God, give us delight in Your word and help us live what we learn.",
      },
    ],
  },
  {
    slug: "letters",
    title: "Life together in the letters",
    description: "Explore grace, belonging and practical service in three letters to early Christians.",
    sessions: [
      {
        title: "A gift and a calling",
        devotion: "a-gift-before-the-work",
        observe: "In verses 4–7, who is doing the work? Read verses 8–10 again and notice where good works enter the picture.",
        reflection: "Ephesians begins this passage with God’s mercy and love. Salvation comes by grace through faith, leaving no room for boasting. Then the letter describes a life of good works that God has already prepared.",
        question: "How might the order of gift and good works affect the way a church thanks its volunteers?",
        practice: "Think of a quiet act of care you could offer this week in response to a kindness you have received.",
        prayer: "God of grace, let the kindness You have shown us in Christ shape the work of our hands.",
      },
      {
        title: "Two things a body might say",
        devotion: "a-body-with-many-parts",
        observe: "Compare the foot’s words in verse 15 with the eye’s words in verse 21. Who is being told they do not belong or are not needed?",
        reflection: "The foot questions its own place because it is different from the hand. The eye is tempted to dismiss the hand altogether. Paul answers both voices with a picture of one body whose different parts are needed.",
        question: "How could the same picture of a body help both the doubtful foot and the confident eye?",
        practice: "Think of two very different jobs that make a gathering possible. Imagine what would be missing without each one.",
        prayer: "God, help us recognise our place in the body and value the people whose gifts differ from ours.",
      },
      {
        title: "A welcome made of small things",
        devotion: "what-you-can-offer",
        observe: "Read verses 9–11. What does Peter say about the way people welcome, speak to and serve one another?",
        reflection: "Hospitality appears between an appeal to love one another and an invitation to use the gifts each person has received. Peter also names the source of strength for serving and the One to whom the glory belongs.",
        question: "What could hospitality without grumbling look like in a group where people have different amounts of time to give?",
        practice: "Choose one small part of a welcome that you could manage comfortably, such as making directions easier to follow.",
        prayer: "God, give us strength to serve one another in ways that honour You through Jesus Christ.",
      },
    ],
  },
];

type Param = string | string[] | undefined;

export function studySelection(slug: Param, session: Param) {
  const group = studies.find(item => item.slug === slug);
  if (!group || (session !== undefined && (typeof session !== "string" || !/^[1-9]\d?$/.test(session)))) return null;
  const number = session === undefined ? 1 : Number(session);
  const current = group.sessions[number - 1];
  return current ? { group, number, current } : null;
}

export function studyPath(group: StudyGroup): PracticePath {
  return { slug: group.slug, title: group.title, ids: group.sessions.map((_, i) => `study:${group.slug}:${i + 1}`) };
}

export function studyHref(slug: string, session: number) {
  return { pathname: "/community/studies", query: { group: slug, session } } as const;
}
