import type { GuideLanguage } from "@/lib/gospel/languages";

// Editorial notes for readers encountering a difficult line on its own.
// The keys are the full readings that contain the surrounding events.
export const careNotes: Partial<Record<string, string>> = {
  "Genesis 39:7–23": "Joseph refuses repeated sexual pressure from someone with power over him. The accusation that follows is false. Responsibility for coercion belongs to the person who uses it. You can skip this reading or turn to verse 21, where Joseph finds kindness in prison.",
  "Matthew 18:5–6": "Jesus welcomes a child and gives a severe warning about causing harm. The millstone is a warning, never an instruction to hurt yourself or anyone else. You can focus on the welcome in verse 5.",
  "Matthew 5:43–48": "In verse 43 Jesus repeats a saying His listeners have heard. He rejects the call to hate an enemy. In verse 44 He teaches love for enemies and prayer for those who mistreat us. Loving someone never requires staying in danger or resuming contact.",
  "Micah 6:6–8": "The speaker’s question about a firstborn child in verse 7 is part of a series of increasingly costly offers. It gives no permission to harm a child. Read the answer in verse 8 about justice, mercy and walking humbly with God.",
  "Genesis 22:1–18": "Genesis 22:1 introduces a test of Abraham. In verses 11–14 the angel stops him, Isaac is spared and a ram is offered in his place. This account gives no one permission to harm a child.",
  "2 Samuel 11–12": "These chapters describe an abuse of royal power, violence and the death of a child. In 2 Samuel 11:27 and 12:7–9, David is held responsible for his actions. Take a pause or choose another reading if you wish.",
  "Acts 2:32–41": "In Acts 2:36–39 Peter addresses the people listening to him and speaks of forgiveness. His words give no grounds for blaming Jewish people as a whole, then or now.",
  "1 Peter 4:8–11": "Read 1 Peter 4:8 alongside the welcome and mutual service in verses 9–11. Love never requires covering up harm or keeping someone from asking for help.",
};

// These notes travel with individual verses, including on the study desk.
// Keep this module independent of the full lesson and translation catalogues.
type Language = Exclude<GuideLanguage, "en">;
const guidance: Partial<Record<string, Record<Language, string>>> = {
  "Matthew 5:43–48": {
    es: "En el versículo 43 Jesús repite un dicho conocido y rechaza la idea de odiar al enemigo. En el 44 enseña a amar a los enemigos y a orar por quienes nos maltratan. Amar a alguien nunca exige seguir en peligro ni retomar el contacto.",
    pt: "No versículo 43, Jesus repete um ditado conhecido e rejeita a ideia de odiar o inimigo. No 44, ensina a amar os inimigos e a orar por quem nos maltrata. Amar alguém nunca exige permanecer em perigo ou retomar o contato.",
    fr: "Au verset 43, Jésus reprend une parole connue et rejette l’idée de haïr son ennemi. Au verset 44, il enseigne à aimer ses ennemis et à prier pour ceux qui nous maltraitent. Aimer quelqu’un n’oblige jamais à rester en danger ni à reprendre contact.",
    sw: "Katika mstari wa 43 Yesu anarudia usemi uliozoeleka na kukataa wazo la kumchukia adui. Katika mstari wa 44 anafundisha kuwapenda adui zetu na kuwaombea wanaotutendea vibaya. Kumpenda mtu hakukulazimishi kubaki hatarini au kuwasiliana naye tena.",
    ar: "في الآية ٤٣ يردّد يسوع قولًا سمعه الناس ويرفض فكرة كراهية العدو. وفي الآية ٤٤ يعلّمنا أن نحبّ أعداءنا ونصلّي لأجل من يسيئون إلينا. محبّة شخص لا تُلزمك بالبقاء في خطر أو باستئناف التواصل معه.",
  },
  "Matthew 18:5–6": {
    es: "Jesús habla de acoger a un niño y advierte con firmeza del peligro de hacer daño. La imagen de la piedra de molino nunca es una orden de lastimarte ni de lastimar a nadie. Puedes centrarte en la acogida del versículo 5.",
    pt: "Jesus fala de acolher uma criança e faz uma advertência séria sobre causar dano. A imagem da pedra de moinho nunca é uma ordem para ferir a si mesmo ou outra pessoa. Você pode se concentrar na acolhida do versículo 5.",
    fr: "Jésus parle de l’accueil d’un enfant et avertit de la gravité du mal qu’on peut faire. L’image de la meule ne demande jamais de se blesser ni de blesser quelqu’un. Vous pouvez vous arrêter sur l’accueil au verset 5.",
    sw: "Yesu anazungumzia kumpokea mtoto na kutoa onyo kali kuhusu kuwadhuru wengine. Mfano wa jiwe la kusagia si agizo la kujidhuru wala kumdhuru mwingine. Unaweza kutafakari ukaribisho katika mstari wa 5.",
    ar: "يتحدّث يسوع عن قبول طفل ويحذّر بشدّة من التسبّب بالأذى. صورة حجر الرحى ليست أمرًا بإيذاء نفسك أو أيّ شخص آخر. يمكنك التأمّل في معنى الترحيب في الآية ٥.",
  },
  "Genesis 39:7–23": {
    es: "José rechaza las repetidas presiones sexuales de una persona con poder sobre él. La acusación posterior es falsa. La responsabilidad de la coacción recae en quien la ejerce. Puedes omitir esta lectura o ir al versículo 21, donde José recibe bondad en la cárcel.",
    pt: "José resiste à pressão sexual repetida de alguém que tem poder sobre ele. A acusação que se segue é falsa. A responsabilidade pela coerção é de quem a exerce. Você pode pular esta leitura ou ir ao versículo 21, que mostra a bondade que José recebe na prisão.",
    fr: "Joseph résiste aux pressions sexuelles répétées d’une personne qui a autorité sur lui. L’accusation qui suit est fausse. La contrainte relève de la responsabilité de la personne qui l’exerce. Vous pouvez passer ce récit ou lire au verset 21 comment Joseph reçoit des marques de bonté en prison.",
    sw: "Yusufu anakataa shinikizo la mara kwa mara la kufanya ngono na mtu mwenye mamlaka juu yake. Shtaka linalofuata ni la uongo. Anayelazimisha ndiye mwenye hatia. Unaweza kuruka kifungu hiki au kusoma mstari wa 21, ambapo Yusufu anaonyeshwa fadhili gerezani.",
    ar: "يرفض يوسف ضغوطًا جنسية متكرّرة من امرأة لها سلطة عليه. والاتّهام الذي يلي ذلك كاذب. تقع مسؤولية الإكراه على من يمارسه. يمكنك تجاوز القراءة أو الانتقال إلى الآية ٢١ حيث يلقى يوسف لطفًا في السجن.",
  },
  "Genesis 22:1–18": {
    es: "El versículo 1 presenta una prueba para Abraham. En los versículos 11–14 el ángel lo detiene, Isaac queda a salvo y se ofrece un carnero en su lugar. El relato no autoriza a nadie a hacer daño a un niño.",
    pt: "O versículo 1 apresenta uma prova para Abraão. Nos versículos 11–14 o anjo o detém, Isaque é poupado e um carneiro é oferecido em seu lugar. Esse relato não autoriza ninguém a ferir uma criança.",
    fr: "Le verset 1 présente une épreuve pour Abraham. Aux versets 11 à 14, l’ange l’arrête, Isaac est épargné et un bélier est offert à sa place. Ce récit n’autorise personne à faire du mal à un enfant.",
    sw: "Mstari wa 1 unaeleza kwamba Ibrahimu anajaribiwa. Katika mistari ya 11 hadi 14 malaika anamzuia, Isaka anaokoka na kondoo dume anatolewa badala yake. Simulizi hili halimpi mtu ruhusa ya kumdhuru mtoto.",
    ar: "تقدّم الآية ١ ما يحدث بوصفه امتحانًا لإبراهيم. وفي الآيات من ١١ إلى ١٤ يوقفه الملاك وينجو إسحاق ويُقدَّم كبش بدلًا منه. لا تسمح هذه القصة لأحد بإيذاء طفل.",
  },
  "2 Samuel 11–12": {
    es: "Estos capítulos narran un abuso del poder real, violencia y la muerte de un niño. En 2 Samuel 11:27 y 12:7–9 se responsabiliza a David de sus actos. Puedes hacer una pausa o elegir otra lectura.",
    pt: "Estes capítulos relatam abuso do poder real, violência e a morte de uma criança. Em 2 Samuel 11:27 e 12:7–9, Davi é responsabilizado por seus atos. Você pode fazer uma pausa ou escolher outra leitura.",
    fr: "Ces chapitres évoquent un abus du pouvoir royal, la violence et la mort d’un enfant. En 2 Samuel 11:27 et 12:7–9, David est tenu responsable de ses actes. Vous pouvez faire une pause ou choisir une autre lecture.",
    sw: "Sura hizi zinasimulia matumizi mabaya ya mamlaka ya kifalme, ukatili na kifo cha mtoto. Katika 2 Samweli 11:27 na 12:7–9 Daudi anawajibishwa kwa matendo yake. Unaweza kupumzika au kuchagua kifungu kingine.",
    ar: "يروي هذان الإصحاحان إساءة استعمال سلطة الملك والعنف وموت طفل. يُحاسَب داود على أفعاله في سفر صموئيل الثاني، الإصحاح ١١ الآية ٢٧، والإصحاح ١٢ الآيات من ٧ إلى ٩. يمكنك التوقّف قليلًا أو اختيار قراءة أخرى.",
  },
  "Micah 6:6–8": {
    es: "La pregunta sobre el primogénito en el versículo 7 no autoriza a hacer daño a un niño. Lee la respuesta del versículo 8 sobre la justicia, la misericordia y la humildad ante Dios.",
    pt: "A pergunta sobre o primogênito no versículo 7 não autoriza ninguém a ferir uma criança. Leia a resposta do versículo 8 sobre justiça, misericórdia e humildade diante de Deus.",
    fr: "La question sur le premier-né au verset 7 n’autorise personne à faire du mal à un enfant. Lisez la réponse du verset 8 sur la justice, la bonté et l’humilité devant Dieu.",
    sw: "Swali kuhusu mzaliwa wa kwanza katika mstari wa 7 halimpi mtu ruhusa ya kumdhuru mtoto. Soma jibu katika mstari wa 8 kuhusu haki, rehema na kutembea kwa unyenyekevu pamoja na Mungu.",
    ar: "السؤال عن الابن البكر في الآية ٧ لا يجيز لأحد إيذاء طفل. اقرأ جواب الآية ٨ عن العدل والرحمة والسير بتواضع مع الله.",
  },
  "Acts 2:32–41": {
    es: "En Hechos 2:36–39, Pedro se dirige a quienes lo escuchan y habla del perdón. Sus palabras no justifican culpar al pueblo judío en su conjunto, ni entonces ni ahora.",
    pt: "Em Atos 2:36–39, Pedro se dirige às pessoas que o ouvem e fala de perdão. Suas palavras não justificam culpar o povo judeu como um todo, nem naquela época nem hoje.",
    fr: "En Actes 2:36–39, Pierre s’adresse aux personnes qui l’écoutent et parle du pardon. Ses paroles ne justifient aucune accusation collective contre le peuple juif, ni à l’époque ni aujourd’hui.",
    sw: "Katika Matendo ya Mitume 2:36–39, Petro anazungumza na watu wanaomsikiliza na anataja msamaha. Maneno yake hayatoi sababu ya kuwalaumu Wayahudi wote kwa pamoja, wakati huo au leo.",
    ar: "في سفر أعمال الرسل، الإصحاح الثاني، من الآية ٣٦ إلى الآية ٣٩، يخاطب بطرس من يسمعونه ويتحدّث عن المغفرة. كلامه لا يبرّر إلقاء اللوم على اليهود جميعًا، لا في ذلك الوقت ولا اليوم.",
  },
  "1 Peter 4:8–11": {
    es: "Lee 1 Pedro 4:8 junto con los versículos 9–11, que hablan de la hospitalidad y el servicio mutuo. El amor nunca exige ocultar el daño causado ni impedir que alguien pida ayuda.",
    pt: "Leia 1 Pedro 4:8 junto com os versículos 9–11, que falam de hospitalidade e serviço mútuo. O amor nunca exige encobrir o mal causado ou impedir que alguém peça ajuda.",
    fr: "Lisez 1 Pierre 4:8 à la lumière des versets 9 à 11, qui parlent d’hospitalité et de service mutuel. L’amour n’exige jamais de dissimuler le mal commis ni d’empêcher quelqu’un de demander de l’aide.",
    sw: "Soma 1 Petro 4:8 pamoja na mistari ya 9 hadi 11 kuhusu ukarimu na kutumikiana. Upendo haudai kamwe kuficha madhara yaliyosababishwa au kumzuia mtu kuomba msaada.",
    ar: "اقرأ الآية ٨ من الإصحاح الرابع في رسالة بطرس الأولى مع الآيات من ٩ إلى ١١ عن الضيافة وخدمة بعضنا بعضًا. المحبّة لا تتطلّب أبدًا التستّر على الأذى أو منع أحد من طلب المساعدة.",
  },
};

export function translatedCare(passage: string, language: GuideLanguage = "en"): string | undefined {
  if (!Object.hasOwn(careNotes, passage)) return;
  return language === "en" ? careNotes[passage] : guidance[passage]?.[language] ?? careNotes[passage];
}

// Keep the same editorial context when a single verse is separated from its
// reading in a search result or study sheet. Match numbered books exactly.
export function careForVerse(reference: string, language: GuideLanguage = "en") {
  const [chapter, number] = reference.split(":");
  if (/^2 Samuel 1[12]$/.test(chapter)) return translatedCare("2 Samuel 11–12", language);
  for (const passage of Object.keys(careNotes)) {
    const [bookChapter, range] = passage.split(":");
    if (!range || chapter !== bookChapter) continue;
    const [first, last] = range.split("–").map(Number);
    if (Number(number) >= first && Number(number) <= last) return translatedCare(passage, language);
  }
}
