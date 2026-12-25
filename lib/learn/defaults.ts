import { learnSlug, type LearnLessonContent, type LearnPersonContent } from "@/lib/learn/content";

type Person = {
  name: string;
  dates: string;
  role: string;
  summary: string;
  biography: string[];
  scriptures: string[];
  videoId?: string;
  videoTitle?: string;
  videoSource?: string;
};

type StoryQuote = { quote: string; reference: string };
type StoryDetails = { additions: string[]; moments: StoryQuote[] };

const figures: Person[] = [
  { name: "Abraham", dates: "Genesis 12–25", role: "Father of faith", summary: "A journey of faith, promise, and obedience.", biography: ["Abraham first appears here as Abram. God called him to leave his home and promised that every family on earth would find blessing through him. Abram set out from Haran with his wife Sarai and his nephew Lot.", "Years passed without a child for Abram and Sarai. When Abram asked who would inherit what he owned, God took him outside and told him to count the stars. His descendants would be as numerous."], scriptures: ["Genesis 12:1–9", "Genesis 15:1–6", "Genesis 17:1–8", "Genesis 21:1–7", "Genesis 22:1–18"], videoId: "F4isSyennFo", videoTitle: "Genesis 12–50 · An animated overview", videoSource: "BibleProject" },
  { name: "Moses", dates: "Exodus–Deuteronomy", role: "Leader and deliverer", summary: "Called to lead God’s people from slavery to freedom.", biography: ["Moses was born into a Hebrew family in Egypt. Pharaoh’s daughter took him in as her son. As an adult, he saw an Egyptian beating a Hebrew worker. Moses killed the Egyptian and fled to Midian when Pharaoh sought his life.", "Years later, Moses was tending sheep when he saw a bush burning without being consumed. God called him by name and told him He had heard the cries of the Israelites in slavery."], scriptures: ["Exodus 2:1–15", "Exodus 3:1–12", "Exodus 12:31–42", "Deuteronomy 34:1–12"], videoId: "jH_aojNJM3E", videoTitle: "Exodus 1–18 · An animated overview", videoSource: "BibleProject" },
  { name: "David", dates: "1 Samuel 16–31 · 2 Samuel · 1 Kings 1–2 · 1 Chronicles 11–29 · Psalms", role: "King and worshipper", summary: "A shepherd whose life became a story of worship and repentance.", biography: ["When Samuel came to anoint Israel’s next king, Jesse’s youngest son David was out looking after the sheep. Samuel sent for him and anointed him in front of his brothers.", "David played music that comforted King Saul. When Goliath challenged Israel, David remembered how God had protected him as a shepherd. He faced the warrior with a sling and stones."], scriptures: ["1 Samuel 16:1–23", "1 Samuel 17:32–50", "2 Samuel 11–12", "Psalm 51"], videoId: "YvoWDXNDJgs", videoTitle: "2 Samuel · An animated overview", videoSource: "BibleProject" },
  { name: "Esther", dates: "Esther 1–10", role: "Queen and courageous advocate", summary: "Courageously used her position to protect her people.", biography: ["Esther was a Jewish orphan raised by her cousin Mordecai. When she became queen of Persia, she kept her Jewish identity private at his request.", "Haman, an official at court, secured a decree ordering the destruction of the Jewish people throughout the empire. Mordecai urged Esther to plead with the king. Approaching him without an invitation could cost her life."], scriptures: ["Esther 2:5–18", "Esther 3:5–15", "Esther 4:8–17", "Esther 7:1–6", "Esther 8:3–17"], videoId: "JydNSlufRIs", videoTitle: "Esther · An animated overview", videoSource: "BibleProject" },
  { name: "Ruth", dates: "Ruth 1–4", role: "Loyal servant and ancestor", summary: "A story of loyalty, courage, and restoration after loss.", biography: ["Ruth and her mother-in-law Naomi had both lost their husbands. As Naomi prepared to return to Bethlehem, Ruth chose to leave her home in Moab and share Naomi’s future, her people and her faith.", "In Bethlehem, Ruth gathered the grain left behind by the harvesters. Boaz, the owner of the field, had heard how she had cared for Naomi."], scriptures: ["Ruth 1:1–18", "Ruth 2:1–13", "Ruth 4:13–17", "Matthew 1:1–6"], videoId: "0h1eoBeR4Jk", videoTitle: "Ruth · An animated overview", videoSource: "BibleProject" },
  { name: "Daniel", dates: "Daniel 1–12", role: "Prophet in exile", summary: "Faithfulness and wisdom in a culture that did not share his convictions.", biography: ["Taken from Judah to Babylon, Daniel trained for service in the royal court. He asked permission for himself and three friends to eat vegetables and drink water for ten days so they could honour God in what they ate.", "When the king demanded an explanation of his dream, Daniel asked his friends to pray with him. After God revealed the mystery in a vision, Daniel thanked Him for giving them wisdom."], scriptures: ["Daniel 1:1–20", "Daniel 2:13–23", "Daniel 6:6–23", "Daniel 7:13–14"], videoId: "9cSC9uobtPM", videoTitle: "Daniel · An animated overview", videoSource: "BibleProject" },
  { name: "Joseph", dates: "Genesis 37–50", role: "Dreamer and reconciler", summary: "A life of betrayal, perseverance, wisdom, and forgiveness.", biography: ["Joseph’s brothers stripped him of his robe and threw him into a pit. Sold into slavery, he was taken far from his family to Egypt.", "After a false accusation, Joseph found himself in prison. Genesis tells us that God was with him there. The prison keeper came to trust Joseph with the care of the other prisoners."], scriptures: ["Genesis 37:18–28", "Genesis 39:7–23", "Genesis 41:25–49", "Genesis 45:1–15", "Genesis 50:15–21"], videoId: "F4isSyennFo", videoTitle: "Genesis 12–50 · An animated overview", videoSource: "BibleProject" },
  { name: "Noah", dates: "Genesis 6–9", role: "Faithful builder", summary: "A picture of obedience when faithfulness looked unusual.", biography: ["Genesis describes a world filled with violence. In the middle of that account we meet Noah, a man who walked with God.", "God warned Noah of a flood and gave him instructions for building an ark. Noah gathered food for his family and the creatures that would share their shelter."], scriptures: ["Genesis 6:5–22", "Genesis 8:13–22", "Genesis 9:8–17"], videoId: "GQI72THyO5I", videoTitle: "Genesis 1–11 · An animated overview", videoSource: "BibleProject" },
  {
    name: "Mary Magdalene",
    dates: "Luke 8 and 24 · John 19–20",
    role: "Follower of Jesus and witness to His resurrection",
    summary: "Mary came to the tomb in tears and went to the disciples with news that she had seen Jesus alive.",
    biography: [
      "Luke introduces Mary Magdalene among the women who travelled with Jesus as He taught in towns and villages. Mary had experienced healing. Alongside Joanna, Susanna and others, she used what she had to support the work.",
      "John places Mary near the cross when Jesus was crucified. Luke names her among the women who returned from the empty tomb and told the apostles what they had heard. The apostles struggled to believe them.",
      "John’s Gospel lingers over one encounter. Mary stood outside the tomb weeping. She thought the man speaking to her was the gardener and asked where he had taken Jesus’ body. Then Jesus spoke her name. She turned and recognised her teacher.",
      "Jesus sent Mary to His followers. She told them she had seen the Lord and passed on His message. As you read John 20, notice how much of Mary’s story we hear in her own words.",
    ],
    scriptures: ["Luke 8:1–3", "John 19:25–27", "Luke 24:1–12", "John 20:1–18"],
  },
  {
    name: "Peter",
    dates: "Mark 1 and 3 · Luke 22 · John 21 · Acts 2",
    role: "Fisherman and apostle",
    summary: "After denying Jesus three times, Peter heard a familiar invitation to follow Him.",
    biography: [
      "Simon and his brother Andrew were casting a net into the Sea of Galilee when Jesus called them. They left their nets to follow Him. Mark tells us that Jesus named Simon Peter and chose him as one of the twelve.",
      "On the night of Jesus’ arrest, Peter followed at a distance. As he sat by a fire in the courtyard, he denied three times that he knew Jesus or belonged to His group. A cockerel crowed, Jesus turned to look at him and Peter went out in tears.",
      "John’s Gospel describes another fire, this time by the water. After rising from the dead, Jesus shared bread and fish with His disciples. When they finished breakfast, He asked Peter three times about his love for Him. Each time He asked Peter to care for His flock.",
      "Jesus called Peter to follow Him again. In Acts 2 we hear Peter telling a crowd that God had raised Jesus from the dead. How does the conversation by the second fire change the way you read the story of the first?",
    ],
    scriptures: ["Mark 1:16–20", "Mark 3:13–19", "Luke 22:54–62", "John 21:9–19", "Acts 2:32–41"],
  },
  {
    name: "Paul",
    dates: "Acts 9 and 13 · 1 Corinthians 15",
    role: "Apostle and letter writer",
    summary: "Paul once hunted down followers of Jesus. In Damascus, one of those followers welcomed him as a brother.",
    biography: [
      "Paul was also known as Saul. In Acts 9, Saul set out for Damascus intending to arrest people who followed Jesus. Near the city a light flashed around him. He fell to the ground and heard Jesus ask why he was persecuting Him.",
      "Unable to see, Saul needed his companions to lead him into the city. Meanwhile, Jesus asked a disciple named Ananias to visit him. Ananias spoke openly to the Lord about the harm Saul had done.",
      "Ananias went to the house, placed his hands on Saul and called him his brother. Saul regained his sight and was baptised. Soon he was telling people in the synagogues that Jesus is the Son of God.",
      "The church in Antioch later sent Saul and Barnabas out to share the Gospel. As you read about their time on Cyprus, notice how Acts 13 begins to use the name Paul.",
      "Writing to the church in Corinth, Paul counted himself among those who had seen the risen Jesus. He spoke frankly about persecuting the church and gave God’s grace the credit for the work he now did.",
    ],
    scriptures: ["Acts 9:1–22", "Acts 13:1–12", "1 Corinthians 15:1–11"],
  },
  {
    name: "John son of Zebedee",
    dates: "Mark 1 and 10 · Luke 9 · Acts 4 and 8",
    role: "One of the twelve apostles",
    summary: "John once wanted to call down fire on a Samaritan village. Later he went to Samaria to pray for new believers.",
    biography: [
      "John and his brother James were mending fishing nets with their father Zebedee nearby when Jesus called them. They left the boat and followed Him.",
      "The brothers once asked Jesus for the seats on either side of Him in His glory. The other ten disciples were indignant. Jesus gathered them all and taught them that anyone who wanted to be great among them must serve the others.",
      "Luke tells of a Samaritan village that declined to welcome Jesus on His way to Jerusalem. James and John asked whether they should call down fire on the village. Jesus rebuked them.",
      "Later, John and Peter stood together before the council in Jerusalem and spoke about Jesus. When word reached Jerusalem that people in Samaria had received God’s message, the apostles sent the pair to pray for them. Read those two scenes in Samaria together. What has changed?",
    ],
    scriptures: ["Mark 1:16–20", "Mark 10:35–45", "Luke 9:51–56", "Acts 4:13–22", "Acts 8:14–17"],
  },
  {
    name: "Lydia",
    dates: "Acts 16",
    role: "Trader and host in Philippi",
    summary: "Lydia listened to Paul by a river. Her home became a place where believers could gather.",
    biography: [
      "Lydia came from Thyatira and traded in purple goods. Acts introduces her in Philippi, where Paul and his companions went outside the city on the Sabbath to look for a place of prayer. They sat down beside the river and spoke with the women gathered there.",
      "Lydia already worshipped God. As she listened to Paul, the Lord opened her heart to his message. She and her household were baptised. Then she persuaded the travellers to come and stay at her house.",
      "Lydia’s home appears again at the end of the chapter. After Paul and Silas were released from prison, they went there to meet and encourage other believers before leaving the city.",
      "What difference might a familiar door and a welcome have made to those two travellers that day?",
    ],
    scriptures: ["Acts 16:11–15", "Acts 16:19–24", "Acts 16:35–40"],
  },
  {
    name: "Priscilla",
    dates: "Acts 18 · Romans 16 · 1 Corinthians 16",
    role: "Teacher and co-worker of Paul",
    summary: "Priscilla and Aquila welcomed Paul into their working life and helped a gifted speaker learn more about Jesus.",
    biography: [
      "Priscilla and her husband Aquila came to Corinth from Italy after the emperor Claudius ordered Jewish people to leave Rome. There they met Paul. The three shared the trade of tentmaking, and Paul stayed and worked with them.",
      "The couple travelled with Paul to Ephesus. There they heard Apollos speaking in the synagogue. He knew the Scriptures well and taught about Jesus with enthusiasm, though he knew only about John’s baptism.",
      "Priscilla and Aquila took Apollos aside and helped him understand God’s way more fully. When he went on to Achaia, believers there benefited from his teaching. Think of a time someone helped you see a familiar passage in a new light. What helped you listen?",
      "In his letter to Rome, Paul greets Priscilla by the name Prisca. He thanks her and Aquila for risking their lives for him. His letters also tell us that a church gathered in their home.",
    ],
    scriptures: ["Acts 18:1–4", "Acts 18:18–19", "Acts 18:24–28", "Romans 16:3–5", "1 Corinthians 16:19"],
  },
];

const messengers: Person[] = [
  { name: "Gladys Aylward", dates: "1902–1970", role: "Missionary to China", summary: "A determined missionary who served children and families in China.", biography: ["Gladys Aylward was a British missionary who followed a difficult calling to China. She served ordinary people, learned the language, and became known for courageous compassion during years of upheaval.", "Her story is remembered as a picture of perseverance: one person using hospitality, courage, and practical service to carry the Gospel into difficult circumstances."], scriptures: ["Matthew 28:18–20", "Mark 10:35–45", "Philippians 2:3–8"], videoId: "5TPFJYxb4q0", videoTitle: "The Gladys Aylward Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Billy Graham", dates: "1918–2018", role: "Evangelist", summary: "A twentieth-century evangelist who preached Christ to millions.", biography: ["Billy Graham became one of the most widely known evangelists of the twentieth century. Through large-scale evangelistic meetings, radio, television, and personal counsel, he consistently centered his message on Jesus Christ.", "His history also includes a strong emphasis on integrity, teamwork, and reaching people beyond church walls. His ministry influenced generations of Christian evangelism."], scriptures: ["1 Corinthians 2:1–5", "2 Timothy 4:1–5", "1 Peter 3:15–16" ] },
  { name: "Corrie ten Boom", dates: "1892–1983", role: "Rescuer, author, and witness", summary: "A witness of courage, forgiveness, and hope during wartime.", biography: ["Corrie ten Boom and her family helped hide Jewish people during the Second World War. Their actions led to imprisonment, yet Corrie continued to speak about faith and hope after the war.", "Her life is especially remembered for the difficult work of forgiveness. Through books and speaking, she told a story of God’s presence in suffering and the transforming power of grace."], scriptures: ["Micah 6:8", "Matthew 5:43–48", "2 Corinthians 1:3–7", "Ephesians 4:31–32"], videoId: "NFL4X4csNG8", videoTitle: "The Corrie ten Boom Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Hudson Taylor", dates: "1832–1905", role: "Missionary to China", summary: "A missionary who sought to communicate the Gospel within Chinese culture.", biography: ["Hudson Taylor served in China and became known for adopting local dress and customs so that he could communicate more naturally with the people he hoped to serve.", "He founded the China Inland Mission and emphasised prayer, dependence on God, and sending workers into regions with little Christian witness. His approach influenced later missions movements."], scriptures: ["Isaiah 6:8", "Romans 10:13–15", "2 Corinthians 5:14–20", "Matthew 9:35–38" ] },
  { name: "William Tyndale", dates: "c. 1494–1536", role: "Bible translator", summary: "Risked his life so ordinary people could read the Bible in English.", biography: ["William Tyndale believed that people should be able to read Scripture in their own language. He worked in secret, moved across Europe, and continued translating despite political and religious opposition.", "His work shaped the English Bible and helped place Scripture into the hands of ordinary readers. His story joins courage, scholarship, sacrifice, and a deep conviction that God’s Word should be accessible."], scriptures: ["Psalm 119:105", "Nehemiah 8:1–8", "2 Timothy 3:14–17", "Matthew 4:4"], videoId: "UJ0-01lCQhQ", videoTitle: "The William Tyndale Story", videoSource: "Torchlighters" },
  { name: "John Wesley", dates: "1703–1791", role: "Preacher and reformer", summary: "A preacher whose renewed understanding of grace shaped a movement.", biography: ["John Wesley was deeply religious, yet his early efforts left him frustrated and uncertain. His life changed as he came to understand saving grace as a living trust in Christ rather than a ladder of religious achievement.", "Wesley preached beyond established church buildings and organised small groups for prayer, Scripture, accountability, and practical care. His story shows how personal renewal can become faithful service to people on the margins."], scriptures: ["Ephesians 2:8–10", "Romans 5:1–5", "James 2:14–18", "Acts 20:24"], videoId: "gF4vkrOXw0c", videoTitle: "The John Wesley Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Amy Carmichael", dates: "1867–1951", role: "Missionary and protector", summary: "Served vulnerable children in India with courage and long perseverance.", biography: ["Amy Carmichael served in India for decades and became known for protecting children from exploitation. Her work required patience, organisation, prayer, and a willingness to remain faithful when recognition was absent.", "Her life invites us to see mission not as a platform but as costly love expressed through long obedience and practical protection of the vulnerable."], scriptures: ["Isaiah 58:6–12", "Matthew 18:5–6", "James 1:27", "Galatians 6:9–10" ], videoId: "P0TWAuIpIJ4", videoTitle: "The Amy Carmichael Story", videoSource: "Torchlighters · Vision Video" },
  { name: "John Bunyan", dates: "1628–1688", role: "Preacher and author", summary: "Continued to serve Christ and write with courage while imprisoned.", biography: ["John Bunyan was imprisoned because he would not stop preaching outside the established state church. Separated from his wife and children, he continued to write and encourage believers from his cell.", "His story shows that faithful witness is not measured only by visibility or comfort. Even in restriction, a life anchored in Christ can continue to speak with courage and hope."], scriptures: ["Acts 4:18–20", "2 Timothy 2:8–10", "Hebrews 10:32–39", "Philippians 1:12–14"], videoId: "nK6ZCJLq8Wc", videoTitle: "The John Bunyan Story", videoSource: "Torchlighters · Vision Video" },
];

const storyDetails: Record<string, StoryDetails> = {
  Abraham: {
    additions: [
      "When Abram was ninety-nine, God gave him the name Abraham and promised that he would become the father of many nations. Abraham was a hundred years old when his wife Sarah gave birth to Isaac.",
      "Abraham’s trust in God faced a painful test. As he prepared to sacrifice his son, the angel of the Lord called out to stop him. Isaac was spared. God provided a ram caught by its horns in a thicket, and Abraham offered it in Isaac’s place (Genesis 22:11–14).",
    ],
    moments: [{ quote: "I will make of thee a great nation, and I will bless thee.", reference: "Genesis 12:2" }, { quote: "He believed in the LORD; and he counted it to him for righteousness.", reference: "Genesis 15:6" }, { quote: "My son, God will provide himself a lamb for a burnt offering.", reference: "Genesis 22:8" }],
  },
  Moses: {
    additions: ["God sent Moses back to Pharaoh to lead the people out of Egypt. When Moses questioned his own ability, God promised to go with him.", "Moses led the Israelites out of slavery and through the wilderness. He died after seeing the promised land from Mount Nebo. Joshua carried on the work. Even the leader who stood before Pharaoh needed others to share the task."],
    moments: [{ quote: "Certainly I will be with thee.", reference: "Exodus 3:12" }, { quote: "Stand still, and see the salvation of the LORD.", reference: "Exodus 14:13" }, { quote: "The LORD is my strength and song, and he is become my salvation.", reference: "Exodus 15:2" }],
  },
  David: {
    additions: ["As king, David abused his power. He sent for Bathsheba and slept with her. When she told him she was pregnant, David arranged for her husband Uriah to be killed in battle. Bathsheba mourned him.", "The prophet Nathan confronted David, and David confessed his sin. Nathan spoke of God’s forgiveness and of lasting consequences. Read Psalm 51 alongside this account. What does it mean for a leader to seek mercy while taking responsibility for the harm he has caused?"],
    moments: [{ quote: "Man looketh on the outward appearance, but the LORD looketh on the heart.", reference: "1 Samuel 16:7" }, { quote: "The LORD is my shepherd; I shall not want.", reference: "Psalm 23:1" }, { quote: "Create in me a clean heart, O God; and renew a right spirit within me.", reference: "Psalm 51:10" }],
  },
  Esther: {
    additions: ["Esther asked the Jewish community in Susa to fast with her for three days. Then she went to the king. At a banquet she named Haman and asked the king to spare her life and the lives of her people.", "A new decree allowed the Jewish people to gather and defend themselves. As you read Esther’s story, notice the community that stood with her before she entered the king’s court."],
    moments: [{ quote: "Who knoweth whether thou art come to the kingdom for such a time as this?", reference: "Esther 4:14" }, { quote: "If I perish, I perish.", reference: "Esther 4:16" }, { quote: "The Jews had light, and gladness, and joy, and honour.", reference: "Esther 8:16" }],
  },
  Ruth: {
    additions: ["Boaz told Ruth to stay close to the women working in his fields. He gave her access to the workers’ drinking water and ordered the men to leave her in peace.", "Ruth and Boaz married, and Naomi held their son Obed in her arms. Obed would become the grandfather of King David. Matthew names Ruth in the family line of Jesus, giving this woman from Moab a place in the opening lines of his Gospel."],
    moments: [{ quote: "Whither thou goest, I will go; and where thou lodgest, I will lodge.", reference: "Ruth 1:16" }, { quote: "The LORD recompense thy work, and a full reward be given thee.", reference: "Ruth 2:12" }, { quote: "He shall be unto thee a restorer of thy life.", reference: "Ruth 4:15" }],
  },
  Daniel: {
    additions: ["Years later, King Darius signed a decree forbidding anyone to make a request of any god or person except the king for thirty days. Daniel kept praying to God three times a day, as he had done before.", "Daniel was thrown into a den of lions. In the morning he told the king that God had sent an angel to keep him safe. The book goes on to describe Daniel’s vision of a Kingdom that will outlast every empire."],
    moments: [{ quote: "Daniel purposed in his heart that he would not defile himself.", reference: "Daniel 1:8" }, { quote: "My God hath sent his angel, and hath shut the lions’ mouths.", reference: "Daniel 6:22" }, { quote: "The saints of the most High shall take the kingdom.", reference: "Daniel 7:18" }],
  },
  Joseph: {
    additions: ["Joseph interpreted Pharaoh’s dreams and warned him that seven years of plenty would be followed by seven years of famine. Pharaoh put him in charge of storing grain to feed the country.", "When his brothers needed food, Joseph had the power to decide their fate. He wept as he told them who he was. Years later, he spoke plainly about the evil they had intended and how God had used his position to save lives. He promised to provide for their families."],
    moments: [{ quote: "The LORD was with Joseph, and he was a prosperous man.", reference: "Genesis 39:2" }, { quote: "God meant it unto good, to bring to pass, as it is this day, to save much people alive.", reference: "Genesis 50:20" }, { quote: "I will nourish you, and your little ones.", reference: "Genesis 50:21" }],
  },
  Noah: {
    additions: ["When the waters had receded and the ground was dry, Noah and his family left the ark with the animals. Noah built an altar and worshipped God.", "God made a covenant, a solemn promise, with Noah, his descendants and every living creature. He set the rainbow in the clouds as a sign that a flood would never again destroy all life on earth. Notice how far beyond Noah’s own family that promise reaches."],
    moments: [{ quote: "Noah found grace in the eyes of the LORD.", reference: "Genesis 6:8" }, { quote: "Noah walked with God.", reference: "Genesis 6:9" }, { quote: "I do set my bow in the cloud, and it shall be for a token of a covenant.", reference: "Genesis 9:13" }],
  },
  "Gladys Aylward": {
    additions: ["Gladys did not begin with the resources or recognition people might expect from a missionary. She worked, saved, and travelled toward China because she believed God had called her there. Once she arrived, language, distance, cultural barriers, and political upheaval turned the calling into a daily test of patience and courage.", "Her care for children became especially urgent during wartime. The famous journey to safety was not a simple adventure but a costly act of responsibility toward vulnerable lives. Gladys’ witness is strongest when seen in the ordinary details: learning, welcoming, protecting, and returning to service when fear would have been understandable."],
    moments: [{ quote: "Whom shall I send, and who will go for us?", reference: "Isaiah 6:8" }, { quote: "The Son of man came not to be ministered unto, but to minister.", reference: "Mark 10:45" }, { quote: "Let us not be weary in well doing.", reference: "Galatians 6:9" }],
  },
  "Billy Graham": {
    additions: ["Billy Graham’s public ministry grew from a conviction that the message of Jesus should be spoken clearly and offered widely. Large meetings, radio, television, and personal conversations all became different settings for the same central invitation: turn to Christ and receive His grace.", "The scale of his influence could have made celebrity the centre, yet Graham repeatedly emphasised Scripture, prayer, teamwork, and personal integrity. His story is useful not because every method must be repeated, but because it asks how a public gift can remain directed toward Christ rather than toward the person holding the microphone."],
    moments: [{ quote: "For I determined not to know any thing among you, save Jesus Christ, and him crucified.", reference: "1 Corinthians 2:2" }, { quote: "Preach the word; be instant in season, out of season.", reference: "2 Timothy 4:2" }, { quote: "Be ready always to give an answer to every man that asketh you a reason of the hope that is in you.", reference: "1 Peter 3:15" }],
  },
  "Corrie ten Boom": {
    additions: ["The ten Boom family home in Haarlem became a place where ordinary work and extraordinary danger met. Behind the watch shop, the family helped Jewish people hide from Nazi persecution. Their decision placed the safety of the entire household at risk, but compassion became more important than self-preservation.", "Corrie survived imprisonment and the loss of her sister Betsie. After the war, she carried a difficult message about forgiveness—not as denial of evil, but as release from allowing evil to govern the future. Her life speaks honestly about suffering while pointing toward the grace that makes reconciliation possible."],
    moments: [{ quote: "He hath shewed thee, O man, what is good; and what doth the LORD require of thee.", reference: "Micah 6:8" }, { quote: "Love your enemies, bless them that curse you.", reference: "Matthew 5:44" }, { quote: "Be ye kind one to another, tenderhearted, forgiving one another.", reference: "Ephesians 4:32" }],
  },
  "Hudson Taylor": {
    additions: ["Hudson Taylor believed that mission required more than carrying a message across a border. It required listening, learning, and removing unnecessary barriers between the messenger and the people being served. His decision to live in local dress and engage Chinese culture was controversial to some, but it expressed a desire to communicate with humility.", "The China Inland Mission grew around prayerful dependence and a willingness to send workers inland, beyond the safer coastal centres. Taylor’s legacy is mixed with the limitations of his era, yet his central challenge remains valuable: Christian service must see people as neighbours, not projects, and must depend on God rather than on prestige."],
    moments: [{ quote: "Here am I; send me.", reference: "Isaiah 6:8" }, { quote: "How shall they hear without a preacher?", reference: "Romans 10:14" }, { quote: "Pray ye therefore the Lord of the harvest, that he will send forth labourers.", reference: "Matthew 9:38" }],
  },
  "William Tyndale": {
    additions: ["William Tyndale’s work began with a conviction that ordinary people should be able to encounter Scripture in their own language. At a time when translation could be treated as a threat, he left England and worked across Europe, revising phrases until the meaning could be both faithful and clear.", "The work demanded scholarship, secrecy, and sacrifice. Friends helped him, enemies pursued him, and imprisonment eventually led to execution. Yet the words he translated continued travelling farther than he could. Tyndale’s story reminds us that making truth accessible can be a form of courageous service."],
    moments: [{ quote: "Thy word is a lamp unto my feet, and a light unto my path.", reference: "Psalm 119:105" }, { quote: "They read in the book in the law of God distinctly, and gave the sense.", reference: "Nehemiah 8:8" }, { quote: "All scripture is given by inspiration of God, and is profitable.", reference: "2 Timothy 3:16" }],
  },
  "John Wesley": {
    additions: ["John Wesley began with intense religious discipline, but his early efforts left him anxious rather than assured. The turning point came when he encountered a living confidence in Christ’s grace. That experience did not make him passive; it gave him a new centre from which to preach, organise, and serve.", "Wesley took preaching outside the expected buildings and gathered people into small societies where prayer, Scripture, accountability, and practical holiness could grow together. His story shows both the danger of trying to earn God’s acceptance and the energy released when grace becomes the foundation of a life."],
    moments: [{ quote: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.", reference: "Ephesians 2:8" }, { quote: "Therefore being justified by faith, we have peace with God.", reference: "Romans 5:1" }, { quote: "I count not my life dear unto myself, so that I might finish my course with joy.", reference: "Acts 20:24" }],
  },
  "Amy Carmichael": {
    additions: ["Amy Carmichael served in India for decades, building a community that protected children who were vulnerable to exploitation. The work was not sustained by a single dramatic moment; it depended on long attention, practical organisation, prayer, and the courage to confront systems that harmed the powerless.", "She remained largely out of the public spotlight and continued serving through illness and limitation. Her story teaches that kingdom work is often measured in protection, presence, and perseverance. The people she welcomed were not interruptions to the mission; they were the mission in front of her."],
    moments: [{ quote: "Is not this the fast that I have chosen? to loose the bands of wickedness.", reference: "Isaiah 58:6" }, { quote: "Whosoever shall receive one such little child in my name receiveth me.", reference: "Matthew 18:5" }, { quote: "Pure religion and undefiled before God... is this, To visit the fatherless and widows in their affliction.", reference: "James 1:27" }],
  },
  "John Bunyan": {
    additions: ["John Bunyan’s faith was forged through inner struggle, conversion, preaching, and pressure from authorities. When he refused to stop preaching, imprisonment separated him from his wife and children. The cell was a place of loss, but it did not become the end of his usefulness.", "From prison, Bunyan wrote and encouraged. His best-known work turned the Christian journey into a memorable allegory of burden, temptation, perseverance, and hope. His story reminds readers that a restricted life can still offer a faithful witness when it remains anchored in Christ."],
    moments: [{ quote: "We cannot but speak the things which we have seen and heard.", reference: "Acts 4:20" }, { quote: "If we suffer, we shall also reign with him.", reference: "2 Timothy 2:12" }, { quote: "Ye have need of patience, that, after ye have done the will of God, ye might receive the promise.", reference: "Hebrews 10:36" }],
  },
};

const videoThemes: Record<string, string> = {
  Abraham: "Faith that follows the promise",
  Moses: "Courage to answer the call",
  David: "Worship, courage, and repentance",
  Esther: "Courage for such a time",
  Ruth: "Loyalty in the ordinary",
  Daniel: "Faithfulness in exile",
  Joseph: "Perseverance and forgiveness",
  Noah: "Obedience before the rain",
  "Gladys Aylward": "Compassion under pressure",
  "Billy Graham": "A clear message of grace",
  "Corrie ten Boom": "Courage, suffering, and forgiveness",
  "Hudson Taylor": "Mission with humility",
  "William Tyndale": "Truth made accessible",
  "John Wesley": "Grace that becomes action",
  "Amy Carmichael": "Protective love and perseverance",
  "John Bunyan": "Faithful witness under pressure",
};

const characterThemes: Record<string, string> = {
  Abraham: "Faith that follows God’s promise",
  Moses: "Courage to lead through uncertainty",
  David: "Worship, courage, and repentance",
  Esther: "Courage for a defining moment",
  Ruth: "Loyalty through loss and change",
  Daniel: "Faithfulness in exile",
  Joseph: "Perseverance through suffering",
  Noah: "Obedience before the outcome",
  "Mary Magdalene": "When Jesus called her by name",
  Peter: "A second call to follow",
  Paul: "Grace on the road to Damascus",
  "John son of Zebedee": "Learning to serve",
  Lydia: "An open heart and an open home",
  Priscilla: "Teaching through conversation",
  "Gladys Aylward": "Compassion in action",
  "Billy Graham": "Clarity in proclaiming Christ",
  "Corrie ten Boom": "Courage to forgive",
  "Hudson Taylor": "Humility across cultures",
  "William Tyndale": "Courage for accessible truth",
  "John Wesley": "Grace that becomes action",
  "Amy Carmichael": "Protective love for the vulnerable",
  "John Bunyan": "Faithful witness under pressure",
};

const missions: Record<string, string> = {
  Abraham: "To trust God’s promise and become a blessing to the nations through a covenant family formed by faith.",
  Moses: "To lead God’s people out of slavery, teach them covenant faithfulness, and guide them toward the promise God had given.",
  David: "To serve as a shepherd-king whose worship, courage, repentance, and leadership pointed Israel toward the need for a righteous King.",
  Esther: "To use her position to protect her people when silence would have left them vulnerable to destruction.",
  Ruth: "To embody faithful love through loyalty, hard work, and courage, becoming part of the family line through which God continued His promise.",
  Daniel: "To remain faithful to God in exile while serving wisely in public life and bearing witness to the lasting rule of God.",
  Joseph: "To preserve life during famine and turn a story of betrayal into an opportunity for truth, reconciliation, and mercy.",
  Noah: "To walk with God in a corrupt generation, obey His warning, and become a sign of preservation and covenant mercy.",
  "Mary Magdalene": "To tell the disciples that she had seen the risen Jesus and share the message He gave her.",
  Peter: "To care for the people Jesus entrusted to him and bear witness to the resurrection.",
  Paul: "To carry the news of Jesus to people across nations and help new churches grow in faith.",
  "John son of Zebedee": "To tell others what he had seen and heard with Jesus, and to pray for those receiving the Gospel.",
  Lydia: "To welcome those who brought the good news of Jesus to Philippi and make room for fellow believers.",
  Priscilla: "To help others understand the way of God and make a home for a community of believers.",
  "Gladys Aylward": "To carry the Gospel through practical compassion by serving, protecting, and leading vulnerable children and families in China.",
  "Billy Graham": "To proclaim Jesus Christ clearly and widely, inviting people to repentance and faith while keeping the message greater than the messenger.",
  "Corrie ten Boom": "To protect people targeted by persecution and later testify that Christ can sustain suffering and teach the difficult work of forgiveness.",
  "Hudson Taylor": "To communicate the Gospel in China with cultural humility and help send workers beyond the places where Christianity was already established.",
  "William Tyndale": "To make the Scriptures accessible in English so ordinary people could read and understand the Word of God.",
  "John Wesley": "To proclaim saving grace and organise communities where prayer, holiness, accountability, and practical love could flourish.",
  "Amy Carmichael": "To protect vulnerable children and serve them with long obedience, practical care, and a love that refused to look away.",
  "John Bunyan": "To preach Christ faithfully and encourage believers through writing even when imprisonment tried to silence his witness.",
};

export function defaultLearnPeople(kind: "figures" | "messengers"): LearnPersonContent[] {
  const source = kind === "figures" ? figures : messengers;
  return source.map((person, index) => ({
    ...person,
    image: "", // An editor can override the built-in illustration with an image URL.
    slug: learnSlug(person.name),
    sortOrder: (index + 1) * 10,
    theme: characterThemes[person.name] ?? "A life of faith and service",
    mission: missions[person.name] ?? "To serve God and others with faithfulness, courage, and love.",
    additions: storyDetails[person.name]?.additions ?? [],
    videoTheme: videoThemes[person.name] ?? "A life of faith and service",
  }));
}

type ChapterId = "gospel" | "spirit" | "kingdom" | "resurrection" | "neighbour" | "prayer";

type Chapter = Omit<LearnLessonContent, "slug" | "sortOrder"> & { reflection: string };

const chapters: Record<ChapterId, Chapter> = {
  gospel: {
    label: "The Gospel",
    kicker: "Chapter one · The foundation",
    title: "The Good News begins with Jesus",
    introduction: "In Jericho, Zacchaeus climbs a tree to catch a glimpse of Jesus. What happens when the man he came to see looks up and calls him by name?",
    sections: [
      {
        heading: "Jesus stops for Zacchaeus",
        paragraphs: [
          "Zacchaeus is a wealthy chief tax collector. When Jesus says He will stay at his house, Zacchaeus hurries down and welcomes Him with joy. The crowd grumbles that Jesus has chosen to stay with a sinner.",
          "Notice the order of events in verses 5–8. Jesus calls Zacchaeus before there is any talk of money. Then Zacchaeus speaks of giving half his possessions to the poor and repaying four times the amount if he has cheated anyone.",
        ],
      },
      {
        heading: "Who is this guest?",
        paragraphs: [
          "Jesus tells Zacchaeus that salvation has come to his home. He, too, belongs to Abraham’s family. Jesus explains that He came to find and save people who are lost. Sin draws us away from God and wounds our neighbours. Jesus comes looking for us even then.",
          "John introduces Jesus as the eternal Word, God’s Son who became human and lived among us. In the way Jesus sees Zacchaeus, we catch a glimpse of the Father’s love.",
        ],
      },
      {
        heading: "The gift of a new beginning",
        paragraphs: [
          "Jesus went on from Jericho towards Jerusalem. There He gave His life on the cross for our sins. Paul tells the Christians in Corinth that Christ was buried, that God raised Him on the third day and that many witnesses saw Him alive.",
          "The Gospel is this good news about Jesus. God offers us forgiveness and new life as a gift of grace. We can turn from sin and trust Christ. Like Zacchaeus, we can begin to ask how to put things right with the people we have hurt.",
        ],
      },
    ],
    scripture: ["Luke 19:1–10", "John 1:1–18", "Mark 10:42–45", "1 Corinthians 15:3–8", "Ephesians 2:4–10"],
    reflection: "How might Jesus’ welcome of Zacchaeus change the way you think about someone you find hard to welcome?",
    prayer: "Jesus, thank You for seeking me out. Help me to trust Your grace and to make amends where I have caused harm.",
  },
  spirit: {
    label: "Life in the Spirit",
    kicker: "Chapter two · Inner renewal",
    title: "Born of the Spirit, formed by Christ",
    introduction: "One night a teacher named Nicodemus comes to Jesus. He has seen signs of God at work, yet what Jesus says about a new birth leaves him full of questions. You can bring your questions too.",
    sections: [
      {
        heading: "A teacher asks how",
        paragraphs: [
          "Nicodemus wonders how an adult could be born a second time. Jesus speaks of being born of water and the Spirit. In verse 6, ‘flesh’ refers to our natural birth. To help Nicodemus understand the Spirit’s work, Jesus points to the wind. We hear it move even when we cannot trace its path.",
          "New life is a gift of God’s mercy. The Holy Spirit begins that work in us. As you read on to verses 16–17, notice why God sent His Son. He loves the world and offers eternal life to everyone who trusts in Jesus.",
        ],
      },
      {
        heading: "Learning to live by the Spirit",
        paragraphs: [
          "In Romans 8, Paul uses the word ‘flesh’ for the pull to live in resistance to God. He also says that God will give life to our bodies. Our whole selves matter to Him.",
          "In John 15, Jesus pictures His followers as branches growing from a vine. The branches draw their life from Him. We can stay close to Jesus by listening to His words, praying honestly and practising what He teaches.",
        ],
      },
      {
        heading: "Fruit we can recognise",
        paragraphs: [
          "Paul describes the Spirit’s work in us as fruit. In Galatians 5 he names love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control.",
          "Think of a conversation that usually ends in an argument. The first sign of growth might be a pause long enough to listen. When we speak harshly, we can ask for forgiveness and try again.",
        ],
      },
    ],
    scripture: ["John 3:1–17", "Titus 3:4–7", "Romans 8:5–14", "John 15:1–12", "Galatians 5:16–25"],
    reflection: "Which question would you like to ask Jesus if you could sit beside Nicodemus that night?",
    prayer: "Holy Spirit, help me bring my questions to Jesus. Grow patience and kindness in me, especially when I find it hard to listen.",
  },
  kingdom: {
    label: "Kingdom Living",
    kicker: "Chapter three · A lasting perspective",
    title: "Living for what does not pass away",
    introduction: "In the Sermon on the Mount, Jesus moves from treasure stored on earth to the birds overhead and the flowers underfoot. What connects the things we store up with the things we worry about?",
    sections: [
      {
        heading: "Where our treasure leads us",
        paragraphs: [
          "Jesus asks us to picture a moth eating through precious clothes or a thief breaking into a home. What we spend years gathering can disappear in a moment. Our hearts follow the things we treasure.",
          "Money can become a master. We might recognise its pull when we measure a neighbour’s worth by what they own or when the thought of sharing leaves us afraid that we will have too little.",
        ],
      },
      {
        heading: "The Father knows what we need",
        paragraphs: [
          "Food and clothing are real needs. Jesus invites His listeners to look at the birds that God feeds and the wildflowers He clothes. Their Father knows what they need, and they matter deeply to Him.",
          "Jesus calls us to put God’s Kingdom and His righteousness first. If you are worried about tomorrow’s meals, you can tell God and ask someone you trust for help. If you have enough to share, you might quietly offer a neighbour a meal.",
        ],
      },
      {
        heading: "A hope we can share",
        paragraphs: [
          "In Romans 12, Paul describes a community learning to live this way. People share what they have, open their homes and sit with those who are grieving.",
          "Revelation 21 gives us a picture of the future that Christians hope for. God comes to live among His people and wipes the tears from their eyes. That hope gives us a reason to draw close to people who are hurting today.",
        ],
      },
    ],
    scripture: ["Matthew 6:19–34", "1 John 2:15–17", "Romans 12:1–15", "2 Corinthians 4:16–18", "Revelation 21:1–5"],
    reflection: "As you hear Jesus speak about food and clothing, what help could you offer or ask for this week?",
    prayer: "Father, You know what I need today. Help me to trust You, receive help with gratitude and share what I have with others.",
  },
  resurrection: {
    label: "The Resurrection",
    kicker: "Chapter four · Easter morning",
    title: "What the women found at the tomb",
    introduction: "Early in the morning, a group of women set out with spices they had prepared for Jesus’ body. By the time they returned, they had a message for His friends. Follow the women through Luke’s account of that first Easter morning.",
    sections: [
      {
        heading: "The spices they carried",
        paragraphs: [
          "At the end of Luke 23, the women from Galilee watch as Joseph of Arimathea lays Jesus’ body in a tomb. They go home to prepare spices and ointments, then rest on the Sabbath. Their preparations tell us what they expect to find when they return.",
          "At dawn the stone has been rolled away. The women step inside and find the body gone. Luke describes their confusion and then their fear as two men in dazzling clothes stand beside them.",
        ],
      },
      {
        heading: "A message they remember",
        paragraphs: [
          "The men tell the women that Jesus has risen. They remind them that in Galilee Jesus told them He would be handed over, crucified and raised on the third day. In verse 8 the women remember His words. They turn back to tell the others.",
          "Luke names Mary Magdalene, Joanna and Mary the mother of James, and tells us other women were with them. The apostles dismiss their account. Peter runs to the tomb, sees the linen strips and goes home still wondering. Where do you recognise your own response in this story?",
        ],
      },
      {
        heading: "A hope that reaches beyond death",
        paragraphs: [
          "Later in the chapter, Jesus stands among His followers. They are frightened, so He shows them His hands and feet and eats in front of them. The Jesus who died on the cross is alive. He sends His friends to carry the news of forgiveness to people of every nation.",
          "In 1 Corinthians 15, Paul compares Christ’s resurrection to the first part of a harvest. More will follow. Those who belong to Christ share the hope of being raised when He returns. If you are grieving, you can bring both your sorrow and your questions to Him.",
        ],
      },
    ],
    scripture: ["Luke 24:1–12", "Luke 23:44–56", "John 20:11–18", "Luke 24:36–49", "1 Corinthians 15:12–23"],
    reflection: "Peter went home wondering. If you could walk with him that morning, what would you want to ask or tell him?",
    prayer: "Risen Jesus, meet me in my questions. Help me to trust Your promise of life and to sit patiently with those who grieve.",
  },
  neighbour: {
    label: "Love Your Neighbour",
    kicker: "Chapter five · Mercy in practice",
    title: "Who stopped on the road to Jericho?",
    introduction: "A man who knows God’s law asks Jesus who counts as his neighbour. Jesus tells him about a wounded traveller and three people who see him. Listen for the way Jesus changes the question.",
    sections: [
      {
        heading: "Two commands the man already knows",
        paragraphs: [
          "The conversation begins with a question about eternal life. Jesus invites the man to say what he reads in the law. His answer brings together two commands from Israel’s Scriptures. Deuteronomy calls people to love God with their whole being. Leviticus calls them to love their neighbour as themselves.",
          "Jesus affirms the answer and asks the man to live it out. The man wants to justify himself, so he asks where the responsibility to love begins and ends. Jesus takes him to a road between Jerusalem and Jericho.",
        ],
      },
      {
        heading: "The person who comes near",
        paragraphs: [
          "Robbers have stripped a traveller, beaten him and left him close to death. A priest and then a Levite see him. Both cross to the other side. Jesus leaves their reasons unstated. A Samaritan sees the same man and feels compassion.",
          "Why might a Samaritan surprise Jesus’ listeners? In John 4, a Samaritan woman is astonished that Jesus, a Jewish man, would ask her for water. Here Jesus makes a Samaritan the person whose mercy the expert in the law is invited to imitate.",
        ],
      },
      {
        heading: "What mercy costs",
        paragraphs: [
          "Read verses 34–35 slowly. The Samaritan uses his supplies to dress the wounds, gives the man a ride and spends time caring for him at an inn. He pays the innkeeper to continue that care and offers to cover any extra expense when he returns.",
          "At the end Jesus asks which traveller acted as a neighbour to the injured man. The answer turns on mercy. Think of someone whose need you have noticed. You might ask what would help, offer a lift or invite another person to share the work.",
        ],
      },
    ],
    scripture: ["Luke 10:25–37", "Deuteronomy 6:4–9", "Leviticus 19:15–18", "John 4:7–10", "1 John 3:16–18"],
    reflection: "Whose need have you been tempted to walk past, and what is one act of mercy you could offer this week?",
    prayer: "Jesus, open my eyes to the person in front of me. Give me the courage to come near, the humility to listen and the patience to follow through.",
  },
  prayer: {
    label: "Learning to Pray",
    kicker: "Chapter six · The Lord’s Prayer",
    title: "When you wonder what to say to God",
    introduction: "One of Jesus’ disciples once asked Him to teach them to pray. If you have ever sat in silence wondering how to begin, you are in good company. In Matthew’s Gospel, Jesus gives His followers words they can use together or alone.",
    sections: [
      {
        heading: "A quiet place to begin",
        paragraphs: [
          "Jesus describes people choosing a busy street corner so others will notice them praying. Then He invites His listeners to imagine a room with the door closed. Who is listening there? The Father who sees them in private already knows what they need.",
          "Jesus also warns against trying to win a hearing by piling up words. Later, in the garden of Gethsemane, Jesus Himself returns to the same words in prayer. You can bring a concern to God again, even when you have nothing new to say.",
        ],
      },
      {
        heading: "From God’s Kingdom to today’s bread",
        paragraphs: [
          "Read verses 9–10 aloud if you can. The prayer begins with our Father. We ask that people honour His name, that His Kingdom come and that His will shape life here on earth. Pause over one situation where you long to see that happen.",
          "Then Jesus teaches us to ask for bread for today. Notice the word ‘us’. Even behind a closed door we can pray with someone else’s hunger in mind. Name one need of your own and one need of a neighbour.",
        ],
      },
      {
        heading: "Forgiveness and help",
        paragraphs: [
          "The prayer moves from bread to debts. In verses 14–15 Jesus speaks about forgiving people who have wronged us. We can name the harm we have done, ask for mercy and tell God honestly where forgiving someone feels difficult. You can pray about forgiveness while keeping boundaries that protect you.",
          "Jesus also teaches us to ask for help when we face temptation and evil. If the words run out, pause there. Paul writes in Romans 8 that the Holy Spirit helps us in our weakness and prays for us when we struggle to pray.",
        ],
      },
    ],
    scripture: ["Matthew 6:5–13", "Luke 11:1–4", "Matthew 6:14–15", "Matthew 26:36–44", "Romans 8:26–27"],
    reflection: "Which line of the Lord’s Prayer speaks most directly to your life today, and how would you put it in your own words?",
    prayer: "Father, You know what I need. Help me to speak honestly with You, to remember my neighbours and to follow Your will today.",
  },
};

export function defaultLearnLessons(): LearnLessonContent[] {
  return (Object.keys(chapters) as ChapterId[]).map((slug, index) => ({
    slug,
    sortOrder: (index + 1) * 10,
    ...chapters[slug],
  }));
}
