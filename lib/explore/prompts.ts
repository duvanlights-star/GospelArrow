// Questions for passages outside the 12 course lessons. The text belongs to
// GospelArrow and is always displayed separately from the English Scripture.
import type { CourseLanguage } from "@/lib/courses/language";

function words(es: string, pt: string, fr: string, sw: string, ar: string): Record<CourseLanguage, string> {
  return { es, pt, fr, sw, ar };
}

type Prompt = { question: ReturnType<typeof words>; reflection: ReturnType<typeof words> };

// Read the first question with the text, then use the second for personal reflection.
export const prompts: Partial<Record<string, Prompt>> = {
  "John 1:35–42": {
    question: words(
      "¿Qué responde Jesús cuando los dos discípulos le preguntan dónde se hospeda?",
      "Como Jesus responde quando os dois discípulos perguntam onde ele está hospedado?",
      "Que répond Jésus aux deux disciples qui lui demandent où il demeure ?",
      "Yesu anawajibuje wale wanafunzi wawili wanapomwuliza anakaa wapi?",
      "بماذا يجيب يسوع التلميذَين حين يسألانه أين يقيم؟",
    ),
    reflection: words(
      "¿Qué le preguntarías a Jesús si pasaras una tarde con él?",
      "O que você perguntaria a Jesus se passasse uma tarde com ele?",
      "Si vous passiez un après-midi avec Jésus, que lui demanderiez-vous ?",
      "Kama ungepata nafasi ya kukaa na Yesu mchana mmoja, ungemwuliza nini?",
      "لو قضيت بعض الوقت مع يسوع، فماذا تودّ أن تسأله؟",
    ),
  },
  "Mark 10:46–52": {
    question: words(
      "¿Qué pregunta le hace Jesús a Bartimeo después de detenerse?",
      "Que pergunta Jesus faz a Bartimeu depois de parar?",
      "Quelle question Jésus pose-t-il à Bartimée après s’être arrêté ?",
      "Yesu anaposimama anamwuliza Bartimayo swali gani?",
      "ما السؤال الذي يطرحه يسوع على بارتيماوس بعدما يتوقّف؟",
    ),
    reflection: words(
      "¿Cómo podrías dejar que alguien te diga qué necesita antes de ofrecerle ayuda?",
      "Antes de oferecer ajuda, como você poderia dar espaço para a pessoa dizer do que precisa?",
      "Comment laisser une personne exprimer ses besoins avant de lui proposer votre aide ?",
      "Unawezaje kumpa mtu nafasi ya kueleza anachohitaji kabla ya kumsaidia?",
      "كيف يمكنك أن تفسح المجال لشخص ليعبّر عن حاجته قبل أن تعرض عليه المساعدة؟",
    ),
  },
  "John 11:32–36": {
    question: words(
      "¿Cómo responde Jesús al ver llorar a María?",
      "Como Jesus reage ao ver Maria chorar?",
      "Comment Jésus réagit-il en voyant Marie pleurer ?",
      "Yesu anafanyaje anapomwona Mariamu akilia?",
      "كيف يستجيب يسوع حين يرى مريم تبكي؟",
    ),
    reflection: words(
      "¿Cómo acompañarías a alguien que llora sin pedirle que hable?",
      "Como você poderia acompanhar alguém que chora sem pedir que fale?",
      "Comment rester auprès de quelqu’un qui pleure sans lui demander de parler ?",
      "Unawezaje kuwa karibu na mtu anayelia bila kumtaka azungumze?",
      "كيف يمكنك أن تقف إلى جانب شخص يبكي من دون أن تطلب منه الكلام؟",
    ),
  },
  "John 20:11–18": {
    question: words(
      "¿Cuándo reconoce María a Jesús y qué les dice a los discípulos?",
      "Quando Maria reconhece Jesus e o que ela diz aos discípulos?",
      "Quand Marie reconnaît-elle Jésus et que dit-elle aux disciples ?",
      "Mariamu anamtambua Yesu lini na anawaambia nini wanafunzi?",
      "متى تتعرّف مريم إلى يسوع وماذا تقول للتلاميذ؟",
    ),
    reflection: words(
      "¿Qué diferencia puede hacer que alguien te llame por tu nombre en un momento de tristeza?",
      "Que diferença pode fazer ouvir alguém chamar você pelo nome num momento de tristeza?",
      "Dans un moment de tristesse, que peut changer le fait d’entendre quelqu’un vous appeler par votre prénom ?",
      "Unapohuzunika, kusikia mtu akikuita kwa jina kunaweza kukusaidiaje?",
      "ماذا قد يعني لك أن يناديك شخص باسمك في لحظة حزن؟",
    ),
  },
  "John 21:15–19": {
    question: words(
      "¿Qué le pide Jesús a Pedro después de cada respuesta?",
      "O que Jesus pede a Pedro após cada resposta?",
      "Que demande Jésus à Pierre après chacune de ses réponses ?",
      "Baada ya kila jibu Yesu anamwomba Petro afanye nini?",
      "ماذا يطلب يسوع من بطرس بعد كلّ جواب؟",
    ),
    reflection: words(
      "¿Qué gesto de cuidado podría expresar tu amor por Jesús esta semana?",
      "Que gesto de cuidado poderia expressar seu amor por Jesus nesta semana?",
      "Quel geste d’attention pourrait exprimer votre amour pour Jésus cette semaine ?",
      "Unaweza kuonyesha upendo wako kwa Yesu kwa kumtunza mtu kwa njia gani wiki hii?",
      "كيف يمكنك أن تعبّر عن محبّتك ليسوع بالاعتناء بشخص هذا الأسبوع؟",
    ),
  },
  "Psalm 23:1–6": {
    question: words(
      "¿Qué le da confianza al salmista en el valle?",
      "O que dá confiança ao salmista no vale?",
      "Qu’est-ce qui donne confiance au psalmiste dans la vallée ?",
      "Ni nini kinachompa mtunga zaburi moyo akiwa bondeni?",
      "ما الذي يمنح صاحب المزمور الثقة في الوادي؟",
    ),
    reflection: words(
      "¿Qué imagen del salmo te gustaría recordar al pasar por un momento difícil?",
      "Que imagem deste salmo você gostaria de lembrar num momento difícil?",
      "Quelle image de ce psaume aimeriez-vous garder en mémoire pour les jours difficiles ?",
      "Ni picha gani katika zaburi hii ungependa kukumbuka wakati wa shida?",
      "أيّ صورة من هذا المزمور تودّ أن تتذكّرها في وقت الشدّة؟",
    ),
  },
  "Psalm 13:1–6": {
    question: words(
      "¿Qué pregunta se repite al principio y cómo termina el salmo?",
      "Que pergunta se repete no início e como termina o salmo?",
      "Quelle question revient au début et comment le psaume se termine-t-il ?",
      "Ni swali gani linalorudiwa mwanzoni na zaburi inaishaje?",
      "أيّ سؤال يتكرّر في البداية وكيف ينتهي المزمور؟",
    ),
    reflection: words(
      "¿Qué pregunta podrías llevar a Dios aunque todavía no veas una respuesta?",
      "Que pergunta você poderia fazer a Deus mesmo sem ver uma resposta por enquanto?",
      "Quelle question pourriez-vous confier à Dieu même si la réponse se fait attendre ?",
      "Ni swali gani ungependa kumwuliza Mungu hata kama bado hujapata jibu?",
      "أيّ سؤال تودّ أن تطرحه على الله وإن طال انتظار الجواب؟",
    ),
  },
  "Matthew 6:5–8": {
    question: words(
      "¿Qué sabe el Padre antes de que le pidamos algo?",
      "O que o Pai sabe antes de pedirmos algo?",
      "Que sait le Père avant même que nous lui demandions quelque chose ?",
      "Baba anajua nini kabla hatujamwomba?",
      "ماذا يعرف الآب قبل أن نسأله؟",
    ),
    reflection: words(
      "¿Qué le dirías al Padre en privado si supieras que ya conoce tu necesidad?",
      "Sabendo que o Pai já conhece sua necessidade, o que você gostaria de dizer a ele em particular?",
      "Puisque le Père connaît déjà vos besoins, que voudriez-vous lui dire en tête-à-tête ?",
      "Kwa kuwa Baba anajua mahitaji yako, ungependa kumwambia nini ukiwa peke yako?",
      "ما الذي تودّ أن تقوله للآب على انفراد وهو يعرف حاجتك؟",
    ),
  },
  "Psalm 119:9–16": {
    question: words(
      "¿Dónde guarda el salmista la palabra de Dios?",
      "Onde o salmista guarda a palavra de Deus?",
      "Où le psalmiste garde-t-il la parole de Dieu ?",
      "Mtunga zaburi analiweka wapi neno la Mungu?",
      "أين يحفظ صاحب المزمور كلمة الله؟",
    ),
    reflection: words(
      "¿Qué frase de este salmo querrías guardar en tu corazón durante el día?",
      "Que frase deste salmo você gostaria de guardar no coração ao longo do dia?",
      "Quelle phrase de ce psaume aimeriez-vous garder dans votre cœur au fil de la journée ?",
      "Ni maneno gani ya zaburi hii ungependa kuyaweka moyoni leo?",
      "أيّ عبارة من هذا المزمور تودّ أن تحفظها في قلبك اليوم؟",
    ),
  },
  "Luke 10:38–42": {
    question: words(
      "¿Qué le preocupa a Marta y qué ha elegido María?",
      "O que preocupa Marta e o que Maria escolheu?",
      "Qu’est-ce qui préoccupe Marthe et qu’a choisi Marie ?",
      "Martha ana wasiwasi kuhusu nini na Mariamu amechagua nini?",
      "ما الذي يشغل مرثا وماذا اختارت مريم؟",
    ),
    reflection: words(
      "¿Qué tarea podrías compartir para que otra persona también tenga tiempo de escuchar?",
      "Que tarefa você poderia dividir para que outra pessoa também tenha tempo de ouvir?",
      "Quelle tâche pourriez-vous partager pour que quelqu’un d’autre ait aussi le temps d’écouter ?",
      "Unaweza kushirikiana na mtu katika kazi gani ili naye apate wakati wa kusikiliza?",
      "ما المهمّة التي يمكنك أن تشارك فيها ليجد شخص آخر وقتًا للإصغاء أيضًا؟",
    ),
  },
  "Mark 1:35–39": {
    question: words(
      "¿Adónde va Jesús a orar y quién lo busca?",
      "Aonde Jesus vai orar e quem o procura?",
      "Où Jésus va-t-il prier et qui le cherche ?",
      "Yesu anaenda wapi kusali, na ni akina nani wanaomtafuta?",
      "أين يذهب يسوع ليصلّي ومَن يبحث عنه؟",
    ),
    reflection: words(
      "¿En qué momento de tu jornada podrías buscar un lugar tranquilo para orar?",
      "Em que momento do dia você poderia procurar um lugar tranquilo para orar?",
      "À quel moment de la journée pourriez-vous trouver un endroit calme pour prier ?",
      "Ni wakati gani wa siku ungeweza kutafuta mahali patulivu pa kusali?",
      "متى يمكنك أن تجد في يومك مكانًا هادئًا للصلاة؟",
    ),
  },
  "John 15:1–8": {
    question: words(
      "¿Qué necesita una rama para dar fruto?",
      "De que um ramo precisa para dar fruto?",
      "De quoi un sarment a-t-il besoin pour porter du fruit ?",
      "Tawi linahitaji nini ili lizae matunda?",
      "إلى ماذا يحتاج الغصن لكي يثمر؟",
    ),
    reflection: words(
      "¿Cómo podría una enseñanza de Jesús orientar lo que pides en oración?",
      "Como um ensinamento de Jesus poderia orientar seus pedidos em oração?",
      "Comment une parole de Jésus pourrait-elle orienter vos demandes dans la prière ?",
      "Fundisho moja la Yesu linawezaje kuongoza maombi yako?",
      "كيف يمكن لتعليم من تعاليم يسوع أن يوجّه ما تطلبه في الصلاة؟",
    ),
  },
  "Ephesians 2:4–10": {
    question: words(
      "¿Qué presenta Pablo como regalo y qué lugar ocupan las buenas obras?",
      "O que Paulo apresenta como dádiva e qual é o lugar das boas obras?",
      "Que présente Paul comme un don et quelle place donne-t-il aux bonnes œuvres ?",
      "Paulo anataja zawadi gani na matendo mema yana nafasi gani?",
      "ما العطيّة التي يذكرها بولس وما دور الأعمال الصالحة؟",
    ),
    reflection: words(
      "¿Qué bien podrías hacer por gratitud a Dios, sin sentir que tienes que ganarte su amor?",
      "Que bem você poderia fazer por gratidão a Deus, sem sentir que precisa merecer o amor dele?",
      "Quel bien pourriez-vous faire par reconnaissance envers Dieu, sans avoir à mériter son amour ?",
      "Unaweza kufanya jambo gani jema kwa kumshukuru Mungu bila kuhisi kwamba lazima ustahili upendo wake?",
      "ما العمل الصالح الذي يمكنك أن تقوم به شكرًا لله من دون أن تشعر بأنّ عليك أن تكسب محبّته؟",
    ),
  },
  "Galatians 5:22–26": {
    question: words(
      "¿Qué cualidades menciona Pablo al describir el fruto del Espíritu?",
      "Que qualidades Paulo menciona ao descrever o fruto do Espírito?",
      "Quelles qualités Paul nomme-t-il en décrivant le fruit de l’Esprit ?",
      "Paulo anataja sifa gani anapoeleza tunda la Roho?",
      "ما الصفات التي يذكرها بولس حين يصف ثمر الروح؟",
    ),
    reflection: words(
      "¿Cómo podrías responder con bondad cuando te cueste celebrar el éxito de alguien?",
      "Como agir com bondade quando for difícil comemorar o sucesso de outra pessoa?",
      "Comment faire preuve de bonté quand il vous est difficile de vous réjouir de la réussite de quelqu’un ?",
      "Unawezaje kuonyesha fadhili unapopata shida kufurahia mafanikio ya mwenzako?",
      "كيف يمكنك أن تُظهر اللطف حين يصعب عليك أن تفرح بنجاح شخص آخر؟",
    ),
  },
  "James 1:19–25": {
    question: words(
      "¿A quién compara Santiago con alguien que se mira en un espejo?",
      "Quem Tiago compara a alguém que se olha no espelho?",
      "Qui Jacques compare-t-il à une personne qui se regarde dans un miroir ?",
      "Yakobo anamlinganisha nani na mtu anayejitazama katika kioo?",
      "مَن يشبّه يعقوب بإنسان ينظر إلى وجهه في المرآة؟",
    ),
    reflection: words(
      "¿Qué podrías hacer hoy para poner en práctica algo que has leído aquí?",
      "O que você poderia fazer hoje para pôr em prática algo que leu aqui?",
      "Quel geste pourrait traduire aujourd’hui ce que vous venez de lire ?",
      "Unaweza kutendaje leo kulingana na jambo moja ulilosoma hapa?",
      "كيف يمكنك اليوم أن تعمل بإحدى الوصايا التي قرأتها هنا؟",
    ),
  },
  "Proverbs 15:1–4": {
    question: words(
      "¿Qué efectos tienen una respuesta amable y una palabra hiriente?",
      "Que efeitos têm uma resposta branda e uma palavra dura?",
      "Quels effets ont une réponse douce et une parole blessante ?",
      "Jibu la upole na neno kali yana matokeo gani?",
      "ما أثر الجواب اللطيف وما أثر الكلمة الجارحة؟",
    ),
    reflection: words(
      "¿Cómo podrías decir algo difícil con sinceridad y suavidad?",
      "Como você poderia dizer algo difícil com sinceridade e mansidão?",
      "Comment dire une chose difficile avec franchise et douceur ?",
      "Unawezaje kusema jambo gumu kwa ukweli na upole?",
      "كيف يمكنك أن تقول أمرًا صعبًا بصدق ولطف؟",
    ),
  },
  "Luke 19:1–10": {
    question: words(
      "¿Qué dice Zaqueo sobre dar a los pobres y devolver lo que haya cobrado de más?",
      "O que Zaqueu diz sobre dar aos pobres e devolver o que tiver cobrado a mais?",
      "Que dit Zachée des dons aux pauvres et du remboursement de ceux qu’il aurait lésés ?",
      "Zakayo anasema nini kuhusu kuwapa maskini na kuwarudishia wale aliowadhulumu?",
      "ماذا يقول زكّا عن إعطاء الفقراء وردّ المال إلى مَن ظَلَمهم؟",
    ),
    reflection: words(
      "¿Qué paso concreto podría ayudar a reparar una injusticia sin pedir nada a cambio?",
      "Que passo concreto poderia ajudar a reparar uma injustiça sem pedir nada em troca?",
      "Quel geste concret pourrait aider à réparer une injustice sans rien demander en retour ?",
      "Unaweza kuchukua hatua gani kurekebisha dhuluma bila kutarajia malipo?",
      "ما الخطوة العمليّة التي قد تساعد على رفع ظلمٍ من دون انتظار مقابل؟",
    ),
  },
  "Romans 12:14–18": {
    question: words(
      "¿Qué límites reconoce Pablo al hablar de vivir en paz?",
      "Que limites Paulo reconhece ao falar de viver em paz?",
      "Quelles limites Paul reconnaît-il lorsqu’il parle de vivre en paix ?",
      "Paulo anataja mipaka gani anapozungumzia kuishi kwa amani?",
      "ما الحدود التي يذكرها بولس حين يتحدّث عن العيش بسلام؟",
    ),
    reflection: words(
      "¿Qué paso hacia la paz está en tus manos y te permite mantener una distancia segura?",
      "Que passo em direção à paz depende de você e permite manter uma distância segura?",
      "Quel pas vers la paix dépend de vous tout en vous permettant de garder une distance sûre ?",
      "Unaweza kuchukua hatua gani ya amani huku ukikaa mbali na hatari?",
      "ما الخطوة التي يمكنك اتّخاذها نحو السلام مع الحفاظ على مسافة آمنة؟",
    ),
  },
  "Micah 6:6–8": {
    question: words(
      "¿Cómo responde el versículo 8 a las preguntas sobre las ofrendas?",
      "Como o versículo 8 responde às perguntas sobre ofertas?",
      "Comment le verset 8 répond-il aux questions sur les offrandes ?",
      "Mstari wa 8 unajibuje maswali kuhusu sadaka?",
      "كيف تجيب الآية ٨ عن الأسئلة حول القرابين؟",
    ),
    reflection: words(
      "¿A quién podrías escuchar antes de tomar una decisión que afectará a otras personas?",
      "Quem você poderia ouvir antes de tomar uma decisão que afetará outras pessoas?",
      "Qui pourriez-vous écouter avant de prendre une décision qui touchera d’autres personnes ?",
      "Unaweza kumsikiliza nani kabla ya kufanya uamuzi utakaowaathiri wengine?",
      "إلى مَن يمكنك أن تصغي قبل اتّخاذ قرار يؤثّر في الآخرين؟",
    ),
  },
  "Isaiah 58:6–10": {
    question: words(
      "¿Qué acciones relaciona Isaías con el ayuno que Dios elige?",
      "Que ações Isaías associa ao jejum que Deus escolhe?",
      "Quels gestes Ésaïe associe-t-il au jeûne que Dieu choisit ?",
      "Isaya anahusisha matendo gani na mfungo anaouchagua Mungu?",
      "ما الأعمال التي يربطها إشعياء بالصوم الذي يختاره الله؟",
    ),
    reflection: words(
      "¿Cómo podrías compartir comida respetando lo que la otra persona necesite y prefiera?",
      "Como compartilhar alimentos respeitando as necessidades e preferências de quem recebe?",
      "Comment partager de la nourriture en respectant les besoins et les goûts de la personne qui la reçoit ?",
      "Unawezaje kugawana chakula huku ukiheshimu mahitaji na mapendeleo ya mwenzako?",
      "كيف يمكنك أن تشارك طعامك مع شخص مع مراعاة احتياجاته وما يفضّله؟",
    ),
  },
  "Luke 14:12–14": {
    question: words(
      "¿A quiénes le dice Jesús al anfitrión que invite a la mesa?",
      "Quem Jesus sugere que o anfitrião convide?",
      "Qui Jésus demande-t-il à son hôte d’inviter au repas ?",
      "Yesu anamshauri mwenyeji awaalike watu gani?",
      "مَن يقترح يسوع على صاحب الوليمة أن يدعو؟",
    ),
    reflection: words(
      "¿Cómo invitarías a alguien a comer sin que sienta la obligación de devolverte el favor?",
      "Como convidar alguém para uma refeição sem que a pessoa se sinta obrigada a retribuir?",
      "Comment inviter quelqu’un à votre table sans qu’il se sente obligé de rendre l’invitation ?",
      "Unaweza kumwalikaje mtu kula nawe bila kumfanya ahisi kwamba ana deni kwako?",
      "كيف تدعو شخصًا إلى مائدتك من دون أن يشعر بأنّ عليه أن يردّ الدعوة؟",
    ),
  },
  "James 2:1–5": {
    question: words(
      "¿Cómo influye la ropa de los visitantes en el lugar que les ofrecen?",
      "Como as roupas dos visitantes influenciam o lugar que lhes oferecem?",
      "Comment les vêtements des visiteurs influencent-ils la place qu’on leur propose ?",
      "Mavazi ya wageni yanaathirije mahali wanapoambiwa wakae?",
      "كيف تؤثّر ملابس الزائرين في اختيار مكان جلوسهما؟",
    ),
    reflection: words(
      "¿Qué podría notar una persona recién llegada sobre quién recibe más atención?",
      "O que uma pessoa que chega pela primeira vez poderia notar sobre quem recebe mais atenção?",
      "Que pourrait remarquer une personne qui vient pour la première fois en voyant à qui on prête le plus d’attention ?",
      "Mgeni anapofika kwa mara ya kwanza, anaweza kutambua nini kuhusu watu wanaopewa kipaumbele?",
      "ماذا قد يلاحظ زائر جديد حين يرى مَن يحظى بأكبر قدر من الاهتمام؟",
    ),
  },
  "Acts 9:36–42": {
    question: words(
      "¿Qué le muestran las viudas a Pedro y qué nos dice eso sobre Tabita?",
      "O que as viúvas mostram a Pedro e o que isso nos revela sobre Tabita?",
      "Que montrent les veuves à Pierre et que nous apprend leur geste sur Tabitha ?",
      "Wajane wanamwonyesha Petro nini, na hilo linatufundisha nini kuhusu Tabitha?",
      "ماذا تُري الأرامل بطرس، وماذا نتعلّم من ذلك عن طابيثا؟",
    ),
    reflection: words(
      "¿Qué servicio cotidiano podrías agradecerle hoy a alguien de tu comunidad?",
      "Por qual serviço do dia a dia você poderia agradecer a alguém da sua comunidade hoje?",
      "Pour quel service du quotidien pourriez-vous remercier quelqu’un de votre communauté ?",
      "Unaweza kumshukuru mtu katika jamii yako leo kwa huduma gani ya kila siku?",
      "على أيّ خدمة يوميّة يمكنك أن تشكر شخصًا من جماعتك اليوم؟",
    ),
  },
  "2 Corinthians 1:3–7": {
    question: words(
      "¿De quién viene el consuelo y con quién podemos compartirlo?",
      "De quem vem o consolo e com quem podemos compartilhá-lo?",
      "De qui vient le réconfort et avec qui pouvons-nous le partager ?",
      "Faraja inatoka kwa nani na tunaweza kumfariji nani?",
      "ممّن يأتي العزاء ومَن يمكننا أن نعزّي؟",
    ),
    reflection: words(
      "¿Cómo ofrecer consuelo sin dar por hecho que la otra persona siente lo mismo que tú?",
      "Como oferecer consolo sem supor que a outra pessoa sente o mesmo que você?",
      "Comment offrir du réconfort sans supposer que l’autre ressent la même chose que vous ?",
      "Unawezaje kumfariji mtu bila kudhani kwamba hisia zake ni sawa na zako?",
      "كيف يمكنك أن تعزّي شخصًا من دون أن تفترض أنّ مشاعره تشبه مشاعرك؟",
    ),
  },
  "Matthew 28:16–20": {
    question: words(
      "¿Qué promete Jesús a sus discípulos al enviarlos?",
      "O que Jesus promete aos discípulos ao enviá-los?",
      "Que promet Jésus à ses disciples en les envoyant ?",
      "Yesu anawaahidi wanafunzi wake nini anapowatuma?",
      "بماذا يَعِد يسوع تلاميذه حين يرسلهم؟",
    ),
    reflection: words(
      "¿Cómo podrías aprender con alguien que todavía tiene preguntas o dudas?",
      "Como você poderia aprender junto com alguém que ainda tem perguntas ou dúvidas?",
      "Comment apprendre aux côtés de quelqu’un qui se pose encore des questions ou qui doute ?",
      "Unawezaje kujifunza pamoja na mtu ambaye bado ana maswali au mashaka?",
      "كيف يمكنك أن تتعلّم مع شخص ما زالت لديه أسئلة أو شكوك؟",
    ),
  },
  "Revelation 21:1–5": {
    question: words(
      "¿Qué hará Dios con las lágrimas y qué cosas dejarán de existir?",
      "O que Deus fará com as lágrimas e o que deixará de existir?",
      "Que fera Dieu des larmes et qu’est-ce qui disparaîtra ?",
      "Mungu atafanya nini kuhusu machozi na ni mambo gani yatakayokoma?",
      "ماذا سيفعل الله بالدموع وما الأمور التي ستزول؟",
    ),
    reflection: words(
      "¿Cómo acompañarías a alguien que está de duelo sin apresurar su proceso?",
      "Como você poderia estar ao lado de alguém em luto sem apressar esse processo?",
      "Comment accompagner une personne en deuil en respectant son rythme ?",
      "Unawezaje kuwa karibu na anayefiwa bila kumhimiza aache kuomboleza haraka?",
      "كيف يمكنك أن ترافق شخصًا فقد عزيزًا من دون أن تستعجل انتهاء حزنه؟",
    ),
  },
  "Mark 1:16–20": {
    question: words(
      "¿Qué dejan atrás los pescadores cuando Jesús los llama?",
      "O que os pescadores deixam para trás quando Jesus os chama?",
      "Que laissent les pêcheurs lorsque Jésus les appelle ?",
      "Wavuvi wanaacha nini Yesu anapowaita?",
      "ماذا يترك الصيّادون حين يدعوهم يسوع؟",
    ),
    reflection: words(
      "¿Qué habilidad de tu trabajo diario podrías usar para servir a los demás?",
      "Que habilidade do seu trabalho diário você poderia usar para servir outras pessoas?",
      "Quel savoir-faire du quotidien pourriez-vous mettre au service des autres ?",
      "Unaweza kutumia ustadi gani wa kazi zako za kila siku kuwahudumia wengine?",
      "أيّ مهارة من عملك اليومي يمكنك أن تستخدمها في خدمة الآخرين؟",
    ),
  },
  "Luke 24:1–12": {
    question: words(
      "¿Cómo reciben los apóstoles las palabras de las mujeres?",
      "Como os apóstolos recebem as palavras das mulheres?",
      "Comment les apôtres accueillent-ils les paroles des femmes ?",
      "Mitume wanapokeaje maneno ya wanawake?",
      "كيف يستقبل الرسل كلام النساء؟",
    ),
    reflection: words(
      "¿Qué te gustaría preguntarles a las mujeres que volvieron del sepulcro?",
      "O que você gostaria de perguntar às mulheres que voltaram do túmulo?",
      "Que voudriez-vous demander aux femmes revenues du tombeau ?",
      "Ungependa kuwauliza nini wale wanawake waliorudi kutoka kaburini?",
      "ما السؤال الذي تودّ أن تطرحه على النساء اللواتي عُدن من القبر؟",
    ),
  },
  "Luke 22:54–62": {
    question: words(
      "¿Qué recuerda Pedro cuando Jesús lo mira?",
      "De que Pedro se lembra quando Jesus olha para ele?",
      "De quoi Pierre se souvient-il lorsque Jésus le regarde ?",
      "Petro anakumbuka nini Yesu anapomtazama?",
      "ماذا يتذكّر بطرس حين ينظر إليه يسوع؟",
    ),
    reflection: words(
      "¿Qué te gustaría decirle a Jesús si recordaras un momento en que te faltó valor?",
      "O que você gostaria de dizer a Jesus ao se lembrar de uma ocasião em que lhe faltou coragem?",
      "Que voudriez-vous dire à Jésus en repensant à un moment où le courage vous a manqué ?",
      "Ukikumbuka wakati ulipokosa ujasiri, ungependa kumwambia Yesu nini?",
      "ماذا تودّ أن تقول ليسوع إن تذكّرت موقفًا خانتك فيه شجاعتك؟",
    ),
  },
  "Matthew 26:36–44": {
    question: words(
      "¿Qué les pide Jesús a sus discípulos mientras ora?",
      "O que Jesus pede aos discípulos enquanto ora?",
      "Que demande Jésus à ses disciples pendant qu’il prie ?",
      "Yesu anawaomba wanafunzi wafanye nini anaposali?",
      "ماذا يطلب يسوع من تلاميذه أن يفعلوا بينما يصلّي؟",
    ),
    reflection: words(
      "¿Cómo podrías pedirle a alguien de confianza que te acompañe en un momento de oración?",
      "Como você poderia pedir a alguém de confiança que lhe faça companhia num momento de oração?",
      "Comment demander à une personne de confiance de rester près de vous pendant que vous priez ?",
      "Unawezaje kumwomba mtu unayemwamini akae nawe unaposali?",
      "كيف يمكنك أن تطلب من شخص تثق به أن يبقى بقربك وأنت تصلّي؟",
    ),
  },
  "Luke 11:1–4": {
    question: words(
      "¿Qué necesidades presentamos juntos en la oración que enseña Jesús?",
      "Quais necessidades são apresentadas em conjunto na oração que Jesus ensina?",
      "Quels besoins communs retrouvez-vous dans la prière enseignée par Jésus ?",
      "Ni mahitaji gani ya pamoja yaliyomo katika sala anayofundisha Yesu?",
      "ما الحاجات المشتركة التي نذكرها في الصلاة التي يعلّمها يسوع؟",
    ),
    reflection: words(
      "¿En quién piensas al pedir el pan de cada día para todos?",
      "Em quem você pensa ao pedir o pão de cada dia para todos?",
      "À qui pensez-vous en demandant le pain de chaque jour pour tous ?",
      "Unamfikiria nani unapoomba mkate wetu wa kila siku?",
      "مَن يخطر ببالك حين تطلب خبز كلّ يوم لنا جميعًا؟",
    ),
  },
  "Romans 8:26–27": {
    question: words(
      "¿Cómo nos ayuda el Espíritu cuando no sabemos cómo orar?",
      "Como o Espírito nos ajuda quando não sabemos como orar?",
      "Comment l’Esprit nous aide-t-il lorsque nous ne savons pas comment prier ?",
      "Roho anatusaidiaje tunaposhindwa kujua jinsi ya kusali?",
      "كيف يساعدنا الروح حين لا نعرف كيف نصلّي؟",
    ),
    reflection: words(
      "¿Qué consuelo encuentras en este pasaje para los momentos en que te faltan palabras?",
      "Que consolo esta passagem oferece para os momentos em que faltam palavras?",
      "Quel réconfort ce passage peut-il apporter quand les mots vous manquent ?",
      "Kifungu hiki kinaweza kukupaje faraja unapokosa maneno ya kusali?",
      "ما العزاء الذي يمكن أن تجده في هذا المقطع حين تعجز عن التعبير؟",
    ),
  },
  "Deuteronomy 6:4–9": {
    question: words(
      "¿En qué momentos del día se le pide al pueblo de Israel que hable de estas palabras?",
      "Em que momentos do dia o povo de Israel deve falar sobre essas palavras?",
      "À quels moments de la journée le peuple d’Israël est-il invité à parler de ces paroles ?",
      "Waisraeli wanaagizwa kuzungumza kuhusu maneno haya nyakati gani za siku?",
      "في أيّ أوقات من اليوم يُطلب من شعب إسرائيل أن يتحدّث عن هذه الكلمات؟",
    ),
    reflection: words(
      "¿En qué momento de tu rutina podrías recordar una palabra de Dios?",
      "Em que momento da sua rotina você poderia se lembrar de uma palavra de Deus?",
      "À quel moment de votre journée pourriez-vous vous rappeler une parole de Dieu ?",
      "Ni wakati gani katika shughuli zako za kila siku ungeweza kukumbuka neno la Mungu?",
      "في أيّ وقت من يومك يمكنك أن تتذكّر كلمة من كلام الله؟",
    ),
  },
  "Luke 10:25–37": {
    question: words(
      "¿Qué hace el samaritano para que el herido siga recibiendo cuidados?",
      "Como o samaritano garante que o ferido continue recebendo cuidados?",
      "Que fait le Samaritain pour que le blessé continue à recevoir des soins ?",
      "Msamaria anafanya nini ili aliyejeruhiwa aendelee kutunzwa?",
      "ماذا يفعل السامري ليضمن استمرار العناية بالجريح؟",
    ),
    reflection: words(
      "¿Qué ayuda podrías ofrecer tú y en qué momento convendría pedir apoyo a otra persona?",
      "Que ajuda você poderia oferecer e quando seria bom contar com outra pessoa?",
      "Quelle aide pourriez-vous apporter vous-même et quand serait-il bon de faire appel à quelqu’un d’autre ?",
      "Ni msaada gani unaoweza kutoa mwenyewe, na ni wakati gani ingefaa kuomba msaada wa mwingine?",
      "ما المساعدة التي يمكنك تقديمها بنفسك، ومتى يحسن بك أن تستعين بشخص آخر؟",
    ),
  },
  "Galatians 5:16–25": {
    question: words(
      "¿Qué contraste hay entre las obras de la carne y el fruto del Espíritu?",
      "Qual é o contraste entre as obras da carne e o fruto do Espírito?",
      "Quel contraste voyez-vous entre les œuvres de la chair et le fruit de l’Esprit ?",
      "Kuna tofauti gani kati ya matendo ya mwili na tunda la Roho?",
      "ما الفرق بين أعمال الجسد وثمر الروح؟",
    ),
    reflection: words(
      "¿En qué conversación podría la paciencia ayudar a evitar una rivalidad?",
      "Em que conversa a paciência poderia ajudar a evitar uma disputa?",
      "Dans quelle conversation la patience pourrait-elle éviter une rivalité ?",
      "Ni katika mazungumzo gani subira inaweza kusaidia kuzuia ugomvi?",
      "في أيّ حوار يمكن للصبر أن يخفّف من روح التنافس؟",
    ),
  },
  "Ruth 1:1–18": {
    question: words(
      "¿Qué decide Rut cuando Noemí le pide que regrese?",
      "O que Rute decide quando Noemi pede que ela volte?",
      "Que décide Ruth lorsque Noémi lui demande de repartir ?",
      "Ruthu anaamua nini Naomi anapomwomba arudi?",
      "ماذا تقرّر راعوث حين تطلب منها نعمي أن ترجع؟",
    ),
    reflection: words(
      "¿Cómo podrías estar al lado de alguien sin decidir por esa persona qué le conviene?",
      "Como estar ao lado de alguém sem decidir por essa pessoa o que é melhor para ela?",
      "Comment rester aux côtés de quelqu’un sans décider à sa place de ce qui lui convient ?",
      "Unawezaje kuwa pamoja na mtu bila kumchagulia kile kinachomfaa?",
      "كيف تساند شخصًا من دون أن تقرّر عنه ما يناسبه؟",
    ),
  },
  "Titus 3:4–7": {
    question: words(
      "¿Qué motivo se da para la salvación y qué esperanza se menciona?",
      "Que razão o texto apresenta para a salvação e que esperança menciona?",
      "Quel motif le texte donne-t-il pour le salut et quelle espérance évoque-t-il ?",
      "Kifungu kinataja sababu gani ya wokovu na tumaini gani?",
      "ما سبب الخلاص وما الرجاء المذكور في هذا المقطع؟",
    ),
    reflection: words(
      "¿Qué palabras del pasaje te ayudarían a agradecerle a Dios su misericordia?",
      "Que palavras da passagem poderiam ajudar você a agradecer a Deus por sua misericórdia?",
      "Quels mots de ce passage pourraient vous aider à remercier Dieu pour sa miséricorde ?",
      "Ni maneno gani ya kifungu hiki yanayoweza kukusaidia kumshukuru Mungu kwa rehema zake?",
      "أيّ كلمات من هذا المقطع قد تساعدك على شكر الله على رحمته؟",
    ),
  },
  "Romans 5:1–5": {
    question: words(
      "¿Cómo relaciona Pablo la esperanza con el amor de Dios?",
      "Como Paulo relaciona a esperança com o amor de Deus?",
      "Comment Paul relie-t-il l’espérance à l’amour de Dieu ?",
      "Paulo anaunganishaje tumaini na upendo wa Mungu?",
      "كيف يربط بولس الرجاء بمحبّة الله؟",
    ),
    reflection: words(
      "¿Cómo hablar de esperanza sin restarle importancia al dolor de alguien?",
      "Como falar de esperança sem diminuir a dor de alguém?",
      "Comment parler d’espérance sans minimiser la souffrance de quelqu’un ?",
      "Unawezaje kuzungumzia tumaini bila kupuuza maumivu ya mwenzako?",
      "كيف تتحدّث عن الرجاء من دون التقليل من ألم شخص آخر؟",
    ),
  },
  "Exodus 3:1–12": {
    question: words(
      "¿Qué le promete Dios a Moisés cuando este duda de su capacidad para ir ante el faraón?",
      "O que Deus promete a Moisés quando ele se pergunta se é capaz de ir falar com o faraó?",
      "Que promet Dieu à Moïse quand celui-ci doute de sa capacité à se présenter devant le pharaon ?",
      "Mungu anamwahidi Musa nini anapojiuliza kama anaweza kwenda kwa Farao?",
      "بماذا يَعِد الله موسى حين يتساءل إن كان قادرًا على الذهاب إلى فرعون؟",
    ),
    reflection: words(
      "¿Cómo podría la promesa de Dios de estar con Moisés cambiar tu manera de ver una tarea difícil?",
      "Como a promessa de Deus de estar com Moisés pode mudar sua maneira de encarar uma tarefa difícil?",
      "Comment la promesse de Dieu d’être avec Moïse peut-elle changer votre regard sur une tâche difficile ?",
      "Ahadi ya Mungu ya kuwa pamoja na Musa inaweza kubadilishaje mtazamo wako kuhusu kazi ngumu?",
      "كيف يمكن لوعد الله بأن يكون مع موسى أن يغيّر نظرتك إلى مهمّة صعبة؟",
    ),
  },
  "2 Corinthians 4:16–18": {
    question: words(
      "¿Qué se renueva cada día según Pablo?",
      "Segundo Paulo, o que se renova a cada dia?",
      "Selon Paul, qu’est-ce qui se renouvelle chaque jour ?",
      "Paulo anasema nini kinafanywa upya kila siku?",
      "ما الذي يتجدّد كلّ يوم بحسب بولس؟",
    ),
    reflection: words(
      "¿Qué podría ser una señal de renovación interior incluso en un día difícil?",
      "O que poderia ser um sinal de renovação interior mesmo num dia difícil?",
      "Quel pourrait être un signe de renouveau intérieur même dans une journée difficile ?",
      "Ni nini kinachoweza kuwa ishara ya kufanywa upya ndani yetu hata siku ya shida?",
      "ما الذي قد يدلّ على تجدّد داخلي حتّى في يوم صعب؟",
    ),
  },
  "Leviticus 19:15–18": {
    question: words(
      "¿Cómo se debe tratar al pobre y al poderoso al juzgar?",
      "Como se deve tratar o pobre e o poderoso num julgamento?",
      "Comment traiter le pauvre et le puissant lors d’un jugement ?",
      "Maskini na mwenye nguvu wanapaswa kutendewaje katika hukumu?",
      "كيف ينبغي معاملة الفقير وصاحب النفوذ عند القضاء؟",
    ),
    reflection: words(
      "¿Cómo podrías escuchar con imparcialidad a dos personas que no están de acuerdo?",
      "Como ouvir com imparcialidade duas pessoas que discordam entre si?",
      "Comment écouter sans parti pris deux personnes en désaccord ?",
      "Unawezaje kuwasikiliza watu wawili wanaotofautiana bila kupendelea upande wowote?",
      "كيف تصغي إلى شخصين مختلفين في الرأي من دون محاباة؟",
    ),
  },
  "James 2:14–18": {
    question: words(
      "¿Qué falta cuando alguien solo ofrece buenos deseos a una persona con hambre?",
      "O que falta quando alguém apenas deseja o bem a uma pessoa com fome?",
      "Que manque-t-il quand on offre seulement de bonnes paroles à une personne qui a faim ?",
      "Ni nini kinachokosekana tunapomtakia mema tu mtu mwenye njaa?",
      "ما الذي ينقص حين نكتفي بتمنّي الخير لشخص جائع؟",
    ),
    reflection: words(
      "¿Qué podrías ofrecer, dentro de tus posibilidades, a alguien que hoy necesita comer?",
      "Dentro das suas possibilidades, o que você poderia oferecer a alguém que precisa de comida hoje?",
      "Que pourriez-vous proposer, selon vos moyens, à une personne qui a faim aujourd’hui ?",
      "Kwa kadiri ya uwezo wako, unaweza kumpa nini mtu anayehitaji chakula leo?",
      "ماذا يمكنك أن تقدّم، بحسب استطاعتك، لشخص يحتاج اليوم إلى طعام؟",
    ),
  },
  "Romans 12:1–15": {
    question: words(
      "¿Qué dones se mencionan y cómo se usan para servir?",
      "Quais dons são mencionados e como são usados para servir?",
      "Quels dons sont mentionnés et comment servent-ils aux autres ?",
      "Ni vipawa gani vinavyotajwa na vinatumiwaje kuwahudumia wengine?",
      "ما المواهب المذكورة وكيف تُستخدم لخدمة الآخرين؟",
    ),
    reflection: words(
      "¿Qué don de otra persona complementa lo que tú puedes ofrecer?",
      "Que dom de outra pessoa complementa o que você pode oferecer?",
      "Quel don d’une autre personne complète ce que vous pouvez offrir ?",
      "Ni kipawa gani cha mwenzako kinachokamilisha kile unachoweza kutoa?",
      "أيّ موهبة لدى شخص آخر تُكمل ما تستطيع أنت تقديمه؟",
    ),
  },
  "1 John 3:16–18": {
    question: words(
      "¿Cómo se hace visible el amor ante la necesidad de otra persona?",
      "Como o amor se torna visível diante da necessidade de outra pessoa?",
      "Comment l’amour devient-il visible face au besoin d’une autre personne ?",
      "Upendo unaonekanaje tunapomwona mtu mwenye uhitaji?",
      "كيف تظهر المحبّة حين نرى احتياج شخص آخر؟",
    ),
    reflection: words(
      "¿Qué gesto sencillo podría demostrar que hablas en serio cuando ofreces ayuda?",
      "Que gesto simples poderia mostrar que sua oferta de ajuda é sincera?",
      "Quel geste simple pourrait montrer que votre offre d’aide est sincère ?",
      "Ni tendo gani rahisi linaloweza kuonyesha kwamba una nia ya kweli ya kusaidia?",
      "ما التصرّف البسيط الذي يُظهر صدقك حين تعرض المساعدة؟",
    ),
  },
  "Galatians 6:9–10": {
    question: words(
      "¿A quiénes debemos hacer el bien, según Pablo, cuando tengamos la oportunidad?",
      "A quem devemos fazer o bem quando há oportunidade?",
      "À qui Paul nous encourage-t-il à faire du bien lorsque l’occasion se présente ?",
      "Paulo anatuhimiza tuwatendee mema watu gani tunapopata nafasi?",
      "مَن الذين يدعونا بولس إلى الإحسان إليهم كلّما سنحت الفرصة؟",
    ),
    reflection: words(
      "¿Qué tarea podrías compartir para que alguien que se está cansando pueda descansar?",
      "Que tarefa você poderia dividir para que alguém que está se cansando possa descansar?",
      "Quelle tâche pourriez-vous partager pour permettre à quelqu’un qui se fatigue de se reposer ?",
      "Ni kazi gani mnayoweza kugawana ili aliyechoka apate nafasi ya kupumzika?",
      "أيّ مهمّة يمكنك أن تشارك فيها ليحظى مَن بدأ يتعب بقسط من الراحة؟",
    ),
  },
  "Philippians 2:3–8": {
    question: words(
      "¿Cómo ilustra Jesús la humildad que Pablo pide a sus lectores?",
      "Como Jesus exemplifica a humildade que Paulo pede a seus leitores?",
      "Comment Jésus illustre-t-il l’humilité que Paul demande à ses lecteurs ?",
      "Yesu anaonyeshaje unyenyekevu ambao Paulo anawasihi wasomaji wake wawe nao?",
      "كيف يُظهر يسوع التواضع الذي يدعو بولس قرّاءه إليه؟",
    ),
    reflection: words(
      "¿Cómo podrías tener en cuenta las necesidades de otros sin descuidar las tuyas?",
      "Como levar em conta as necessidades dos outros sem descuidar das suas?",
      "Comment tenir compte des besoins des autres sans négliger les vôtres ?",
      "Unawezaje kujali mahitaji ya wengine bila kupuuza yako mwenyewe?",
      "كيف يمكنك أن تراعي احتياجات الآخرين من دون أن تهمل احتياجاتك؟",
    ),
  },
  "Genesis 9:8–17": {
    question: words(
      "¿A quiénes incluye Dios en su pacto con Noé y qué señal les da?",
      "Quem Deus inclui na sua aliança com Noé e que sinal ele dá?",
      "Qui Dieu inclut-il dans son alliance avec Noé et quel signe donne-t-il ?",
      "Mungu anawajumuisha nani katika agano lake na Nuhu, na anatoa ishara gani?",
      "مَن يشملهم عهد الله مع نوح، وما العلامة التي يعطيها الله لهذا العهد؟",
    ),
    reflection: words(
      "¿Qué te gustaría recordar de esta promesa la próxima vez que veas un arcoíris?",
      "O que você gostaria de lembrar dessa promessa na próxima vez que vir um arco-íris?",
      "Que voudriez-vous retenir de cette promesse la prochaine fois que vous verrez un arc-en-ciel ?",
      "Utakapoona upinde wa mvua tena, ungependa kukumbuka nini kuhusu ahadi hii?",
      "ما الذي تودّ أن تتذكّره من هذا الوعد حين ترى قوس قزح مرّة أخرى؟",
    ),
  },
  "1 Corinthians 15:1–11": {
    question: words(
      "¿Qué mensaje recibió Pablo y a quiénes menciona como testigos?",
      "Que mensagem Paulo recebeu e quem ele menciona como testemunhas?",
      "Quel message Paul a-t-il reçu et qui cite-t-il comme témoins ?",
      "Paulo alipokea ujumbe gani, na anawataja nani kuwa mashahidi?",
      "ما الرسالة التي تلقّاها بولس، ومَن يذكرهم كشهود؟",
    ),
    reflection: words(
      "¿Qué pregunta les harías a los testigos de la resurrección de Jesús?",
      "O que você perguntaria às testemunhas da ressurreição de Jesus?",
      "Quelle question poseriez-vous aux témoins de la résurrection de Jésus ?",
      "Ungewauliza swali gani wale waliomwona Yesu baada ya kufufuka?",
      "ما السؤال الذي تودّ أن تطرحه على شهود قيامة يسوع؟",
    ),
  },
  "Romans 10:13–15": {
    question: words(
      "¿Qué tiene que suceder para que alguien oiga la buena noticia?",
      "O que precisa acontecer para que alguém ouça as boas-novas?",
      "Que faut-il pour qu’une personne entende la Bonne Nouvelle ?",
      "Ni nini kinachohitajika ili mtu asikie habari njema?",
      "ما الذي ينبغي أن يحدث لكي يسمع شخص البشارة؟",
    ),
    reflection: words(
      "¿Cómo compartirías una buena noticia dejando que la otra persona decida si quiere escucharla?",
      "Como compartilhar uma boa notícia deixando a outra pessoa livre para decidir se quer ouvi-la?",
      "Comment partager une bonne nouvelle en laissant à l’autre la liberté de l’écouter ou non ?",
      "Unawezaje kushiriki habari njema huku ukimpa mwenzako uhuru wa kuchagua kama anataka kusikiliza?",
      "كيف تشارك خبرًا سارًّا مع شخص وتترك له حرّية اختيار ما إذا كان يريد سماعه؟",
    ),
  },
  "Romans 16:3–5": {
    question: words(
      "¿Qué hicieron por Pablo las dos personas a las que saluda primero?",
      "O que as duas primeiras pessoas que Paulo cumprimenta fizeram por ele?",
      "Qu’ont fait pour Paul les deux premières personnes qu’il salue ?",
      "Wale watu wawili ambao Paulo anawasalimu kwanza walimfanyia nini?",
      "ماذا فعل الشخصان اللذان يسلّم عليهما بولس أوّلًا من أجله؟",
    ),
    reflection: words(
      "¿A quién podrías agradecer una tarea que suele pasar desapercibida en tu comunidad?",
      "A quem você poderia agradecer por um trabalho que costuma passar despercebido na sua comunidade?",
      "Qui pourriez-vous remercier pour un travail qui passe souvent inaperçu dans votre communauté ?",
      "Unaweza kumshukuru nani kwa kazi ambayo mara nyingi haitambuliwi katika jamii yako?",
      "مَن يمكنك أن تشكره على خدمة غالبًا ما تمرّ من دون أن يلاحظها أحد في جماعتك؟",
    ),
  },
};

export const micahCare = words(
  "La pregunta sobre el primogénito en el versículo 7 no autoriza a hacer daño a un niño. Lee la respuesta del versículo 8 sobre la justicia, la misericordia y la humildad ante Dios.",
  "A pergunta sobre o primogênito no versículo 7 não autoriza ninguém a ferir uma criança. Leia a resposta do versículo 8 sobre justiça, misericórdia e humildade diante de Deus.",
  "La question sur le premier-né au verset 7 n’autorise personne à faire du mal à un enfant. Lisez la réponse du verset 8 sur la justice, la bonté et l’humilité devant Dieu.",
  "Swali kuhusu mzaliwa wa kwanza katika mstari wa 7 halimpi mtu ruhusa ya kumdhuru mtoto. Soma jibu katika mstari wa 8 kuhusu haki, rehema na kutembea kwa unyenyekevu pamoja na Mungu.",
  "السؤال عن الابن البكر في الآية ٧ لا يجيز لأحد إيذاء طفل. اقرأ جواب الآية ٨ عن العدل والرحمة والسير بتواضع مع الله.",
);
