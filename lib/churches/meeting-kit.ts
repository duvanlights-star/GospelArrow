import { meetingPath, studyPath } from "@/lib/discipleship/paths";
import { passages, sessionIds, sessions, type SessionId } from "@/lib/discipleship/sessions";
import { languages, localeIds, type GuideLanguage } from "@/lib/gospel/languages";

type Param = string | string[];
export type MeetingQuery = { session?: Param; host?: Param; guest?: Param };

const invitations = {
  en: [
    "Would your church or small group like to read the Bible with us for 45 minutes? We could agree on a time and choose a way to serve together. It’s fine to say no.",
    "Meeting plan in English",
  ],
  es: [
    "¿Le gustaría a tu iglesia o grupo pequeño leer la Biblia con nosotros durante 45 minutos? Podemos acordar una hora y elegir una forma de servir juntos. No hay ningún compromiso.",
    "Plan de la reunión en inglés",
  ],
  pt: [
    "Sua igreja ou seu pequeno grupo gostaria de ler a Bíblia conosco por 45 minutos? Podemos combinar um horário e escolher uma maneira de servir juntos. Fique à vontade para recusar.",
    "Plano do encontro em inglês",
  ],
  fr: [
    "Votre Église ou votre petit groupe aimerait-il lire la Bible avec nous pendant 45 minutes ? Nous pourrions convenir d’un horaire et choisir comment servir ensemble. Vous êtes libres de décliner.",
    "Programme de la rencontre en anglais",
  ],
  sw: [
    "Je, kanisa lenu au kikundi chenu kidogo kingependa kusoma Biblia pamoja nasi kwa dakika 45? Tunaweza kukubaliana kuhusu muda na kuchagua jinsi ya kuhudumu pamoja. Mna uhuru wa kukataa.",
    "Mpango wa mkutano kwa Kiingereza",
  ],
  ar: [
    "هل تودّ كنيستكم أو مجموعتكم الصغيرة قراءة الكتاب المقدس معنا لمدة ٤٥ دقيقة؟ يمكننا الاتفاق على موعد واختيار طريقة نخدم بها معًا. لا حرج في الاعتذار.",
    "خطة اللقاء بالإنجليزية",
  ],
} as const satisfies Record<GuideLanguage, readonly [string, string]>;

const preparation = [
  "Ask a leader you already know if their group would like to meet. Agree privately on a time, time zone and accessible meeting place or call.",
  "Choose one facilitator from each group. Share the guides, check access needs and arrange interpretation if helpful. Bring Bibles in the languages you’ll read.",
  "Follow both groups’ safeguarding procedures. People can listen or pass. Keep personal stories and prayer requests private and leave recording off.",
];

const followUp = "Within a week, the two facilitators can check in. What helped? What would you change? If both groups want to meet again, swap hosts.";

const jointPractice: Record<SessionId, string> = {
  follow: "Choose a day to read the scene again in both groups. Next time you meet, each group can offer one observation or question.",
  pray: "Choose a shared concern, such as neighbours who need food. Each group can pause at a meal this week to pray about it, without naming anyone.",
  serve: "Choose one practical task each group could offer in its own neighbourhood this week. Ask first and agree how to follow through if the offer is welcome.",
  witness: "Invite a volunteer from each group to practise asking and answering a question about hope. Swap roles, then name one way each person showed respect.",
};

function agenda(session: SessionId, passage: string) {
  return [
    { start: 0, end: 5, title: "Welcome each other", task: "The host introduces both groups and invites a word of greeting from each. Explain that listening quietly is welcome." },
    { start: 5, end: 15, title: "Read the passage", task: "Invite volunteers to read " + passage + " twice, once in each language if they differ. Pause to notice a word or phrase." },
    { start: 15, end: 30, title: "Hear both groups", task: "The guest facilitator asks the question below. Alternate between groups and allow time for interpretation.", prompt: "question" },
    { start: 30, end: 40, title: "Choose a shared practice", task: jointPractice[session], prompt: "practice" },
    { start: 40, end: 45, title: "Pray and plan a check-in", task: "Agree when the facilitators will reconnect. Invite someone to close with this prayer, or share a moment of silence.", prompt: "prayer" },
  ] as const;
}

function reading(language: GuideLanguage, session: SessionId, role: string, origin: string) {
  const { name, dir } = languages[language];
  const path = studyPath(language, session);
  return { language, name, dir, role, path, url: new URL(path, origin).href, ...sessions[language][session] };
}

export function meetingKit(query: MeetingQuery, site: string) {
  const origin = new URL(site).origin;
  const session = sessionIds.find(id => id === query.session) ?? "follow";
  const host = localeIds.find(id => id === query.host) ?? "en";
  const guest = localeIds.find(id => id === query.guest) ?? "es";
  const invalid = (query.session !== undefined && session !== query.session) ||
    (query.host !== undefined && host !== query.host) || (query.guest !== undefined && guest !== query.guest);
  const passage = passages[session];
  // Rebuild every link from public identifiers. Unrelated query parameters,
  // fragments and transient agenda checkmarks never enter a copy or export.
  const path = meetingPath(session, host, guest);
  const url = new URL(path, origin).href;
  const readings = host === guest
    ? [reading(host, session, "Both groups", origin)]
    : [reading(host, session, "Host", origin), reading(guest, session, "Guest", origin)];
  const guestGuide = readings[readings.length - 1];
  const [offer, planLabel] = invitations[guest];
  const invitation = [
    offer, "", guestGuide.title + " · " + guestGuide.reference, guestGuide.url, "", planLabel, url,
  ].join("\n");
  return {
    session, host, guest, invalid, passage, path, url, readings, invitation,
    title: sessions.en[session].title, summary: sessions.en[session].summary,
    preparation, agenda: agenda(session, passage), followUp,
    filename: "gospelarrow-meeting-" + session + "-" + host + "-" + guest + ".txt",
  };
}

export type MeetingKit = ReturnType<typeof meetingKit>;

export function meetingText(kit: MeetingKit) {
  const lines = [
    "GospelArrow · Church partnerships", kit.title + " · " + kit.passage, kit.url, "",
    kit.summary, "", "Before you meet", ...kit.preparation.map(line => "• " + line),
    "", "Study guides",
  ];
  for (const guide of kit.readings) {
    lines.push(guide.role + " · " + guide.name, guide.title + " · " + guide.reference, guide.url);
  }
  lines.push("", "45-minute agenda");
  for (const step of kit.agenda) {
    lines.push("", step.start + "–" + step.end + " min · " + step.title, step.task);
    if ("prompt" in step) {
      for (const guide of kit.readings) lines.push(guide.name, guide[step.prompt]);
    }
  }
  lines.push("", "After you meet", kit.followUp, "", "Invitation · " + languages[kit.guest].name, kit.invitation, "");
  return lines.join("\n").replace(/\r?\n/g, "\r\n");
}
