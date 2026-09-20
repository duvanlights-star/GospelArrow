import { learnSlug, type LearnLessonContent, type LearnPersonContent } from "@/lib/learn/content";

type Person = {
  name: string;
  dates: string;
  role: string;
  image: string;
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
  { name: "Abraham", dates: "Genesis 12–25", role: "Father of faith", image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85", summary: "A journey of faith, promise, and obedience.", biography: ["Abraham’s story begins with a call to leave what was familiar and trust God’s promise. His journey was not without uncertainty, but he continued to walk forward in faith.", "His life reminds readers that faith is often lived one step at a time. God formed a covenant with Abraham and used his story to point toward a blessing that would reach the nations."], scriptures: ["Genesis 12:1–9", "Genesis 15:1–6", "Genesis 22:1–18"], videoId: "F4isSyennFo", videoTitle: "Genesis 12–50 · An animated overview", videoSource: "BibleProject" },
  { name: "Moses", dates: "Exodus–Deuteronomy", role: "Leader and deliverer", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85", summary: "Called to lead God’s people from slavery to freedom.", biography: ["Moses was raised in a complicated place and later encountered God in the wilderness. Though he felt inadequate, he accepted the call to confront Pharaoh and lead Israel.", "His history includes deliverance, covenant, worship, leadership, and perseverance. Moses shows how God can work through a hesitant servant with a difficult assignment."], scriptures: ["Exodus 3:1–12", "Exodus 12:31–42", "Deuteronomy 34:1–12"], videoId: "jH_aojNJM3E", videoTitle: "Exodus 1–18 · An animated overview", videoSource: "BibleProject" },
  { name: "David", dates: "1 Samuel 16–31 · 2 Samuel · 1 Kings 1–2 · 1 Chronicles 11–29 · Psalms", role: "King and worshipper", image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=85", summary: "A shepherd whose life became a story of worship and repentance.", biography: ["David began as a shepherd and was chosen while still young. His courage, musical gifts, and trust in God became visible long before he wore a crown.", "David’s story also includes serious failure. His honest repentance teaches that spiritual maturity includes returning to God with humility after we fall."], scriptures: ["1 Samuel 16:1–13", "1 Samuel 17:32–50", "2 Samuel 11–12", "Psalm 51"], videoId: "YvoWDXNDJgs", videoTitle: "2 Samuel · An animated overview", videoSource: "BibleProject" },
  { name: "Esther", dates: "Esther 1–10", role: "Queen and courageous advocate", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85", summary: "Courageously used her position to protect her people.", biography: ["Esther lived in a foreign empire and carried a hidden identity. When her people faced danger, she was challenged to use her influence at great personal risk.", "Her history celebrates courage, wisdom, timing, and faithful action. Esther encourages readers to consider how their position may become an opportunity to protect and serve others."], scriptures: ["Esther 2:5–18", "Esther 4:12–17", "Esther 7:1–6"], videoId: "JydNSlufRIs", videoTitle: "Esther · An animated overview", videoSource: "BibleProject" },
  { name: "Ruth", dates: "Ruth 1–4", role: "Loyal servant and ancestor", image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85", summary: "A story of loyalty, courage, and restoration after loss.", biography: ["Ruth chose faithfulness when returning to her own people would have been easier. Her loyalty to Naomi led her into an unfamiliar land and a new future shaped by trust and hard work.", "The book of Ruth shows God working through ordinary kindness, family responsibility, and daily faithfulness. Ruth became part of the family line of David and, in the Christian story, the Messiah."], scriptures: ["Ruth 1:6–18", "Ruth 2:8–13", "Ruth 4:13–17"], videoId: "0h1eoBeR4Jk", videoTitle: "Ruth · An animated overview", videoSource: "BibleProject" },
  { name: "Daniel", dates: "Daniel 1–12", role: "Prophet in exile", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85", summary: "Faithfulness and wisdom in a culture that did not share his convictions.", biography: ["Daniel served in a powerful foreign empire without surrendering his devotion to God. He learned, worked, and carried responsibility while keeping his identity rooted in faith.", "His story speaks to anyone trying to honour God in a complicated culture. Daniel’s courage was joined to wisdom, prayer, humility, and hope in God’s greater Kingdom."], scriptures: ["Daniel 1:8–20", "Daniel 3:16–18", "Daniel 6:10–23", "Daniel 7:13–14"], videoId: "9cSC9uobtPM", videoTitle: "Daniel · An animated overview", videoSource: "BibleProject" },
  { name: "Joseph", dates: "Genesis 37–50", role: "Dreamer and reconciler", image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=85", summary: "A life of betrayal, perseverance, wisdom, and forgiveness.", biography: ["Joseph’s story moves from family betrayal to slavery, imprisonment, and unexpected leadership. His gifts did not remove hardship, but God remained present through every change in his circumstances.", "When Joseph gained power, he chose a difficult path of wisdom and reconciliation. His story asks how God can bring preservation and healing even through what others intended for harm."], scriptures: ["Genesis 37:18–28", "Genesis 41:38–44", "Genesis 45:1–15", "Genesis 50:15–21"], videoId: "F4isSyennFo", videoTitle: "Genesis 12–50 · An animated overview", videoSource: "BibleProject" },
  { name: "Noah", dates: "Genesis 6–9", role: "Faithful builder", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85", summary: "A picture of obedience when faithfulness looked unusual.", biography: ["Noah lived in a violent and corrupt generation, yet the story presents him as a person who walked with God. His obedience required patience, work, and trust before he could see the outcome.", "The story also moves beyond the flood to God’s covenant and promise. It reminds readers that judgment and mercy, human responsibility and divine faithfulness, belong together in the biblical account."], scriptures: ["Genesis 6:9–22", "Genesis 8:20–22", "Genesis 9:8–17"], videoId: "GQI72THyO5I", videoTitle: "Genesis 1–11 · An animated overview", videoSource: "BibleProject" },
];

const messengers: Person[] = [
  { name: "Gladys Aylward", dates: "1902–1970", role: "Missionary to China", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85", summary: "A determined missionary who served children and families in China.", biography: ["Gladys Aylward was a British missionary who followed a difficult calling to China. She served ordinary people, learned the language, and became known for courageous compassion during years of upheaval.", "Her story is remembered as a picture of perseverance: one person using hospitality, courage, and practical service to carry the Gospel into difficult circumstances."], scriptures: ["Matthew 28:18–20", "Mark 10:35–45", "Philippians 2:3–8"], videoId: "5TPFJYxb4q0", videoTitle: "The Gladys Aylward Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Billy Graham", dates: "1918–2018", role: "Evangelist", image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=85", summary: "A twentieth-century evangelist who preached Christ to millions.", biography: ["Billy Graham became one of the most widely known evangelists of the twentieth century. Through large-scale evangelistic meetings, radio, television, and personal counsel, he consistently centered his message on Jesus Christ.", "His history also includes a strong emphasis on integrity, teamwork, and reaching people beyond church walls. His ministry influenced generations of Christian evangelism."], scriptures: ["1 Corinthians 2:1–5", "2 Timothy 4:1–5", "1 Peter 3:15–16" ] },
  { name: "Corrie ten Boom", dates: "1892–1983", role: "Rescuer, author, and witness", image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=85", summary: "A witness of courage, forgiveness, and hope during wartime.", biography: ["Corrie ten Boom and her family helped hide Jewish people during the Second World War. Their actions led to imprisonment, yet Corrie continued to speak about faith and hope after the war.", "Her life is especially remembered for the difficult work of forgiveness. Through books and speaking, she told a story of God’s presence in suffering and the transforming power of grace."], scriptures: ["Micah 6:8", "Matthew 5:43–48", "2 Corinthians 1:3–7", "Ephesians 4:31–32"], videoId: "NFL4X4csNG8", videoTitle: "The Corrie ten Boom Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Hudson Taylor", dates: "1832–1905", role: "Missionary to China", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85", summary: "A missionary who sought to communicate the Gospel within Chinese culture.", biography: ["Hudson Taylor served in China and became known for adopting local dress and customs so that he could communicate more naturally with the people he hoped to serve.", "He founded the China Inland Mission and emphasised prayer, dependence on God, and sending workers into regions with little Christian witness. His approach influenced later missions movements."], scriptures: ["Isaiah 6:8", "Romans 10:13–15", "2 Corinthians 5:14–20", "Matthew 9:35–38" ] },
  { name: "William Tyndale", dates: "c. 1494–1536", role: "Bible translator", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85", summary: "Risked his life so ordinary people could read the Bible in English.", biography: ["William Tyndale believed that people should be able to read Scripture in their own language. He worked in secret, moved across Europe, and continued translating despite political and religious opposition.", "His work shaped the English Bible and helped place Scripture into the hands of ordinary readers. His story joins courage, scholarship, sacrifice, and a deep conviction that God’s Word should be accessible."], scriptures: ["Psalm 119:105", "Nehemiah 8:1–8", "2 Timothy 3:14–17", "Matthew 4:4"], videoId: "UJ0-01lCQhQ", videoTitle: "The William Tyndale Story", videoSource: "Torchlighters" },
  { name: "John Wesley", dates: "1703–1791", role: "Preacher and reformer", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85", summary: "A preacher whose renewed understanding of grace shaped a movement.", biography: ["John Wesley was deeply religious, yet his early efforts left him frustrated and uncertain. His life changed as he came to understand saving grace as a living trust in Christ rather than a ladder of religious achievement.", "Wesley preached beyond established church buildings and organised small groups for prayer, Scripture, accountability, and practical care. His story shows how personal renewal can become faithful service to people on the margins."], scriptures: ["Ephesians 2:8–10", "Romans 5:1–5", "James 2:14–18", "Acts 20:24"], videoId: "gF4vkrOXw0c", videoTitle: "The John Wesley Story", videoSource: "Torchlighters · Vision Video" },
  { name: "Amy Carmichael", dates: "1867–1951", role: "Missionary and protector", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85", summary: "Served vulnerable children in India with courage and long perseverance.", biography: ["Amy Carmichael served in India for decades and became known for protecting children from exploitation. Her work required patience, organisation, prayer, and a willingness to remain faithful when recognition was absent.", "Her life invites us to see mission not as a platform but as costly love expressed through long obedience and practical protection of the vulnerable."], scriptures: ["Isaiah 58:6–12", "Matthew 18:5–6", "James 1:27", "Galatians 6:9–10" ], videoId: "P0TWAuIpIJ4", videoTitle: "The Amy Carmichael Story", videoSource: "Torchlighters · Vision Video" },
  { name: "John Bunyan", dates: "1628–1688", role: "Preacher and author", image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=85", summary: "Continued to serve Christ and write with courage while imprisoned.", biography: ["John Bunyan was imprisoned because he would not stop preaching outside the established state church. Separated from his wife and children, he continued to write and encourage believers from his cell.", "His story shows that faithful witness is not measured only by visibility or comfort. Even in restriction, a life anchored in Christ can continue to speak with courage and hope."], scriptures: ["Acts 4:18–20", "2 Timothy 2:8–10", "Hebrews 10:32–39", "Philippians 1:12–14"], videoId: "nK6ZCJLq8Wc", videoTitle: "The John Bunyan Story", videoSource: "Torchlighters · Vision Video" },
];

const storyDetails: Record<string, StoryDetails> = {
  Abraham: {
    additions: ["The promise did not unfold quickly. Abraham and Sarah knew seasons of waiting, confusion, and imperfect decisions. Yet God continued to return to His covenant, teaching Abraham that faith is not the absence of questions; it is continuing to trust the One who has spoken.", "The journey reached its most searching moment when Abraham was asked to place Isaac on the altar. The story does not present Abraham as a hero who understood everything. It presents a man who learned that God is faithful even at the edge of his understanding, and that the Lord Himself provides what obedience cannot produce."],
    moments: [{ quote: "I will make of thee a great nation, and I will bless thee.", reference: "Genesis 12:2" }, { quote: "He believed in the LORD; and he counted it to him for righteousness.", reference: "Genesis 15:6" }, { quote: "My son, God will provide himself a lamb for a burnt offering.", reference: "Genesis 22:8" }],
  },
  Moses: {
    additions: ["Moses first tried to solve injustice through his own strength and then spent years hidden in the wilderness. There, at the burning bush, God met him in an ordinary place and called him into a work he felt unable to do. Moses’ reluctance became part of the story rather than a barrier God could not overcome.", "Leadership then became a long obedience: confronting Pharaoh, guiding a frightened people, receiving the covenant, interceding after failure, and learning patience in the wilderness. Moses’ life is both a story of deliverance and a reminder that serving God still requires humility, repentance, and dependence."],
    moments: [{ quote: "Certainly I will be with thee.", reference: "Exodus 3:12" }, { quote: "Stand still, and see the salvation of the LORD.", reference: "Exodus 14:13" }, { quote: "The LORD is my strength and song, and he is become my salvation.", reference: "Exodus 15:2" }],
  },
  David: {
    additions: ["David’s early life carried the quiet formation of a shepherd: responsibility, music, courage, and attentiveness. When Samuel anointed him, the family learned that God’s sight is different from human reputation. David’s public victories grew out of a private life that had already learned to trust God.", "His reign also exposes the danger of power without self-control. David’s failure with Bathsheba brought grief and consequences, but he did not hide behind his position forever. He confessed, accepted correction, and returned to God as a man who knew that a throne could never replace a clean heart."],
    moments: [{ quote: "Man looketh on the outward appearance, but the LORD looketh on the heart.", reference: "1 Samuel 16:7" }, { quote: "The LORD is my shepherd; I shall not want.", reference: "Psalm 23:1" }, { quote: "Create in me a clean heart, O God; and renew a right spirit within me.", reference: "Psalm 51:10" }],
  },
  Esther: {
    additions: ["Esther entered the Persian palace carrying a story she could not safely announce. Her position gave her influence, but it also placed her close to a system where one royal decision could destroy an entire people. Mordecai’s warning forced her to consider whether comfort had become more important than faithfulness.", "Esther did not rush into the king’s presence without preparation. She fasted, acted with patience, and used wisdom rather than spectacle. Her courage was not the absence of fear; it was the decision to risk herself for others. The deliverance of her people became a testimony to providence working through an ordinary person’s faithful choice."],
    moments: [{ quote: "Who knoweth whether thou art come to the kingdom for such a time as this?", reference: "Esther 4:14" }, { quote: "If I perish, I perish.", reference: "Esther 4:16" }, { quote: "The Jews had light, and gladness, and joy, and honour.", reference: "Esther 8:16" }],
  },
  Ruth: {
    additions: ["Ruth had every reason to return to what was familiar, yet she chose to remain with Naomi through grief and uncertainty. Her decision was not dramatic in the way a battle is dramatic; it was the quiet courage of committing herself to another person when there was no guarantee of security.", "In Bethlehem, Ruth worked in the fields and received kindness from Boaz. The story honours her diligence and his integrity, while showing God weaving redemption through ordinary work, family responsibility, and faithful promises. Ruth’s place in David’s family line reminds us that God’s purposes often move through people others might overlook."],
    moments: [{ quote: "Whither thou goest, I will go; and where thou lodgest, I will lodge.", reference: "Ruth 1:16" }, { quote: "The LORD recompense thy work, and a full reward be given thee.", reference: "Ruth 2:12" }, { quote: "He shall be unto thee a restorer of thy life.", reference: "Ruth 4:15" }],
  },
  Daniel: {
    additions: ["Daniel’s exile began with the loss of home, familiar worship, and national security. Babylon offered education and status, but Daniel learned to serve within the empire without allowing the empire to own his conscience. His faith was disciplined in small choices before it was tested in public danger.", "When prayer became illegal, Daniel did not invent a performance of courage. He simply continued the practice that had shaped his life. The lions’ den is memorable, but the deeper lesson is the steady life that made prayer natural. Daniel’s visions then widened his horizon: earthly kingdoms rise and fall, while God’s rule remains."],
    moments: [{ quote: "Daniel purposed in his heart that he would not defile himself.", reference: "Daniel 1:8" }, { quote: "My God hath sent his angel, and hath shut the lions’ mouths.", reference: "Daniel 6:22" }, { quote: "The saints of the most High shall take the kingdom.", reference: "Daniel 7:18" }],
  },
  Joseph: {
    additions: ["Joseph’s early dreams seemed to deepen the distance between him and his brothers. Their jealousy turned into violence, and the favoured son became a slave far from home. In Egypt he served faithfully, yet even integrity did not protect him from false accusation or imprisonment.", "Years later, Joseph’s ability to interpret dreams brought him before Pharaoh, and wisdom placed him in authority during famine. When his brothers stood before him, he had enough power to punish them. Instead, after a painful process of truth and recognition, he chose preservation and reconciliation. His story holds together suffering, providence, and forgiveness without pretending that the harm was insignificant."],
    moments: [{ quote: "The LORD was with Joseph, and he was a prosperous man.", reference: "Genesis 39:2" }, { quote: "God meant it unto good, to bring to pass, as it is this day, to save much people alive.", reference: "Genesis 50:20" }, { quote: "I will nourish you, and your little ones.", reference: "Genesis 50:21" }],
  },
  Noah: {
    additions: ["Noah’s faithfulness took the form of a long, demanding assignment. He built before the rain came, working on a promise other people could not see. The story does not describe a perfect man who never failed; it describes someone who walked with God in a violent generation and trusted God’s word enough to act.", "After the waters receded, Noah built an altar before he built a new reputation. God answered with a covenant sign in the sky, turning the rainbow into a reminder of mercy and commitment. Noah’s story therefore moves from judgment to preservation and from fear to a promise that creation remains held in God’s care."],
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
    slug: learnSlug(person.name),
    sortOrder: (index + 1) * 10,
    theme: characterThemes[person.name] ?? "A life of faith and service",
    mission: missions[person.name] ?? "To serve God and others with faithfulness, courage, and love.",
    additions: storyDetails[person.name]?.additions ?? [],
    videoTheme: videoThemes[person.name] ?? "A life of faith and service",
  }));
}

type ChapterId = "gospel" | "spirit" | "kingdom";

type Chapter = {
  label: string;
  kicker: string;
  title: string;
  introduction: string;
  sections: { heading: string; paragraphs: string[] }[];
  scripture: string[];
  prayer: string;
};

const chapters: Record<ChapterId, Chapter> = {
  gospel: {
    label: "The Gospel",
    kicker: "Chapter one · The foundation",
    title: "The Good News begins with Jesus",
    introduction: "Christian faith begins with an announcement, not a self-improvement project: God has come near in Jesus Christ. The Gospel tells the story of God’s love, humanity’s need, Christ’s saving work, and the invitation to receive new life by grace.",
    sections: [
      { heading: "A restored relationship with God", paragraphs: ["People are made for fellowship with God, yet sin turns the human heart inward and fractures that fellowship. The answer is deeper than trying harder or presenting a better version of ourselves. God moves toward us with mercy and opens a way home.", "The Good News is that forgiveness is not something we manufacture. It is a gift God offers through Jesus Christ—received with humility, faith, and a willingness to turn toward Him."] },
      { heading: "Who Jesus is", paragraphs: ["Jesus is not only an inspiring teacher or a religious example. The Christian confession is that He is the eternal Son of God who truly entered human history as a man. In Jesus, God makes Himself known: His holiness, compassion, truth, and love are seen together.", "To look at Jesus is to encounter the heart of the Father. He welcomes the broken without approving what destroys them, speaks truth without cruelty, and calls people into a life that is both forgiven and transformed."] },
      { heading: "Why Jesus came", paragraphs: ["Jesus came to seek and save the lost, to serve rather than be served, and to reconcile people to God. He announced the Kingdom of God, confronted the power of sin, cared for the overlooked, and called people to follow Him.", "At the cross, Jesus gave Himself for sinners. In the resurrection, God raised Him from the dead and opened the way to living hope. The Gospel is therefore not simply advice for a better life; it is the good news of what God has done in the risen Christ."] },
    ],
    scripture: ["John 1:1–18", "Mark 10:45", "Luke 19:10", "1 Corinthians 15:3–8", "Ephesians 2:4–10"],
    prayer: "Jesus, help me to see who You are, receive Your grace, and trust the new life You offer.",
  },
  spirit: {
    label: "Life in the Spirit",
    kicker: "Chapter two · Inner renewal",
    title: "Born of the Spirit, formed by Christ",
    introduction: "The Christian life is not merely a change of vocabulary, habits, or outward appearance. Jesus speaks of a new birth: God gives spiritual life, and the Holy Spirit begins a work of renewal that reaches our desires, motives, relationships, and choices.",
    sections: [
      { heading: "What it means to be born of the Spirit", paragraphs: ["When Jesus spoke about being born again, He described a work that human effort cannot produce. The Spirit awakens the heart to God, brings conviction and faith, and begins making a person new. This new birth is received as grace, not achieved as a performance.", "Spiritual life grows through trust and surrender to Jesus. Prayer, Scripture, worship, Christian friendship, and obedience do not purchase God’s love; they help us remain open to His transforming presence."] },
      { heading: "The flesh and the Spirit", paragraphs: ["In the Bible, ‘the flesh’ does not mean that the human body is evil. It describes a life organised around self-rule—a way of thinking and desiring that resists God. The carnal mind asks what serves the self first; the Spirit-led mind learns to ask what is true, loving, and faithful.", "Walking by the Spirit is a daily reorientation. We notice the old pattern, bring it into the light, and choose the way of Christ. The change is not instant perfection; it is a real new direction supported by God’s grace."] },
      { heading: "How the Spirit’s life becomes visible", paragraphs: ["The presence of the Spirit becomes visible over time in the fruit of a person’s life: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. These qualities are not a mask or a spiritual performance. They are the character of Christ taking root.", "A Spirit-shaped life is also discerning. It tests voices, motives, and desires against the truth of Jesus and the witness of Scripture. It becomes less controlled by fear, pride, impulse, and approval, and more available for love and service."] },
    ],
    scripture: ["John 3:1–8", "Romans 8:5–14", "Galatians 5:16–25", "Titus 3:4–7", "John 15:1–8"],
    prayer: "Holy Spirit, renew my heart, expose what needs to change, and form the character of Jesus in me.",
  },
  kingdom: {
    label: "Kingdom Living",
    kicker: "Chapter three · A lasting perspective",
    title: "Living for what does not pass away",
    introduction: "Following Jesus changes what we value. Scripture does not call us to despise people, ordinary work, or God’s creation; it calls us to stop allowing temporary things to become our master and identity.",
    sections: [
      { heading: "The world and its passing desires", paragraphs: ["Power, wealth, status, pleasure, and public approval can become quiet rulers of the heart. They promise security, but they cannot carry the weight of our identity. Scripture reminds us that the world’s desires pass away, while the person who does God’s will has a lasting hope.", "This teaching is not an escape from responsibility. It is freedom from being possessed by temporary things. We can work, create, enjoy, and serve without asking those things to save us or tell us who we are."] },
      { heading: "A different way to live", paragraphs: ["Jesus teaches His people to seek first the Kingdom of God. That means truth matters more than image, faithfulness more than applause, generosity more than accumulation, and love of neighbour more than winning every argument.", "The Spirit helps us recognise where the culture around us is shaping our imagination. Instead of being formed by every pressure, we learn to renew our minds through Scripture and practise the way of Jesus in ordinary decisions."] },
      { heading: "Hope, witness, and new creation", paragraphs: ["The Christian hope is not that the present world will simply continue unchanged. God promises renewal and the restoration of all things. Because the future belongs to Him, the faithful work of love, justice, mercy, creativity, and witness is never wasted.", "Kingdom messengers carry this hope with humility. We speak about Jesus, but we also embody His welcome, honesty, courage, and compassion. Our lives become an invitation for others to see that the Good News is real and good."] },
    ],
    scripture: ["Matthew 6:19–21", "Romans 12:1–2", "1 John 2:15–17", "2 Corinthians 4:16–18", "Revelation 21:1–5"],
    prayer: "Father, free me from what is temporary and teach me to seek Your Kingdom with a steady and hopeful heart.",
  },
};

export function defaultLearnLessons(): LearnLessonContent[] {
  return (Object.keys(chapters) as ChapterId[]).map((slug, index) => ({
    slug,
    sortOrder: (index + 1) * 10,
    ...chapters[slug],
  }));
}
