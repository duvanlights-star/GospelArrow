export type GospelGuide = {
  title: string;
  intro: string;
  sections: { title: string; body: string; passage: string; reference: string }[];
  prayerTitle: string;
  prayer: string;
  nextTitle: string;
  next: string;
};

// Keep the keys for the local World English Bible separate from the labels readers see.
const readings = {
  son: "John 3:1–17",
  compassion: "Matthew 9:35–38",
  grace: "Ephesians 2:4–10",
  resurrection: "1 Corinthians 15:3–8",
  response: "Matthew 28:16–20",
};

export const guides: Record<"en" | "es" | "pt" | "fr" | "sw" | "ar", GospelGuide> = {
  en: {
    title: "The good news of Jesus Christ",
    intro: "What do Christians mean by the Gospel? The word means good news. Here we tell the story in our own words. Each part points to a Bible passage you can explore for yourself.",
    sections: [
      {
        title: "Who is Jesus?",
        body: "One night a teacher named Nicodemus came to Jesus. Even this teacher had questions. Jesus spoke to him about a new beginning through God’s Spirit. John tells us why Jesus came. God loves the world so much that He gave His Son, Jesus, so that everyone who trusts Him can have eternal life.",
        passage: readings.son,
        reference: "John 3:1–17",
      },
      {
        title: "What did Jesus see in the crowd?",
        body: "As Jesus travelled from town to town, He taught people about God’s kingdom and healed the sick. When He looked at the crowds, He saw people worn down and lost, like sheep with no shepherd. Their need moved Him. He asked His disciples to pray for more people to help.",
        passage: readings.compassion,
        reference: "Matthew 9:35–38",
      },
      {
        title: "Why do we need grace?",
        body: "We all turn away from God. Sometimes we hurt someone and then lie to cover it up. The Bible calls this sin. Even then, God loves us and offers us new life with Christ. This is grace, a gift we could never earn. We receive it by faith. The good we do grows out of that gift.",
        passage: readings.grace,
        reference: "Ephesians 2:4–10",
      },
      {
        title: "What happened to Jesus?",
        body: "Paul passes on the news he received. Jesus died on the cross for our sins and was buried. On the third day God raised Him to life. Jesus appeared to many people, including Paul himself. Christians look to the living Jesus for forgiveness and hope beyond death.",
        passage: readings.resurrection,
        reference: "1 Corinthians 15:3–8",
      },
      {
        title: "How can I respond?",
        body: "When the risen Jesus met His disciples on a mountain, some still doubted. He sent them to baptise people of every nation and teach them to follow Him. He promised to stay with them. You can take time with your questions. Jesus invites you to turn from sin, trust Him and learn His way of love.",
        passage: readings.response,
        reference: "Matthew 28:16–20",
      },
    ],
    prayerTitle: "A prayer you can use if you wish",
    prayer: "Jesus, I want to know You. Thank You for loving me. Please forgive my sins and help me turn away from them. Teach me to trust You and to show Your love to the next person I meet. Amen.",
    nextTitle: "Where could I begin?",
    next: "Try reading the conversation with Nicodemus in the language you know best. What surprises you about Jesus? If you like, bring a question to a Christian you trust or ask a local church what baptism means.",
  },
  es: {
    title: "La buena noticia de Jesucristo",
    intro: "¿A qué se refieren los cristianos cuando hablan del evangelio? La palabra significa buena noticia. Aquí te contamos la historia con nuestras propias palabras. En cada parte encontrarás un pasaje de la Biblia para leer por tu cuenta.",
    sections: [
      {
        title: "¿Quién es Jesús?",
        body: "Una noche, un maestro llamado Nicodemo fue a ver a Jesús. Hasta este maestro tenía preguntas. Jesús le habló de empezar una vida nueva gracias al Espíritu de Dios. Juan nos cuenta por qué vino Jesús. Dios ama tanto al mundo que entregó a su Hijo, Jesús, para que quienes confíen en él tengan vida eterna.",
        passage: readings.son,
        reference: "Juan 3:1–17",
      },
      {
        title: "¿Qué vio Jesús en la multitud?",
        body: "Jesús recorría pueblos y ciudades, enseñaba sobre el reino de Dios y sanaba a los enfermos. Al mirar a la multitud, vio a personas cansadas y desorientadas, como ovejas sin pastor. Sintió compasión por ellas y pidió a sus discípulos que oraran para que hubiera más personas dispuestas a ayudar.",
        passage: readings.compassion,
        reference: "Mateo 9:35–38",
      },
      {
        title: "¿Por qué necesitamos la gracia de Dios?",
        body: "Todos nos apartamos de Dios. A veces hacemos daño a alguien y luego mentimos para ocultarlo. La Biblia llama pecado a esto. Aun así, Dios nos ama y nos ofrece una vida nueva con Cristo. Eso es la gracia, un regalo que nunca podríamos ganarnos. Lo recibimos por la fe. De ese regalo nacen nuestras buenas obras.",
        passage: readings.grace,
        reference: "Efesios 2:4–10",
      },
      {
        title: "¿Qué le pasó a Jesús?",
        body: "Pablo nos transmite la noticia que él mismo recibió. Jesús murió en la cruz por nuestros pecados y fue sepultado. Al tercer día, Dios lo resucitó. Jesús se apareció a muchas personas, entre ellas al propio Pablo. En Jesús, que está vivo, los cristianos encuentran perdón y esperanza más allá de la muerte.",
        passage: readings.resurrection,
        reference: "1 Corintios 15:3–8",
      },
      {
        title: "¿Cómo puedo responder?",
        body: "Cuando Jesús resucitado se reunió con sus discípulos en un monte, algunos todavía dudaban. Los envió a bautizar a personas de todas las naciones y a enseñarles a seguirlo. Les prometió acompañarlos siempre. Puedes tomarte tiempo para pensar en tus preguntas. Jesús te invita a dejar atrás el pecado, confiar en él y aprender a amar como él.",
        passage: readings.response,
        reference: "Mateo 28:16–20",
      },
    ],
    prayerTitle: "Si quieres, puedes orar así",
    prayer: "Jesús, quiero conocerte. Gracias por amarme. Perdona mis pecados y ayúdame a apartarme de ellos. Enséñame a confiar en ti y a mostrar tu amor a la próxima persona que encuentre. Amén.",
    nextTitle: "¿Por dónde puedo empezar?",
    next: "Prueba a leer la conversación con Nicodemo en el idioma que mejor entiendas. ¿Qué te sorprende de Jesús? Si quieres, comparte una pregunta con alguien de confianza que siga a Jesús o pregunta en una iglesia de tu zona qué significa el bautismo.",
  },
  pt: {
    title: "A boa notícia de Jesus Cristo",
    intro: "O que os cristãos querem dizer quando falam do evangelho? A palavra significa boa notícia. Aqui contamos essa história com nossas próprias palavras. Cada parte traz uma passagem da Bíblia para você ler no seu ritmo.",
    sections: [
      {
        title: "Quem é Jesus?",
        body: "Certa noite, um mestre chamado Nicodemos foi conversar com Jesus. Até esse mestre tinha perguntas. Jesus falou sobre começar uma vida nova pelo Espírito de Deus. João nos conta por que Jesus veio. Deus ama tanto o mundo que deu seu Filho, Jesus, para que todo aquele que confia nele tenha a vida eterna.",
        passage: readings.son,
        reference: "João 3:1–17",
      },
      {
        title: "O que Jesus viu na multidão?",
        body: "Jesus percorria cidades e povoados, ensinava sobre o Reino de Deus e curava os doentes. Ao olhar para a multidão, viu pessoas cansadas e sem rumo, como ovelhas sem pastor. Sentiu compaixão por elas e pediu aos discípulos que orassem para que mais pessoas viessem ajudar.",
        passage: readings.compassion,
        reference: "Mateus 9:35–38",
      },
      {
        title: "Por que precisamos da graça de Deus?",
        body: "Todos nós nos afastamos de Deus. Às vezes magoamos alguém e depois mentimos para esconder o que fizemos. A Bíblia chama isso de pecado. Mesmo assim, Deus nos ama e nos oferece uma vida nova com Cristo. Isso é graça, um presente que jamais poderíamos conquistar por mérito próprio. Nós o recebemos pela fé. Desse presente nascem as boas obras.",
        passage: readings.grace,
        reference: "Efésios 2:4–10",
      },
      {
        title: "O que aconteceu com Jesus?",
        body: "Paulo nos conta a notícia que ele mesmo recebeu. Jesus morreu na cruz pelos nossos pecados e foi sepultado. No terceiro dia, Deus o ressuscitou. Jesus apareceu a muitas pessoas, inclusive ao próprio Paulo. Em Jesus, que está vivo, os cristãos encontram perdão e esperança para além da morte.",
        passage: readings.resurrection,
        reference: "1 Coríntios 15:3–8",
      },
      {
        title: "Como posso responder?",
        body: "Quando Jesus ressuscitado se encontrou com os discípulos num monte, alguns ainda tinham dúvidas. Ele os enviou para batizar pessoas de todas as nações e ensiná-las a segui-lo. Prometeu estar sempre com eles. Você pode refletir sobre suas dúvidas com calma. Jesus convida você a deixar o pecado, confiar nele e aprender a amar como ele ama.",
        passage: readings.response,
        reference: "Mateus 28:16–20",
      },
    ],
    prayerTitle: "Se quiser, você pode orar assim",
    prayer: "Jesus, quero te conhecer. Agradeço pelo teu amor por mim. Perdoa os meus pecados e me ajuda a deixá-los para trás. Ensina-me a confiar em ti e a mostrar o teu amor à próxima pessoa que eu encontrar. Amém.",
    nextTitle: "Por onde posso começar?",
    next: "Experimente ler a conversa com Nicodemos no idioma que você entende melhor. O que mais surpreende você em Jesus? Se quiser, converse sobre uma dúvida com alguém de confiança que siga Jesus ou pergunte numa igreja perto de você o que significa o batismo.",
  },
  fr: {
    title: "La bonne nouvelle de Jésus-Christ",
    intro: "Que veulent dire les chrétiens quand ils parlent de l’Évangile ? Ce mot signifie bonne nouvelle. Nous vous racontons cette histoire avec nos propres mots. Chaque partie vous invite à découvrir un passage de la Bible à votre rythme.",
    sections: [
      {
        title: "Qui est Jésus ?",
        body: "Une nuit, un homme nommé Nicodème vient voir Jésus. Lui qui enseigne aux autres se pose aussi des questions. Jésus lui parle d’une vie nouvelle qui vient de l’Esprit de Dieu. Jean nous explique pourquoi Jésus est venu. Dieu aime tellement le monde qu’il a donné son Fils, Jésus, pour que toute personne qui lui fait confiance ait la vie éternelle.",
        passage: readings.son,
        reference: "Jean 3, 1–17",
      },
      {
        title: "Que voit Jésus dans la foule ?",
        body: "Jésus parcourt les villes et les villages. Il parle du royaume de Dieu et guérit les malades. Dans la foule, il voit des gens épuisés et désorientés, comme des brebis sans berger. Touché par leur détresse, il demande à ses disciples de prier pour que d’autres viennent les aider.",
        passage: readings.compassion,
        reference: "Matthieu 9, 35–38",
      },
      {
        title: "Pourquoi avons-nous besoin de la grâce de Dieu ?",
        body: "Il nous arrive à tous de nous détourner de Dieu. Parfois nous blessons quelqu’un et nous mentons pour le cacher. La Bible appelle cela le péché. Dieu nous aime malgré tout et nous offre une vie nouvelle avec le Christ. C’est la grâce, un cadeau que nous n’avons pas à mériter. Nous le recevons par la foi. Le bien que nous faisons en est le fruit.",
        passage: readings.grace,
        reference: "Éphésiens 2, 4–10",
      },
      {
        title: "Qu’est-il arrivé à Jésus ?",
        body: "Paul nous transmet la nouvelle qu’il a lui-même reçue. Jésus est mort sur la croix pour nos péchés et a été mis au tombeau. Le troisième jour, Dieu l’a ressuscité. Jésus est apparu à beaucoup de personnes, dont Paul. En Jésus vivant, les chrétiens trouvent le pardon et une espérance qui va au-delà de la mort.",
        passage: readings.resurrection,
        reference: "1 Corinthiens 15, 3–8",
      },
      {
        title: "Comment puis-je répondre ?",
        body: "Lorsque Jésus ressuscité retrouve ses disciples sur une montagne, certains doutent encore. Il les envoie baptiser des personnes de toutes les nations et leur apprendre à le suivre. Il promet de rester avec eux. Vous pouvez prendre le temps de réfléchir à vos questions. Jésus vous invite à vous détourner du péché, à lui faire confiance et à apprendre à aimer comme lui.",
        passage: readings.response,
        reference: "Matthieu 28, 16–20",
      },
    ],
    prayerTitle: "Si vous le souhaitez, vous pouvez prier ainsi",
    prayer: "Jésus, j’aimerais te connaître. Merci de m’aimer. Pardonne mes péchés et aide-moi à m’en détourner. Apprends-moi à te faire confiance et à montrer ton amour à la prochaine personne que je rencontrerai. Amen.",
    nextTitle: "Par où commencer ?",
    next: "Essayez de lire le dialogue avec Nicodème dans la langue que vous comprenez le mieux. Qu’est-ce qui vous surprend chez Jésus ? Si vous le souhaitez, posez une question à une personne de confiance qui suit Jésus ou demandez à une Église près de chez vous ce que signifie le baptême.",
  },
  sw: {
    title: "Habari njema za Yesu Kristo",
    intro: "Wakristo wanamaanisha nini wanapozungumza kuhusu Injili? Neno hilo linamaanisha habari njema. Hapa tunasimulia habari hizi kwa maneno yetu wenyewe. Kila sehemu ina kifungu cha Biblia unachoweza kujisomea.",
    sections: [
      {
        title: "Yesu ni nani?",
        body: "Usiku mmoja, mwalimu aliyeitwa Nikodemo alikwenda kumwona Yesu. Hata mwalimu huyu alikuwa na maswali. Yesu alimweleza jinsi Roho wa Mungu anavyotupa maisha mapya. Yohana anatueleza kwa nini Yesu alikuja. Mungu aliupenda ulimwengu sana hata akamtoa Mwana wake, Yesu, ili kila anayemwamini apate uzima wa milele.",
        passage: readings.son,
        reference: "Yohana 3:1–17",
      },
      {
        title: "Yesu aliona nini alipoutazama umati?",
        body: "Yesu alizunguka mijini na vijijini, akiwafundisha watu kuhusu ufalme wa Mungu na kuwaponya wagonjwa. Alipoutazama umati, aliwaona watu waliochoka na kukosa mwelekeo, kama kondoo wasio na mchungaji. Aliwahurumia, akawaomba wanafunzi wake wasali ili Mungu atume watu zaidi kuwasaidia.",
        passage: readings.compassion,
        reference: "Mathayo 9:35–38",
      },
      {
        title: "Kwa nini tunahitaji neema ya Mungu?",
        body: "Sisi sote tunamwacha Mungu na kufuata njia zetu wenyewe. Nyakati nyingine tunamkosea mtu halafu tunasema uongo ili kuficha tulichofanya. Biblia inaita jambo hili dhambi. Hata hivyo, Mungu anatupenda na kutupa maisha mapya pamoja na Kristo. Hii ndiyo neema, zawadi ambayo hatuwezi kuipata kwa juhudi zetu wenyewe. Tunaipokea kwa imani. Matendo yetu mema ni matunda ya neema hiyo.",
        passage: readings.grace,
        reference: "Waefeso 2:4–10",
      },
      {
        title: "Ni nini kilichompata Yesu?",
        body: "Paulo anatusimulia habari alizopokea. Yesu alikufa msalabani kwa ajili ya dhambi zetu na akazikwa. Siku ya tatu Mungu alimfufua. Yesu aliwatokea watu wengi, akiwemo Paulo mwenyewe. Kwa kuwa Yesu yu hai, Wakristo wanamtegemea ili wapate msamaha na tumaini la uzima baada ya kifo.",
        passage: readings.resurrection,
        reference: "1 Wakorintho 15:3–8",
      },
      {
        title: "Ninawezaje kuitikia mwaliko wa Yesu?",
        body: "Baada ya kufufuka, Yesu alikutana na wanafunzi wake mlimani. Baadhi yao walikuwa bado na mashaka. Aliwatuma wawabatize watu wa mataifa yote na kuwafundisha kumfuata. Aliahidi kuwa pamoja nao daima. Unaweza kuchukua muda kutafakari maswali yako. Yesu anakualika uache dhambi, umwamini na ujifunze kupenda kama yeye.",
        passage: readings.response,
        reference: "Mathayo 28:16–20",
      },
    ],
    prayerTitle: "Ukipenda, unaweza kusali hivi",
    prayer: "Yesu, ninatamani kukujua. Asante kwa kunipenda. Nisamehe dhambi zangu na unisaidie kuziacha. Nifundishe kukuamini na kumwonyesha upendo wako mtu nitakayekutana naye baadaye. Amina.",
    nextTitle: "Ninaweza kuanzia wapi?",
    next: "Jaribu kusoma mazungumzo ya Yesu na Nikodemo kwa lugha unayoielewa vizuri zaidi. Ni jambo gani kuhusu Yesu linalokushangaza? Ukipenda, muulize Mkristo unayemwamini swali ulilo nalo au uulize katika kanisa lililo karibu nawe kuhusu maana ya ubatizo.",
  },
  ar: {
    title: "الخبر السار عن يسوع المسيح",
    intro: "ماذا يقصد المسيحيون حين يتحدثون عن الإنجيل؟ تعني كلمة إنجيل الخبر السار. هنا نروي القصة بأسلوبنا الخاص، وفي كل جزء نضع بين يديك مقطعًا من الكتاب المقدس لتقرأه بنفسك.",
    sections: [
      {
        title: "من هو يسوع؟",
        body: "ذات ليلة، جاء إلى يسوع معلّم اسمه نيقوديموس. حتى هذا المعلّم كانت لديه أسئلة. حدّثه يسوع عن حياة جديدة يمنحها لنا روح الله. ويخبرنا يوحنا لماذا جاء يسوع. فمن شدة محبة الله للعالم، بذل ابنه يسوع ليمنح كل من يؤمن به حياة أبدية.",
        passage: readings.son,
        reference: "يوحنا ٣، الآيات ١ إلى ١٧",
      },
      {
        title: "ماذا رأى يسوع حين نظر إلى الجموع؟",
        body: "كان يسوع يتنقّل بين المدن والقرى، يعلّم الناس عن ملكوت الله ويشفي المرضى. وحين نظر إلى الجموع، رأى أناسًا متعبين وتائهين مثل خراف بلا راعٍ. فتحنّن عليهم وطلب من تلاميذه أن يصلّوا ليرسل الله مزيدًا من الناس لمساعدتهم.",
        passage: readings.compassion,
        reference: "متى ٩، الآيات ٣٥ إلى ٣٨",
      },
      {
        title: "لماذا نحتاج إلى نعمة الله؟",
        body: "كلّنا نبتعد عن الله. أحيانًا نجرح شخصًا ثم نكذب لنخفي ما فعلناه. يسمّي الكتاب المقدس هذا خطيئة. ومع ذلك يحبّنا الله ويهبنا حياة جديدة مع المسيح. هذه هي النعمة، عطيّة لا نستطيع أن نكسبها بجهدنا. نقبلها بالإيمان، وأعمالنا الصالحة ثمرة هذه النعمة.",
        passage: readings.grace,
        reference: "أفسس ٢، الآيات ٤ إلى ١٠",
      },
      {
        title: "ماذا حدث ليسوع؟",
        body: "ينقل إلينا بولس الخبر الذي تلقّاه. مات يسوع على الصليب من أجل خطايانا ودُفن. وفي اليوم الثالث أقامه الله من بين الأموات. وظهر يسوع لكثيرين، منهم بولس نفسه. في يسوع الحيّ يجد المسيحيون غفرانًا ورجاءً يتجاوز الموت.",
        passage: readings.resurrection,
        reference: "كورنثوس الأولى ١٥، الآيات ٣ إلى ٨",
      },
      {
        title: "كيف أستجيب لدعوة يسوع؟",
        body: "عندما التقى يسوع بتلاميذه على الجبل بعد قيامته، كان بعضهم لا يزال يشكّ. أرسلهم ليعمّدوا أناسًا من كل الأمم ويعلّموهم كيف يتبعونه. ووعد بأن يبقى معهم دائمًا. يمكنك أن تأخذ وقتك في التفكير في أسئلتك. يدعوك يسوع إلى ترك الخطيئة والثقة به وتعلُّم المحبة منه.",
        passage: readings.response,
        reference: "متى ٢٨، الآيات ١٦ إلى ٢٠",
      },
    ],
    prayerTitle: "إن شئت، يمكنك أن تصلّي بهذه الكلمات",
    prayer: "يا يسوع، أريد أن أعرفك. أشكرك لأنك تحبّني. اغفر لي خطاياي وساعدني على تركها. علّمني أن أثق بك وأن أُظهر محبتك لأول شخص ألتقي به بعد هذه الصلاة. آمين.",
    nextTitle: "من أين أبدأ؟",
    next: "يمكنك قراءة حوار يسوع مع نيقوديموس باللغة التي تفهمها أكثر من غيرها. ما الذي يثير دهشتك في يسوع؟ إن شئت، يمكنك أن تطرح سؤالًا على شخص مسيحي تثق به أو تسأل في كنيسة قريبة منك عن معنى المعمودية.",
  },
};
