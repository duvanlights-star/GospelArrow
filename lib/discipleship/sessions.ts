import type { GuideLanguage } from "@/lib/gospel/languages";

export const sessionIds = ["follow", "pray", "serve", "witness"] as const;
export type SessionId = (typeof sessionIds)[number];

export type Study = {
  title: string;
  reference: string;
  summary: string;
  question: string;
  practice: string;
  prayer: string;
};

// Exact keys for the local World English Bible. Each study has its own
// localised reference and retells the passage in the guide's own words.
export const passages: Record<SessionId, string> = {
  follow: "John 1:35–42",
  pray: "Luke 11:1–4",
  serve: "Luke 10:25–37",
  witness: "1 Peter 3:15–16",
};

export const sessions: Record<GuideLanguage, Record<SessionId, Study>> = {
  en: {
    follow: {
      title: "A question and an invitation",
      reference: "John 1:35–42",
      summary: "John points out Jesus to two of his disciples, and they follow Him. Jesus turns and asks what they are looking for. They want to know where He is staying, so He invites them along and they spend the day with Him. One of them, Andrew, tells his brother Simon that they have found the Messiah and brings him to Jesus.",
      question: "What does Jesus’ invitation tell us about bringing our questions to Him?",
      practice: "If you have a few quiet minutes, read the scene again. Pause when Jesus turns around. Consider how you might answer His question today. You can keep your answer to yourself.",
      prayer: "Jesus, I want to know You better. Help me make time for You and bring You my questions. Amen.",
    },
    pray: {
      title: "Bread for all of us",
      reference: "Luke 11:1–4",
      summary: "When Jesus finishes praying, one of His disciples asks Him to teach them to pray. Jesus shows them how to speak to God as their Father, honour His name and ask for His kingdom to come. He teaches them to ask for bread each day, for forgiveness as they forgive others and for protection from evil.",
      question: "How might asking for bread for all of us change the way a person prays alone?",
      practice: "At a meal, you might pause to ask God for one thing you need today. Think of someone else who might need it too. You can include them in a silent prayer.",
      prayer: "Father, may my choices honour You. Give us what we need today and help me notice what I can share. Amen.",
    },
    serve: {
      title: "Who became a neighbour?",
      reference: "Luke 10:25–37",
      summary: "An expert in God’s law asks Jesus who his neighbour is. Jesus tells a story about a man robbed and left badly hurt. Two people pass by, but a Samaritan stops, tends the man’s wounds and pays for his care at an inn. Jesus asks which traveller acted as a neighbour and invites the expert to show the same mercy.",
      question: "How does the Samaritan care for the injured man even after he has to leave?",
      practice: "Think of a small task you could offer to do for someone you know, such as washing up. Ask if it would help and respect their answer. If they say yes, agree on a time you can manage.",
      prayer: "Jesus, help me notice when someone needs care. Teach me to listen and to do what I promise. Amen.",
    },
    witness: {
      title: "When someone asks about hope",
      reference: "1 Peter 3:15–16",
      summary: "This letter speaks to followers of Christ who face unfair accusations. It calls them to honour God in their hearts. When someone asks what gives them hope, they can be ready to answer with humility and reverence. The way they live matters too, so the letter urges them to keep a clear conscience.",
      question: "How could someone show humility when explaining their hope in Christ?",
      practice: "In private, try saying in one sentence what gives you hope in Jesus or what you still wonder about. If someone asks about your faith, listen first. Let them decide whether they want to hear more.",
      prayer: "Lord Jesus, help me listen well and speak honestly. May the way I treat people show the hope I find in You. Amen.",
    },
  },
  es: {
    follow: {
      title: "Una pregunta y una invitación",
      reference: "Juan 1:35–42",
      summary: "Juan señala a Jesús a dos de sus discípulos y ellos lo siguen. Jesús se vuelve y les pregunta qué buscan. Quieren saber dónde se hospeda, así que los invita a acompañarlo y pasan el día con él. Uno de ellos, Andrés, le cuenta a su hermano Simón que han encontrado al Mesías y lo lleva a conocer a Jesús.",
      question: "¿Qué nos enseña la invitación de Jesús sobre acercarnos a él con nuestras preguntas?",
      practice: "Si tienes unos minutos de calma, vuelve a leer la escena. Haz una pausa cuando Jesús se vuelve hacia ellos. Piensa qué le responderías hoy. Puedes guardar tu respuesta para ti.",
      prayer: "Jesús, quiero conocerte mejor. Ayúdame a dedicarte tiempo y a hablar contigo de mis preguntas. Amén.",
    },
    pray: {
      title: "Pan para todos",
      reference: "Lucas 11:1–4",
      summary: "Cuando Jesús termina de orar, uno de sus discípulos le pide que les enseñe a orar. Jesús les muestra cómo dirigirse a Dios como Padre, honrar su nombre y pedir que venga su reino. Les enseña a pedir pan para cada día, perdón al tiempo que perdonan a los demás y protección contra el mal.",
      question: "¿Qué cambia cuando una persona que ora a solas pide pan para todos?",
      practice: "A la hora de comer, puedes hacer una pausa para pedirle a Dios algo que necesites hoy. Piensa en alguien que también pueda necesitarlo. Puedes orar en silencio por esa persona.",
      prayer: "Padre, que mis decisiones te honren. Danos hoy lo que necesitamos y ayúdame a descubrir qué puedo compartir. Amén.",
    },
    serve: {
      title: "¿Quién se hizo prójimo del herido?",
      reference: "Lucas 10:25–37",
      summary: "Un experto en la ley de Dios pregunta a Jesús quién es su prójimo. Jesús le cuenta la historia de un hombre al que unos ladrones dejan malherido. Dos personas pasan de largo, pero un samaritano se detiene, le cura las heridas y paga para que lo cuiden en una posada. Jesús pregunta cuál de los viajeros actuó como prójimo e invita al experto a mostrar la misma compasión.",
      question: "¿Cómo se asegura el samaritano de que el herido siga recibiendo cuidados cuando él tenga que irse?",
      practice: "Piensa en una tarea sencilla que podrías hacer por alguien que conoces, como lavar los platos. Pregúntale si le sería útil y respeta su respuesta. Si acepta, acuerden un momento que les venga bien.",
      prayer: "Jesús, ayúdame a ver cuándo alguien necesita ayuda. Enséñame a escuchar y a cumplir lo que prometo. Amén.",
    },
    witness: {
      title: "Cuando alguien pregunta por la esperanza",
      reference: "1 Pedro 3:15–16",
      summary: "Esta carta se dirige a personas que siguen a Cristo y reciben acusaciones injustas. Las anima a honrar a Dios en su corazón. Si alguien les pregunta de dónde viene su esperanza, pueden prepararse para responder con humildad y respeto. Su forma de vivir también importa, por eso la carta las anima a mantener la conciencia limpia.",
      question: "¿Cómo puede alguien mostrar humildad al explicar por qué tiene esperanza en Cristo?",
      practice: "A solas, intenta expresar en una frase algo que te da esperanza en Jesús o una pregunta que aún tienes. Si alguien te pregunta por tu fe, escucha primero. Deja que la otra persona decida si quiere saber más.",
      prayer: "Señor Jesús, ayúdame a escuchar con atención y a hablar con sinceridad. Que mi trato con los demás refleje la esperanza que encuentro en ti. Amén.",
    },
  },
  pt: {
    follow: {
      title: "Uma pergunta e um convite",
      reference: "João 1:35–42",
      summary: "João mostra Jesus a dois de seus discípulos, e eles começam a segui-lo. Jesus se vira e pergunta o que estão procurando. Eles querem saber onde Jesus está hospedado, e ele os convida a ir com ele. Os dois passam o dia com Jesus. Um deles, André, conta ao irmão Simão que encontraram o Messias e o leva para conhecer Jesus.",
      question: "O que o convite de Jesus nos ensina sobre levar nossas perguntas a ele?",
      practice: "Se tiver alguns minutos de sossego, leia a cena de novo. Faça uma pausa quando Jesus se vira. Pense em como você responderia à pergunta dele hoje. Pode guardar a resposta para você.",
      prayer: "Jesus, quero te conhecer melhor. Ajuda-me a reservar um tempo para estar contigo e a falar das minhas dúvidas. Amém.",
    },
    pray: {
      title: "Pão para todos nós",
      reference: "Lucas 11:1–4",
      summary: "Quando Jesus termina de orar, um dos discípulos pede que ele os ensine a orar. Jesus ensina a falar com Deus como Pai, a honrar seu nome e a pedir que venha o seu Reino. Também ensina a pedir o pão de cada dia, o perdão de Deus enquanto perdoam os outros e proteção contra o mal.",
      question: "O que muda quando alguém que está orando a sós pede pão para todos nós?",
      practice: "Na hora de uma refeição, você pode fazer uma pausa e pedir a Deus algo de que precisa hoje. Pense em alguém que também possa precisar disso. Se quiser, ore em silêncio por essa pessoa.",
      prayer: "Pai, que as minhas escolhas te honrem. Dá-nos hoje o que precisamos e ajuda-me a perceber o que posso compartilhar. Amém.",
    },
    serve: {
      title: "Quem foi o próximo do homem ferido?",
      reference: "Lucas 10:25–37",
      summary: "Um especialista na lei de Deus pergunta a Jesus quem é o seu próximo. Jesus conta a história de um homem que foi assaltado e ficou gravemente ferido. Duas pessoas passam por ele sem parar, mas um samaritano para, cuida das feridas e paga para que cuidem dele numa hospedaria. Jesus pergunta qual dos viajantes agiu como próximo e convida o especialista a ter a mesma compaixão.",
      question: "Como o samaritano cuida do homem ferido mesmo depois de seguir viagem?",
      practice: "Pense numa tarefa simples que poderia fazer por alguém que você conhece, como lavar a louça. Pergunte se isso ajudaria e respeite a resposta. Se a pessoa aceitar, combinem um horário que funcione para os dois.",
      prayer: "Jesus, ajuda-me a perceber quando alguém precisa de cuidado. Ensina-me a ouvir e a cumprir o que prometo. Amém.",
    },
    witness: {
      title: "Quando alguém pergunta sobre a esperança",
      reference: "1 Pedro 3:15–16",
      summary: "Esta carta se dirige a pessoas que seguem a Cristo e enfrentam acusações injustas. Elas são chamadas a honrar a Deus no coração. Quando alguém pergunta de onde vem a esperança que elas têm, podem se preparar para responder com humildade e reverência. A maneira de viver também importa, e a carta as incentiva a manter a consciência limpa.",
      question: "Como alguém pode demonstrar humildade ao explicar por que tem esperança em Cristo?",
      practice: "A sós, tente dizer em uma frase o que dá a você esperança em Jesus ou que dúvida ainda tem. Se alguém perguntar sobre a sua fé, ouça primeiro. Deixe a pessoa decidir se quer saber mais.",
      prayer: "Senhor Jesus, ajuda-me a ouvir com atenção e a falar com sinceridade. Que a maneira como trato as pessoas revele a esperança que encontro em ti. Amém.",
    },
  },
  fr: {
    follow: {
      title: "Une question et une invitation",
      reference: "Jean 1, 35–42",
      summary: "Jean montre Jésus à deux de ses disciples qui se mettent à le suivre. Jésus se retourne et leur demande ce qu’ils cherchent. Ils aimeraient savoir où il loge, alors il les invite à venir avec lui. Ils passent la journée ensemble. André, l’un des deux, annonce à son frère Simon qu’ils ont trouvé le Messie et le conduit auprès de Jésus.",
      question: "Que nous apprend l’invitation de Jésus sur la place qu’il fait à nos questions ?",
      practice: "Si vous avez quelques minutes de calme, relisez la scène. Arrêtez-vous au moment où Jésus se retourne. Que lui répondriez-vous aujourd’hui ? Vous pouvez garder la réponse pour vous.",
      prayer: "Jésus, j’aimerais mieux te connaître. Aide-moi à prendre du temps avec toi et à te poser mes questions. Amen.",
    },
    pray: {
      title: "Du pain pour nous tous",
      reference: "Luc 11, 1–4",
      summary: "Jésus vient de finir de prier quand l’un de ses disciples lui demande de leur apprendre à prier. Il leur montre comment s’adresser à Dieu comme à leur Père, honorer son nom et demander que son règne vienne. Il leur apprend aussi à demander du pain chaque jour, à demander pardon tout en pardonnant aux autres et à chercher auprès de Dieu une protection contre le mal.",
      question: "Qu’est-ce que cela change de demander du pain pour nous tous, même quand on prie seul ?",
      practice: "Au moment d’un repas, vous pouvez prendre un instant pour demander à Dieu une chose dont vous avez besoin aujourd’hui. Pensez à une autre personne qui pourrait en avoir besoin aussi. Vous pouvez prier pour elle en silence.",
      prayer: "Père, que mes choix t’honorent. Donne-nous ce dont nous avons besoin aujourd’hui et aide-moi à voir ce que je peux partager. Amen.",
    },
    serve: {
      title: "Qui s’est fait le prochain du blessé ?",
      reference: "Luc 10, 25–37",
      summary: "Un spécialiste de la loi de Dieu demande à Jésus qui est son prochain. Jésus lui raconte l’histoire d’un homme que des brigands ont laissé grièvement blessé. Deux personnes passent leur chemin, mais un Samaritain s’arrête, soigne ses blessures et paie pour qu’on s’occupe de lui dans une auberge. Jésus demande lequel des voyageurs s’est fait le prochain du blessé et invite son interlocuteur à faire preuve de la même compassion.",
      question: "Comment le Samaritain veille-t-il à ce que le blessé reçoive des soins même après son départ ?",
      practice: "Pensez à un petit service que vous pourriez rendre à une personne de votre entourage, comme faire la vaisselle. Demandez-lui si cela l’aiderait et respectez sa réponse. Si elle accepte, choisissez ensemble un moment qui vous convient.",
      prayer: "Jésus, aide-moi à voir quand quelqu’un a besoin d’aide. Apprends-moi à écouter et à tenir mes promesses. Amen.",
    },
    witness: {
      title: "Quand on nous interroge sur notre espérance",
      reference: "1 Pierre 3, 15–16",
      summary: "Cette lettre s’adresse à des personnes qui suivent le Christ et subissent des accusations injustes. Elle les invite à honorer Dieu dans leur cœur. Elles peuvent se préparer à répondre avec humilité et respect si on leur demande d’où vient leur espérance. Leur manière de vivre compte aussi, et la lettre les encourage à garder une bonne conscience.",
      question: "Comment faire preuve d’humilité en expliquant pourquoi on espère en Jésus-Christ ?",
      practice: "En privé, essayez de dire en une phrase ce qui vous donne de l’espoir en Jésus ou ce que vous vous demandez encore. Si quelqu’un vous interroge sur votre foi, prenez le temps de l’écouter. Laissez cette personne décider si elle souhaite en savoir plus.",
      prayer: "Seigneur Jésus, aide-moi à écouter avec attention et à parler avec sincérité. Que ma façon de traiter les autres reflète l’espérance que je trouve en toi. Amen.",
    },
  },
  sw: {
    follow: {
      title: "Swali na mwaliko",
      reference: "Yohana 1:35–42",
      summary: "Yohana anawaonyesha wanafunzi wake wawili Yesu, nao wanaanza kumfuata. Yesu anageuka na kuwauliza wanatafuta nini. Wanataka kujua anapokaa, naye anawaalika waende pamoja naye. Wanakaa naye siku hiyo. Mmoja wao, Andrea, anamwambia ndugu yake Simoni kwamba wamempata Masihi, kisha anampeleka kwa Yesu.",
      question: "Mwaliko wa Yesu unatufundisha nini kuhusu kwenda kwake tukiwa na maswali?",
      practice: "Ukipata dakika chache za utulivu, soma tena habari hii. Tua kidogo Yesu anapogeuka. Fikiria jinsi ambavyo ungejibu swali lake leo. Unaweza kuweka jibu lako moyoni.",
      prayer: "Yesu, ninatamani kukujua zaidi. Nisaidie kutenga muda wa kuwa nawe na kukuuliza maswali yangu. Amina.",
    },
    pray: {
      title: "Mkate kwa ajili yetu sote",
      reference: "Luka 11:1–4",
      summary: "Yesu anapomaliza kusali, mmoja wa wanafunzi wake anamwomba awafundishe kusali. Yesu anawafundisha kuzungumza na Mungu kama Baba yao, kuliheshimu jina lake na kuomba ufalme wake uje. Pia anawafundisha kuomba mkate kila siku, kuomba msamaha huku wakiwasamehe wengine na kuomba ulinzi dhidi ya uovu.",
      question: "Mtu anaposali akiwa peke yake, kuna tofauti gani akiomba mkate kwa ajili yetu sote?",
      practice: "Wakati wa kula, unaweza kutua kidogo na kumwomba Mungu jambo moja unalohitaji leo. Mfikirie mtu mwingine ambaye huenda anahitaji jambo hilo pia. Ukipenda, mwombee kimoyomoyo.",
      prayer: "Baba, maamuzi yangu yakuletee heshima. Tupe tunayohitaji leo na unisaidie kuona ninachoweza kuwagawia wengine. Amina.",
    },
    serve: {
      title: "Nani alikuwa jirani wa mtu aliyejeruhiwa?",
      reference: "Luka 10:25–37",
      summary: "Mtaalamu wa sheria ya Mungu anamwuliza Yesu jirani yake ni nani. Yesu anasimulia habari za mtu ambaye wanyang’anyi walimwibia na kumjeruhi vibaya. Watu wawili wanapita bila kusimama, lakini Msamaria mmoja anasimama, anafunga majeraha yake na kulipia huduma yake katika nyumba ya wageni. Yesu anauliza ni msafiri gani aliyekuwa jirani wa majeruhi huyo na kumhimiza yule mtaalamu aonyeshe huruma kama hiyo.",
      question: "Msamaria anahakikishaje kwamba majeruhi ataendelea kutunzwa hata baada ya yeye kuondoka?",
      practice: "Fikiria kazi ndogo unayoweza kumfanyia mtu unayemjua, kama vile kuosha vyombo. Muulize kama hilo litamsaidia na uheshimu jibu lake. Akikubali, chagueni wakati unaowafaa nyote wawili.",
      prayer: "Yesu, nisaidie kutambua mtu anapohitaji msaada. Nifundishe kusikiliza na kutimiza ahadi zangu. Amina.",
    },
    witness: {
      title: "Mtu anapouliza kuhusu tumaini",
      reference: "1 Petro 3:15–16",
      summary: "Barua hii iliandikiwa wafuasi wa Kristo waliokuwa wakisingiziwa kutenda mabaya. Inawahimiza wamheshimu Mungu mioyoni mwao. Mtu akiwauliza sababu ya tumaini lao, wanaweza kujiandaa kujibu kwa unyenyekevu na heshima. Jinsi wanavyoishi ni muhimu pia, kwa hiyo barua inawahimiza wawe na dhamiri safi.",
      question: "Mtu anawezaje kuonyesha unyenyekevu anapoeleza sababu ya tumaini lake katika Kristo?",
      practice: "Ukiwa peke yako, jaribu kueleza kwa sentensi moja jambo linalokupa tumaini katika Yesu au swali ambalo bado unalo. Mtu akikuuliza kuhusu imani yako, msikilize kwanza. Mwachie nafasi aamue kama angependa kusikia zaidi.",
      prayer: "Bwana Yesu, nisaidie kusikiliza kwa makini na kusema kwa unyoofu. Jinsi ninavyowatendea wengine ionyeshe tumaini nililo nalo kwako. Amina.",
    },
  },
  ar: {
    follow: {
      title: "سؤال ودعوة",
      reference: "يوحنا ١، الآيات ٣٥ إلى ٤٢",
      summary: "أشار يوحنا إلى يسوع أمام اثنين من تلاميذه، فتبعا يسوع. التفت إليهما وسألهما عمّا يبحثان عنه. أرادا أن يعرفا أين يقيم، فدعاهما إلى مرافقته وقضيا معه ذلك اليوم. وأخبر أحدهما، أندراوس، أخاه سمعان بأنهما وجدا المسيح، ثم أخذه إلى يسوع.",
      question: "ماذا نتعلّم من دعوة يسوع للتلميذين عن إمكان أن نأتي إليه بأسئلتنا؟",
      practice: "إذا وجدت بضع دقائق من الهدوء، يمكنك قراءة القصة من جديد. توقّف لحظة عندما يلتفت يسوع إلى التلميذين وفكّر كيف تجيب عن سؤاله اليوم. يمكنك الاحتفاظ بالإجابة لنفسك.",
      prayer: "يا يسوع، أريد أن أعرفك أكثر. ساعدني على تخصيص وقت لأكون معك وأطرح عليك أسئلتي. آمين.",
    },
    pray: {
      title: "خبز لنا جميعًا",
      reference: "لوقا ١١، الآيات ١ إلى ٤",
      summary: "عندما انتهى يسوع من الصلاة، طلب منه أحد تلاميذه أن يعلّمهم كيف يصلّون. فعلّمهم أن يخاطبوا الله بوصفه أباهم وأن يكرموا اسمه ويطلبوا مجيء ملكوته. وعلّمهم أن يطلبوا منه خبزهم كل يوم، وأن يسألوه الغفران وهم يغفرون للآخرين، وأن يطلبوا حمايته من الشرّ.",
      question: "ما الذي يتغيّر في صلاتنا حين نطلب الخبز لنا جميعًا حتى ونحن نصلّي على انفراد؟",
      practice: "وقت الطعام، يمكنك التوقّف لحظة لتطلب من الله شيئًا تحتاج إليه اليوم. فكّر في شخص آخر قد يحتاج إلى الشيء نفسه. إن شئت، صلِّ من أجله في صمت.",
      prayer: "يا أبانا، لتكن اختياراتي إكرامًا لك. أعطنا ما نحتاج إليه اليوم وساعدني على أن أرى ما يمكنني أن أشاركه مع غيري. آمين.",
    },
    serve: {
      title: "من صار قريبًا للرجل الجريح؟",
      reference: "لوقا ١٠، الآيات ٢٥ إلى ٣٧",
      summary: "سأل أحد علماء الشريعة يسوع عمّن يُعدّ قريبًا له. فروى له يسوع قصة رجل سلبه اللصوص وتركوه مصابًا بجروح خطيرة. مرّ شخصان من دون أن يتوقّفا، أمّا رجل سامري فتوقّف وضمّد جراحه ودفع تكاليف رعايته في نُزُل. وسأل يسوع أيّ المسافرين صار قريبًا للجريح، ودعا عالم الشريعة إلى أن يرحم الآخرين مثله.",
      question: "كيف حرص السامري على استمرار العناية بالجريح حتى بعد رحيله؟",
      practice: "فكّر في عمل بسيط يمكنك أن تقوم به من أجل شخص تعرفه، مثل غسل الأطباق. اسأله إن كان ذلك سيساعده واحترم إجابته. إذا وافق، اختارا معًا وقتًا يناسبكما.",
      prayer: "يا يسوع، ساعدني على ملاحظة من يحتاج إلى العون. علّمني أن أصغي وأن أفي بوعودي. آمين.",
    },
    witness: {
      title: "حين يسأل أحدهم عن الرجاء",
      reference: "بطرس الأولى ٣، الآيتان ١٥ و١٦",
      summary: "تخاطب هذه الرسالة أتباع المسيح الذين يواجهون اتّهامات ظالمة. وتدعوهم إلى إكرام الله في قلوبهم. ويمكنهم أن يستعدّوا للإجابة بتواضع ووقار حين يسألهم أحد عن سبب رجائهم. ولأنّ طريقة عيشهم مهمّة أيضًا، تحثّهم الرسالة على أن يحافظوا على ضمير نقيّ.",
      question: "كيف يمكن أن نُظهر التواضع حين نشرح سبب رجائنا في المسيح؟",
      practice: "على انفراد، حاول أن تعبّر بجملة واحدة عمّا يمنحك الرجاء في يسوع أو عن سؤال لا يزال يشغلك. إذا سألك أحد عن إيمانك، أصغِ إليه أولًا. ودَع له حرية أن يقرّر إن كان يريد سماع المزيد.",
      prayer: "يا ربّي يسوع، ساعدني على الإصغاء جيّدًا والكلام بصدق. لتُظهر معاملتي للناس الرجاء الذي أجده فيك. آمين.",
    },
  },
};
