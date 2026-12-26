import test from "node:test";
import { loadModule, moduleUrl } from "./load-module.mjs";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import assert from "node:assert/strict";

const baseUrl = process.env.GOSPEL_ARROW_BASE_URL ?? "http://localhost:3000";
const routes = [
  ["/talents", "Talents"],
  ["/testimonies", "Testimonies"],
  ["/community", "Fellowship Chat"],
  ["/news", "Christian News"],
  ["/posting-guide", "GospelArrow posting guide"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms of use"],
  ["/robots.txt", "User-agent"],
  ["/sitemap.xml", "urlset"],
];

async function publicContent(path) {
  const response = await fetch(new URL(path, baseUrl));
  assert.equal(response.ok, true, `${path} returned ${response.status}`);
  // Match server-rendered elements, not the serialized React payload.
  return (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

for (const [path, expectedText] of routes) {
  test(`${path} responds with expected public content`, async () => {
    const body = await publicContent(path);
    assert.ok(new RegExp(expectedText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(body), `Missing content on ${path}`);
  });
}

test("home offers a direct route to the Gospel lesson", async () => {
  const home = await publicContent("/");
  assert.ok(!/<button\b[^>]*aria-label="Notifications/i.test(home), "Guest should not have a notification menu");
  assert.ok(/<h1\b/i.test(home), "Missing home page heading");
  assert.ok(/<a\b[^>]*\bhref="\/learn\?lesson=gospel#lesson"/.test(home), "Missing direct Gospel lesson link");
});

test("help and privacy link to real actions without requiring a public address", async () => {
  const [contact, privacy, faq] = await Promise.all(["/contact", "/privacy", "/faq"].map(publicContent));
  for (const href of ["/faq#sign-in", "/my-submissions", "/community-guidelines", "/profile", "/privacy"]) {
    assert.ok(contact.includes('href="' + href + '"'), "Missing help option " + href);
  }
  assert.ok(faq.includes('id="sign-in"') && faq.includes('id="fellowship-chat"'));
  assert.ok(privacy.includes('href="/profile"') && privacy.includes("Data retention"));
  for (const body of [contact, privacy]) {
    assert.ok(!body.includes('href="mailto:"') && !body.includes("email above"));
    assert.ok(!/<input\b[^>]*(?:birth|autocomplete="bday)/i.test(body));
  }
});

test("the Community Forum only advertises configured external rooms", async () => {
  const body = await publicContent("/community");
  assert.ok(body.includes("Fellowship Chat") && body.includes('href="/faq#fellowship-chat"'));
  assert.ok(!/No gathering announced yet|your-invite-code|not configured/i.test(body));
  if (!/href="https:\/\/discord(?:\.gg\/|\.com\/)/.test(body)) {
    assert.ok(!/Voice rooms|Topic channels|Join Discord/i.test(body));
  }
});

test("community chat stays on GospelArrow without an embedded third-party chat", async () => {
  const response = await fetch(new URL("/community", baseUrl));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Fellowship Chat/);
  assert.doesNotMatch(html, /<iframe\b|<widgetbot\b|widgetbot\.io/i);
  const policy = response.headers.get("content-security-policy");
  assert.match(policy, /frame-src 'self' https:\/\/www\.youtube-nocookie\.com/);
  assert.doesNotMatch(policy, /widgetbot/i);
});

test("Talent Rise still serves its standalone page and every referenced local asset", async () => {
  const page = await fetch(new URL("/talent", baseUrl));
  assert.equal(page.status, 200);
  const url = new URL(page.url);
  assert.equal(url.pathname, "/talent/index.html");
  const html = await page.text();
  assert.match(html, /Talent Rise/);
  const assets = new Set([...html.matchAll(/<(?:script|img|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(match => match[1]));
  assert.ok(assets.has("app.js") && assets.has("styles.css"));
  for (const asset of assets) {
    const target = new URL(asset, url);
    assert.equal(target.origin, url.origin);
    const res = await fetch(target, { redirect: "error" });
    assert.equal(res.status, 200, asset);
    assert.doesNotMatch(res.headers.get("content-type") ?? "", /text\/html/);
    assert.ok((await res.arrayBuffer()).byteLength > 0, asset);
  }
});

test("News has one main heading and story-specific publisher links", async () => {
  const html = await publicContent("/news");
  assert.equal((html.match(/<h1\b/gi) ?? []).length, 1);
  assert.ok(/<h1[^>]*>Christian News Feed<\/h1>/.test(html));
  for (const [, card] of html.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)) {
    if (!card.includes("Original reporting")) continue;
    const headline = card.match(/<h3\b[^>]*>([^<]+)<\/h3>/)?.[1];
    const label = card.match(/aria-label="(Original reporting[^"]+)"/)?.[1];
    assert.ok(headline && label?.includes(headline), "Publisher link must identify the headline");
  }
});

// The section and chapter navigations can both link to the current lesson.
// Check the chapter selection itself even when an editor has archived a lesson.
function chapterLinks(html) {
  const nav = html.match(/<nav\b[^>]*aria-label="Good News chapters"[^>]*>[\s\S]*?<\/nav>/i)?.[0];
  return nav?.match(/<a\b[^>]*>/gi) ?? [];
}

test("Learn renders published chapters and honours direct links before hydration", async () => {
  const learn = await publicContent("/learn");
  assert.ok(/<h1\b/i.test(learn), "Missing Learn page heading");
  const chapters = chapterLinks(learn);
  if (!chapters.length) {
    assert.ok(/role="status"[^>]*>[^<]*lessons/i.test(learn), "Missing chapters or empty state");
    return;
  }
  assert.equal(chapters.filter(link => link.includes('aria-current="page"')).length, 1);
  for (const link of chapters.slice(0, 6)) {
    const path = link.match(/\bhref="(\/learn\?lesson=[a-z0-9-]+)"/)?.[1];
    assert.ok(path, "Missing lesson URL");
    const reading = await publicContent(path);
    const current = chapterLinks(reading).filter(item => item.includes('aria-current="page"'));
    assert.equal(current.length, 1, `Expected one selected chapter on ${path}`);
    assert.ok(current[0].includes(`href="${path}"`), `Wrong selected chapter on ${path}`);
    // Custom lessons need not include an excerpt. Each quoted verse should
    // have a link to the same full passage in the named translation.
    for (const [, citation] of reading.matchAll(/<blockquote\b[^>]*\bcite="([^"]+)"/gi)) {
      const source = new URL(citation.replaceAll("&amp;", "&"));
      assert.equal(source.origin, "https://www.biblegateway.com");
      assert.equal(source.searchParams.get("version"), "WEB");
      assert.ok(reading.includes(`href="${citation}"`), `Missing reading link for ${citation}`);
    }
  }
});

for (const section of ["figures", "messengers"]) {
  const path = `/learn?section=${section}`;
  test(`${path} marks the requested gallery as current`, async () => {
    const body = await publicContent(path);
    assert.ok(/<h1\b/i.test(body), `Missing heading for ${section}`);
    if (section === "figures") {
      assert.ok(!body.includes('aria-label="Read about Abrahame"'), "Abraham’s name is misspelled");
    }
    const links = body.match(/<a\b[^>]*>/gi) ?? [];
    assert.ok(links.some(link => link.includes(`href="${path}"`) && link.includes('aria-current="page"')),
      `No current link for ${path}`);
  });
}

test("the sitemap contains well-formed XML and usable plan links", async () => {
  const sitemap = await publicContent("/sitemap.xml");
  assert.equal(XMLValidator.validate(sitemap), true);
  const links = new XMLParser().parse(sitemap).urlset.url.map(item => new URL(item.loc));
  for (const slug of ["meet-jesus", "follow-jesus"]) {
    assert.ok(links.some(link => link.pathname === "/learn" && link.searchParams.get("section") === "plans"
      && link.searchParams.get("plan") === slug && link.searchParams.get("day") === "1"), "Unusable plan URL " + slug);
  }
});

test("the homepage and daily devotional share a date and a verse", async () => {
  const [home, daily] = await Promise.all([publicContent("/"), publicContent("/learn?section=daily")]);
  assert.ok(home.includes('href="/learn?section=daily"'));
  const time = daily.match(/<time datetime="(\d{4}-\d\d-\d\d)"/i)?.[1];
  const verse = daily.match(/<blockquote\b[^>]*>([^<]+)<\/blockquote>/)?.[1];
  assert.ok(time && home.includes(time), "Missing or inconsistent date");
  assert.ok(verse && home.includes(verse), "Today's verse should match the homepage");
  for (const text of ["Reflection", "Put it into practice", "A prayer", "World English Bible", "<summary", "<sup"]) {
    assert.ok(daily.includes(text), "Missing devotional element " + text);
  }
});

test("plan links and reading navigation work from the first day through the last", async () => {
  const plans = await publicContent("/learn?section=plans");
  for (const [slug, days] of [["meet-jesus", 7], ["follow-jesus", 30]]) {
    const route = "/learn?section=plans&plan=" + slug + "&day=";
    const dayLinks = Array.from({ length: days }, (_, i) => (route + (i + 1)).replaceAll("&", "&amp;"));
    for (const href of dayLinks) assert.ok(plans.includes('href="' + href + '"'), "Missing plan day " + href);
    for (const n of [1, 2, days]) {
      const reading = await publicContent(route + n);
      assert.ok(reading.includes('aria-current="page"') && reading.includes("Put it into practice"));
      assert.ok(reading.includes("<summary") && reading.includes("<sup"), "Missing full passage");
      const nav = reading.match(/<nav aria-label="Previous and next readings"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
      assert.ok(nav, "Missing plan navigation");
      assert.equal(nav.includes('rel="prev"'), n > 1);
      assert.equal(nav.includes('rel="next"'), n < days);
      if (n > 1) assert.ok(nav.includes(dayLinks[n - 2]));
      if (n < days) assert.ok(nav.includes(dayLinks[n]));
      if (n === 7 && slug === "meet-jesus") assert.ok(nav.includes("follow-jesus&amp;day=8"));
    }
  }
  for (const tail of ["plan=missing", "plan=meet-jesus&day=8", "plan=follow-jesus&day=1&day=2"]) {
    const body = await publicContent("/learn?section=plans&" + tail);
    assert.ok(body.includes("That reading is unavailable") && body.includes("Start ") && body.includes("Meet Jesus"));
  }
});

test("the expanded Bible library serves the New Testament illustrations", async () => {
  const response = await fetch(new URL("/new-testament.webp", baseUrl));
  assert.equal(response.status, 200);
  assert.ok(response.headers.get("content-type")?.startsWith("image/webp"));
  assert.equal(Buffer.from(await response.arrayBuffer()).toString("ascii", 8, 12), "WEBP");
});

test("public pages include launch security headers", async () => {
  const response = await fetch(new URL("/", baseUrl));
  const csp = response.headers.get("content-security-policy") ?? "";
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /base-uri 'none'/);
  assert.ok(!csp.includes("*.supabase.co"));
  assert.match(csp, /connect-src 'self' https:\/\/[a-z0-9-]+\.supabase\.co wss:\/\/[a-z0-9-]+\.supabase\.co/);
  assert.equal(response.headers.get("x-permitted-cross-domain-policies"), "none");
  if (new URL(baseUrl).protocol === "https:") assert.match(response.headers.get("strict-transport-security") ?? "", /max-age=[1-9]/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.match(response.headers.get("permissions-policy") ?? "", /camera=\(\)/);
});

test("library links, privacy and sign-in return paths are available before hydration", async () => {
  const [home, library, login, privacy, help, sitemap] = await Promise.all([
    "/", "/learn?section=library", "/login?next=%2Flearn%3Fsection%3Dlibrary", "/privacy", "/faq", "/sitemap.xml",
  ].map(publicContent));
  for (const page of [home, privacy, help, login]) assert.ok(page.includes('href="/learn?section=library"'));
  assert.ok(/<h1\b[^>]*>My library<\/h1>/.test(library));
  assert.ok(/<meta[^>]+name="robots"[^>]+noindex/.test(library));
  assert.ok(!sitemap.includes("section=library"));
  assert.ok(library.includes("Loading library") && !library.includes("Completed readings ("));
  assert.ok(privacy.includes("Guest choices are not copied"));
  assert.ok(login.includes("Sign in to your reading library"));
});

test("a devotional opens its exact discussion without publishing or exposing private choices", async () => {
  const path = "/learn?section=plans&plan=meet-jesus&day=1";
  const reading = await publicContent(path);
  const target = reading.match(/href="(\/community\?discuss=devotion%3A[a-z0-9-]+)"/i)?.[1];
  assert.ok(target, "Expected permanent reading link");
  assert.ok(reading.includes('aria-label="Reading controls"') && reading.includes("Mark complete"));
  assert.ok(reading.includes("Larger text") && reading.includes("Opening chat shares nothing"));
  const [chat, fallback, login] = await Promise.all([
    target, "/community?discuss=lesson%3Ano-such-chapter", "/login?next=" + encodeURIComponent(decodeURIComponent(target)),
  ].map(publicContent));
  const prompt = chat.match(/<p\b[^>]*id="discussion-question"[^>]*>([^<]+)<\/p>/)?.[1];
  assert.ok(prompt && reading.includes(prompt), "The question should match the reading");
  assert.ok(chat.includes("A question for Fellowship Chat") && !chat.includes("Use question"));
  assert.ok(fallback.includes("That reading is unavailable") && fallback.includes("Today’s question"));
  assert.ok(login.includes("Sign in to join Fellowship Chat") && login.includes(decodeURIComponent(target)));
});

const { quizzes, challenges } = await loadModule("../lib/learn/practice.ts");
const { readingPlans } = await loadModule("../lib/learn/devotions.ts");
const sourceDays = readingPlans.find(plan => plan.slug === "follow-jesus").days;
const visible = html => html.replace(/<!--.*?-->/g, "").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

test("the homepage, Discover, and the sitemap lead to both activities", async () => {
  const [home, discover, sitemap] = await Promise.all(["/", "/discover", "/sitemap.xml"].map(publicContent));
  for (const page of [home, discover]) {
    for (const path of ["/community", "/learn?section=quizzes", "/learn?section=challenges"]) {
      assert.ok(page.includes('href="' + path + '"'), "Missing activity link " + path);
    }
  }
  const links = new XMLParser().parse(sitemap).urlset.url.map(item => new URL(item.loc).search);
  for (const { slug } of quizzes) assert.ok(links.includes("?section=quizzes&quiz=" + slug));
  for (const { slug } of challenges) assert.ok(links.includes("?section=challenges&challenge=" + slug));
});

test("each quiz opens with one question, three choices and a readable passage", async () => {
  const list = visible(await publicContent("/learn?section=quizzes"));
  for (const { slug, title, questions } of quizzes) {
    const path = "/learn?section=quizzes&quiz=" + slug;
    assert.ok(list.includes('href="' + path + '"') && list.includes(title));
    const page = visible(await publicContent(path));
    const question = questions[0];
    const day = sourceDays.find(day => day.slug === question.devotion);
    for (const expected of [title, "Question 1 of 5", day.passage, question.question, ...question.choices, "Copy quiz link"]) {
      assert.ok(page.includes(expected), "Missing " + expected + " on " + path);
    }
    assert.equal((page.match(/type="radio"/g) ?? []).length, 3);
    assert.ok(!page.includes(question.explanation) && !page.includes("Mark quiz complete"));
  }
});

test("all challenge steps match their reading, prayer, practice and discussion", async () => {
  const list = visible(await publicContent("/learn?section=challenges"));
  for (const { slug, title, steps } of challenges) {
    const start = "/learn?section=challenges&challenge=" + slug;
    assert.ok(list.includes('href="' + start + '&step=1"') && list.includes(title));
    for (const [i, step] of steps.entries()) {
      const path = i === 0 ? start : start + "&step=" + (i + 1);
      const page = visible(await publicContent(path));
      const day = sourceDays.find(day => day.slug === step.devotion);
      for (const expected of [title, step.title, step.practice, day.prayer, day.passage, "Mark step complete", "Copy challenge link",
        "Step " + (i + 1) + " of 5", "/community?discuss=devotion%3A" + day.slug, "/learn?section=quizzes&quiz=" + slug]) {
        assert.ok(page.includes(expected), "Missing " + expected + " on " + path);
      }
      assert.equal((page.match(/aria-current="step"/g) ?? []).length, 1);
    }
  }
});

test("unknown topics, duplicate selections and invalid steps offer safe routes back", async () => {
  for (const query of ["quiz=unknown", "quiz=meeting-jesus&quiz=meeting-jesus"]) {
    const html = visible(await publicContent("/learn?section=quizzes&" + query));
    assert.ok(html.includes("That quiz is unavailable") && html.includes("Start quiz"));
  }
  for (const query of ["challenge=unknown", "challenge=meeting-jesus&step=6", "challenge=meeting-jesus&step=1&step=2"]) {
    const html = visible(await publicContent("/learn?section=challenges&" + query));
    assert.ok(html.includes("That challenge step is unavailable") && html.includes("Start challenge"));
  }
});

test("public prayer and encouragement invitations open the correct question without sending", async () => {
  for (const [id, text] of [["prayer", "How could we pray this week"], ["encouragement", "What small act of kindness"]]) {
    const page = visible(await publicContent("/community?starter=" + id));
    assert.ok(page.includes(text) && page.includes("Copy invite link"));
    assert.ok(!page.includes("Use question") && !page.includes('id="fellowship-message"'));
  }
});

const { journeys } = await loadModule("../lib/learn/journeys.ts");
const { prayerSchedule, eventOccurrence } = await loadModule("../lib/community/events.ts");

test("home, Discover, Community and sitemap expose Phase 6, without indexing private data", async () => {
  const links = ["/community/groups", "/community/events", "/learn/journeys"];
  for (const page of ["/", "/community", "/discover"]) {
    const html = await publicContent(page);
    for (const target of links) assert.ok(html.includes('href="' + target + '"'), page + " missing " + target);
  }
  const sitemap = await publicContent("/sitemap.xml");
  const urls = new XMLParser().parse(sitemap).urlset.url.map(item => new URL(item.loc));
  const paths = urls.map(url => url.pathname + url.search);
  for (const path of links) assert.ok(paths.includes(path));
  for (const { group } of prayerSchedule) {
    assert.ok(paths.includes("/community/groups?group=" + group));
    assert.ok(paths.includes("/learn/journeys?journey=" + group));
  }
  assert.ok(!paths.some(path => path.includes("event=") || path.includes("stage=") || path.includes("reply_to")));
});

test("prayer group previews offer Scripture and a weekly date while keeping chat and membership private", async () => {
  const directory = visible(await publicContent("/community/groups"));
  for (const { group, title, passage } of prayerSchedule) {
    const path = "/community/groups?group=" + group;
    assert.ok(directory.includes(title) && directory.includes('href="' + path + '"'));
    const html = visible(await publicContent(path));
    for (const expected of [title, passage, "World English Bible", "Copy group link", "Community guidelines",
      "/learn/journeys?journey=" + group, "/community/events?event=" + group + "&date="]) {
      assert.ok(html.includes(expected), group + " is missing " + expected);
    }
    assert.ok(!/Confirm leave|Leave group|Message for |<textarea|author_id|reply_to/.test(html));
    const login = visible(await publicContent("/login?next=" + encodeURIComponent(path)));
    assert.ok(login.includes("Sign in to visit a prayer group") && login.includes('href="' + path + '"'));
  }
});

test("each prayer time has a matching 15-minute calendar download and datelink", async () => {
  const html = visible(await publicContent("/community/events"));
  const files = [...html.matchAll(/href="data:text\/calendar;charset=utf-8,([^"]+)"/g)];
  assert.equal(files.length, 3);
  const seen = new Set();
  for (const [, value] of files) {
    const ics = decodeURIComponent(value).replaceAll("\r\n ", "");
    assert.ok(ics.startsWith("BEGIN:VCALENDAR") && ics.endsWith("END:VCALENDAR\r\n"));
    const url = new URL(ics.match(/\r\nURL:([^\r\n]+)/)[1]);
    const event = eventOccurrence(url.searchParams.get("event"), url.searchParams.get("date"));
    assert.ok(event && event.path === url.pathname + url.search);
    assert.ok(!url.hash && !url.username && !url.password);
    seen.add(event.group);
    const fmt = time => time.slice(0, 19).replace(/[-:]/g, "") + "Z";
    assert.ok(ics.includes("DTSTART:" + fmt(event.startsAt)) && ics.includes("DTEND:" + fmt(event.endsAt)));
    assert.equal(Date.parse(event.endsAt) - Date.parse(event.startsAt), 900000);
    const invited = visible(await publicContent(event.path));
    for (const text of ["Your invitation", event.title, event.passage, event.read, event.pray, event.respond,
      "/community/groups?group=" + event.group, "Copy invite"]) assert.ok(invited.includes(text), "Missing " + text);
  }
  assert.equal(seen.size, prayerSchedule.length);
});

test("all journey stages carry the intended reading, practice, prayer and group discussion", async () => {
  const catalogue = visible(await publicContent("/learn/journeys"));
  for (const journey of journeys) {
    const base = "/learn/journeys?journey=" + journey.slug;
    assert.ok(catalogue.includes(journey.title) && catalogue.includes('href="' + base + '&stage=1"'));
    for (const [i, stage] of journey.stages.entries()) {
      const path = i === 0 ? base : base + "&stage=" + (i + 1);
      const html = visible(await publicContent(path));
      const day = sourceDays.find(day => day.slug === stage.devotion);
      for (const text of [journey.title, stage.title, stage.reflection, stage.practice, stage.prayer,
        day.passage, "Mark complete", "Copy journey link", "/community?discuss=devotion%3A" + day.slug,
        "/community/groups?group=" + journey.slug]) assert.ok(html.includes(text), path + " missing " + text);
      assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1);
    }
  }
});

test("invalid rooms, stages and calendar invitations recover with a public alternative", async () => {
  for (const [path, expected] of [
    ["/community/groups?group=unknown", "That prayer group is unavailable"],
    ["/community/groups?group=peace&group=peace", "That prayer group is unavailable"],
    ["/learn/journeys?journey=peace&stage=6", "That journey or stage is unavailable"],
    ["/learn/journeys?journey=gratitude&stage=2&stage=3", "That journey or stage is unavailable"],
    ["/community/events?event=peace&date=2026-02-31", "That invitation doesn’t match"],
    ["/community/events?event=peace&date=2024-01-02", "This prayer time has ended"],
  ]) {
    const html = visible(await publicContent(path));
    assert.ok(html.includes(expected), "Missing fallback on " + path);
    assert.ok(!html.includes("<textarea"));
  }
});

const { studies } = await loadModule("../lib/community/studies.ts");
const { outreachActions } = await loadModule("../lib/community/outreach.ts");
const devotionsUrl = await moduleUrl("../lib/learn/devotions.ts");
const { encouragements } = await loadModule("../lib/learn/encouragement.ts", {
  "@/lib/learn/devotions": devotionsUrl,
  "@/lib/learn/reading-schedule": await moduleUrl("../lib/learn/reading-schedule.ts", { "@/lib/learn/devotions": devotionsUrl }),
});

test("Phase 7 discovery, private pages and public sitemap destinations", async () => {
  const links = ["/community/studies", "/community/outreach", "/journal"];
  for (const page of ["/", "/community", "/discover"]) {
    const html = await publicContent(page);
    for (const target of links) assert.ok(html.includes('href="' + target + '"'), page + " missing " + target);
    if (page === "/discover") for (const target of ["/learn/achievements", "/learn/encouragement"]) assert.ok(html.includes('href="' + target + '"'));
    if (page === "/") {
      const reading = html.match(/href="\/learn\/encouragement\?reading=([\w-]+)"/)?.[1];
      assert.ok(reading && visible(html).includes(encouragements[reading].message));
      const day = sourceDays.find(day => day.slug === reading);
      const reference = day.passage.split(":")[0] + ":" + day.verse + (day.endVerse && day.endVerse !== day.verse ? "–" + day.endVerse : "");
      assert.ok(visible(html).includes(">" + reference + "</span>"), reference);
    }
  }
  const sitemap = new XMLParser().parse(await publicContent("/sitemap.xml"));
  const paths = sitemap.urlset.url.map(item => new URL(item.loc)).map(url => url.pathname + url.search);
  for (const target of ["/learn/encouragement", ...links.slice(0,2),
    ...studies.map(item => "/community/studies?group=" + item.slug),
    ...outreachActions.map(item => "/community/outreach?action=" + item.slug)]) assert.ok(paths.includes(target), target);
  for (const [path, title] of [["/journal","Prayer journal"], ["/learn/achievements","My achievements"]]) {
    const html = await publicContent(path);
    assert.ok(!paths.some(item => item.startsWith(path)));
    assert.ok(html.includes(title) && /name="robots" content="noindex/.test(html), path);
    assert.doesNotMatch(html, /of 8 earned|Your prayers|prayer_entries/);
  }
  for (const [path, title] of [["/journal", "Sign in to your prayer journal"], ["/community/studies?group=mark&session=3", "Sign in to visit a Bible study group"]]) {
    const page = visible(await publicContent("/login?next=" + encodeURIComponent(path)));
    assert.ok(page.includes(title) && page.includes('href="' + path + '"'), path);
  }
});

test("all 30 encouragement links preserve their reading, prayer, practice and clean journal link", async () => {
  for (let i=0; i<sourceDays.length; i+=3) {
    await Promise.all(sourceDays.slice(i,i+3).map(async day => {
      const path = "/learn/encouragement?reading=" + day.slug;
      const item = encouragements[day.slug];
      const page = visible(await publicContent(path));
      for (const text of [item.title, item.message, item.prayer, item.practice, day.passage, "World English Bible", "Copy encouragement link", 'href="/journal"'])
        assert.ok(page.includes(text), path + " missing " + text);
      assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
    }));
  }
});

test("each of nine study sessions shows Scripture and the right discussion without exposing chat", async () => {
  const directory = visible(await publicContent("/community/studies"));
  for (const group of studies) {
    assert.ok(directory.includes(group.title));
    for (const [i,session] of group.sessions.entries()) {
      const day = sourceDays.find(day => day.slug === session.devotion);
      const path = "/community/studies?group=" + group.slug + "&session=" + (i+1);
      const page = visible(await publicContent(path));
      for (const text of [session.title, session.observe, session.reflection, session.question, session.practice, session.prayer,
        day.passage, "World English Bible", "Copy session link", "Study with the group", "Mark complete"])
        assert.ok(page.includes(text), path + " missing " + text);
      assert.doesNotMatch(page, /<textarea|Leave group/);
      assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
    }
  }
});

test("all outreach guides link to Scripture and provide independent saving and completion", async () => {
  const directory = visible(await publicContent("/community/outreach"));
  for (const item of outreachActions) {
    const path = "/community/outreach?action=" + item.slug;
    assert.ok(directory.includes('href="' + path + '"') && directory.includes(item.title));
    const page = visible(await publicContent(path));
    for (const text of [item.title, item.passage, "World English Bible", "Save action", "Mark done", "Copy invitation", "Give it a try"])
      assert.ok(page.includes(text), path + " missing " + text);
    assert.equal((page.match(/<h1\b/g) ?? []).length, 1);
  }
});

test("invalid and duplicate Phase 7 selections fall back with visible guidance", async () => {
  for (const [path, text] of [
    ["/community/studies?group=mark&session=4", "That session is unavailable"],
    ["/community/studies?group=mark&session=2&session=1", "That session is unavailable"],
    ["/community/outreach?action=listen&action=make-room", "That action is unavailable"],
    ["/learn/encouragement?reading=unknown", "That reading is unavailable"],
  ]) assert.ok(visible(await publicContent(path)).includes(text), path);
});

const { weeks, weekSelection } = await loadModule("../lib/learn/weeks.ts");
const { discussionQuestions } = await loadModule("../lib/learn/guidance.ts");

test("weekly guide and community participation are discoverable without exposing a visitor’s history", async () => {
  const before = weekSelection().week;
  const [home, community, discover, week, sitemap] = await Promise.all(["/","/community","/discover","/learn/week","/sitemap.xml"].map(publicContent));
  const now = weekSelection().week;
  for (const html of [home, community, discover]) {
    assert.ok(html.includes('href="/learn/week"') && html.includes('href="/community/encourage"'));
    assert.doesNotMatch(html, /Pick up where you left off|Guide saved · Remove|Resume practice/);
  }
  assert.ok([before,now].some(item => visible(home).includes(item.title)));
  assert.ok([before,now].some(item => visible(week).includes(item.intro)));
  assert.ok(week.includes("Weekly reading reminder") && week.includes("Your calendar controls alerts") && !week.includes("Download .ics"));
  const locations = new XMLParser().parse(sitemap).urlset.url.map(item => new URL(item.loc)).map(url => url.pathname + url.search);
  assert.ok(locations.includes("/community/encourage") && locations.includes("/learn/week"));
  for (const item of weeks) {
    const path = "/learn/week?guide=" + item.slug;
    assert.ok(locations.includes(path) && week.includes('href="' + path + '"'), path);
  }
});

test("all twelve weekly guides include the right passage, three practices and matching group question", async () => {
  for (const week of weeks) {
    const path = "/learn/week?guide=" + week.slug;
    const day = sourceDays.find(day => day.slug === week.devotion);
    const html = visible(await publicContent(path));
    const question = discussionQuestions["devotion:" + day.slug] ?? discussionQuestions[day.slug];
    for (const text of [week.title, week.intro, week.prayer, day.passage, question, "World English Bible", "Save guide",
      "Copy guide link", 'id="guide-text"', 'href="/journal"', 'href="/community/encourage"',
      'href="/community?discuss=devotion%3A' + day.slug + '"']) {
      assert.ok(text && html.includes(text), path + " missing " + text);
    }
    for (const [index,step] of week.steps.entries()) {
      const n = index + 1;
      for (const text of [step.title,step.practice,'id="practice-' + n + '"',"Mark practice " + n + " complete"])
        assert.ok(html.includes(text), path + " missing " + text);
    }
    assert.equal((html.match(/<h1\b/g) ?? []).length,1);
    assert.ok(!html.includes("That guide is unavailable"));
  }
});

test("invalid guide URLs recover and sign-in retains the right guide", async () => {
  for (const query of ["guide=bad","guide=still-waters&guide=come-and-see","guide="]) {
    const html = await publicContent("/learn/week?" + query);
    assert.ok(html.includes("That guide is unavailable") && html.includes("Weekly reading reminder"));
    assert.match(html,/name="robots" content="noindex/);
  }
  const path = "/learn/week?guide=room-to-listen";
  const login = visible(await publicContent("/login?next=" + encodeURIComponent(path)));
  assert.ok(login.includes("Sign in to keep your weekly progress") && login.includes('href="' + path + '"'));
});

test("encouragement offers real post destinations and safe return links without publishing", async () => {
  const page = visible(await publicContent("/community/encourage"));
  assert.equal((page.match(/<h1\b/g) ?? []).length,1);
  for (const text of ["Encourage someone", "You can read without signing in", 'href="/community?starter=encouragement"',
    'href="/learn/week"', 'href="/testimonies"', 'href="/talents"']) assert.ok(page.includes(text),text);
  const links = [...page.matchAll(/href="(\/(?:talents|testimonies)\/[a-f0-9-]{36})"/g)].map(match => match[1]);
  assert.ok(links.length || page.includes("A note for someone you know"));
  for (const path of new Set(links)) {
    const detail = visible(await publicContent(path));
    assert.ok(detail.includes("Save post") && detail.includes('href="/learn?section=library#saved-posts"'));
    if (page.includes('href="' + path + '#reactions"')) {
      assert.ok(detail.includes('id="reactions"'));
      const target = path + "#reactions";
      const login = await publicContent("/login?next=" + encodeURIComponent(target));
      assert.ok(login.includes("Sign in to encourage someone") && login.includes('href="' + target + '"'));
    }
    if (page.includes('href="' + path + '#encouragement"')) {
      assert.ok(page.includes("Copy reply") && page.includes("Your private reply draft"));
      const target = path + "#encouragement";
      assert.ok(detail.includes('id="encouragement"') && detail.includes("Sign in to comment"));
      assert.ok(detail.includes('href="/login?next=' + encodeURIComponent(target) + '"'));
      const login = await publicContent("/login?next=" + encodeURIComponent(target));
      assert.ok(login.includes("Sign in to encourage someone") && login.includes('href="' + target + '"'));
    }
  }
});

const { guidePath, languages, localeIds } = await loadModule("../lib/gospel/languages.ts");
const { guides } = await loadModule("../lib/gospel/guides.ts");
const { listenLabels } = await loadModule("../lib/gospel/listen.ts");

function checkLanguages(page, path) {
  const canonical = new URL(page.match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
  assert.equal(canonical.href, canonical.origin + path);
  if (new URL(baseUrl).hostname === "gospel-arrow.vercel.app") assert.equal(canonical.origin, new URL(baseUrl).origin);
  for (const id of [...localeIds, "x-default"]) {
    const target = id === "x-default" ? "/gospel" : guidePath(id);
    assert.ok(page.includes('rel="alternate" hrefLang="' + id + '" href="' + canonical.origin + target + '"'), path + " alternate " + id);
  }
  return canonical.href;
}

test("all six language choices are available on the home page and guide index without a sign-in", async () => {
  const [home, chooser, discover, outreach, learn, help, privacy] = await Promise.all([
    "/", "/gospel", "/discover", "/community/outreach", "/learn?lesson=gospel", "/faq", "/privacy",
  ].map(publicContent));
  checkLanguages(chooser, "/gospel");
  for (const page of [home, chooser, discover, outreach, learn, help, privacy]) {
    assert.ok(page.includes('aria-label="Accessibility settings"'));
    assert.ok(page.includes('href="/gospel"'));
  }
  for (const id of localeIds) {
    for (const page of [home, chooser]) {
      assert.ok(page.includes('href="' + guidePath(id) + '"') && page.includes(languages[id].name));
    }
    assert.ok(chooser.includes(guides[id].title));
  }
  assert.ok(privacy.includes("on-device voice") && help.includes('id="accessibility"'));
});

for (const id of localeIds) {
  test("Gospel guide " + id + " has accessible text, an offline copy and a public sharing address", async () => {
    const path = guidePath(id);
    const query = "?draft=example-private-draft";
    const [page, response] = await Promise.all([
      publicContent(path + query).then(visible),
      fetch(new URL(path + "/guide.txt" + query, baseUrl)),
    ]);
    const url = checkLanguages(page, path);
    const guide = guides[id];
    const ui = languages[id];
    assert.ok(page.includes('lang="' + id + '" dir="' + ui.dir + '"'));
    assert.ok(page.includes('property="og:locale" content="' + ui.region + '"'));
    assert.equal(page.match(/<h1\b/g)?.length, 1);
    assert.equal(page.match(/<details\b/g)?.length, 6);
    assert.ok(page.includes("<summary>" + ui.contents + "</summary>"));
    for (const anchor of ["reading-1", "reading-2", "reading-3", "reading-4", "reading-5", "prayer", "next", "share"]) {
      assert.ok(page.includes('href="#' + anchor + '"') && page.includes('id="' + anchor + '"'));
    }
    assert.equal(page.match(/<blockquote lang="en" dir="ltr">/g)?.length, 5);
    assert.ok(page.includes('href="#guide"') && page.includes('id="guide"'));
    assert.ok(page.includes('href="/learn?section=plans&plan=meet-jesus&day=1"') && page.includes('href="/community"'));
    assert.ok(page.includes('download="" href="' + path + '/guide.txt"'));
    for (const label of [ui.copy, ui.print, ui.download, ui.skip, ui.bible, ui.share, ui.invite, listenLabels[id].listen]) {
      assert.ok(page.includes(label), "Missing control or label " + label);
    }
    for (const other of localeIds) assert.ok(page.includes('href="' + guidePath(other) + '"'));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/plain;\s*charset=utf-8/i);
    assert.equal(response.headers.get("content-disposition"), 'attachment; filename="GospelArrow-' + id + '.txt"');
    assert.equal(response.headers.get("content-language"), id);
    const offline = await response.text();
    for (const body of [page, offline]) {
      assert.ok(!body.includes("example-private-draft"));
      for (const value of [guide.title, guide.intro, guide.prayer, guide.next, ui.about, url, "World English Bible",
        ...guide.sections.flatMap(item => [item.title, item.body, item.passage, item.reference])]) {
        assert.ok(body.includes(value), "Missing " + value.slice(0, 40));
      }
    }
  });
}

test("unsupported Gospel guide and download addresses return 404", async () => {
  for (const path of ["/gospel/zz", "/gospel/zz/guide.txt"]) {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }
});

test("sitemap advertises each localized guide with reciprocal language links", async () => {
  const xml = await publicContent("/sitemap.xml");
  assert.equal(XMLValidator.validate(xml), true);
  const items = new XMLParser({ ignoreAttributes: false }).parse(xml).urlset.url;
  const paths = ["/gospel", ...localeIds.map(guidePath)];
  const entries = items.filter(item => new URL(item.loc).pathname.startsWith("/gospel"));
  assert.deepEqual(entries.map(item => new URL(item.loc).pathname).sort(), paths.sort());
  for (const item of entries) {
    const links = item["xhtml:link"];
    assert.equal(links.length, paths.length);
    for (const id of ["x-default", ...localeIds]) {
      const expected = id === "x-default" ? "/gospel" : guidePath(id);
      const link = links.find(value => value["@_hreflang"] === id);
      assert.equal(link["@_href"], new URL(item.loc).origin + expected);
    }
  }
});

const { sessions: studySessions, sessionIds: courseIds, passages: coursePassages } = await loadModule("../lib/discipleship/sessions.ts");
const { studyPath: coursePath } = await loadModule("../lib/discipleship/paths.ts");
const { studyLabels } = await loadModule("../lib/discipleship/labels.ts");
const { scriptureLink } = await loadModule("../lib/discipleship/scripture.ts");

test("multilingual learning and church partnerships are discoverable from the site and sitemap", async () => {
  const [index, home, discover, hub, groups, gospel, help, privacy, xml] = await Promise.all([
    "/discipleship", "/", "/discover", "/community", "/community/studies", "/gospel", "/faq", "/privacy", "/sitemap.xml",
  ].map(publicContent));
  for (const html of [index, home, discover, hub, groups, gospel, help]) {
    // Next can stream the loading landmark before the page's actual content.
    const main = html.split('<main id="main-content"')[1].split("</main>")[0];
    assert.ok(main.includes('href="/churches"'), "Missing church planner");
    if (html !== index) assert.ok(main.includes('href="/discipleship"'), "Missing course");
  }
  assert.ok(privacy.includes("Reset progress") && privacy.includes("Bible.com"));
  for (const locale of localeIds) assert.ok(index.includes('href="' + coursePath(locale, "follow") + '"'));
  assert.equal(XMLValidator.validate(xml), true);
  const items = new XMLParser({ ignoreAttributes: false }).parse(xml).urlset.url;
  const paths = items.map(item => new URL(item.loc).pathname);
  assert.ok(paths.includes("/discipleship") && paths.includes("/churches"));
  assert.equal(paths.filter(path => path.startsWith("/discipleship/")).length, 24);
  for (const id of courseIds) {
    for (const locale of localeIds) {
      const item = items.find(row => new URL(row.loc).pathname === coursePath(locale, id));
      assert.ok(item);
      const links = item["xhtml:link"];
      assert.equal(links.length, 7);
      for (const lang of [...localeIds, "x-default"]) {
        const match = links.find(link => link["@_hreflang"] === lang);
        assert.equal(match["@_href"], new URL(item.loc).origin + coursePath(lang === "x-default" ? "en" : lang, id));
      }
    }
  }
});

for (const locale of localeIds) {
  test("discipleship in " + locale + " supports all four studies, switching languages and offline access", async () => {
    const path = "/discipleship/" + locale;
    const [download, introduction, ...pages] = await Promise.all([
      fetch(new URL(path + "/course.txt?draft=private-example", baseUrl)),
      publicContent("/gospel/" + locale),
      ...courseIds.map(id => publicContent(coursePath(locale, id) + "?draft=private-example").then(visible)),
    ]);
    assert.ok(introduction.includes('href="' + coursePath(locale, "follow") + '"'));
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("content-disposition"), 'attachment; filename="GospelArrow-study-' + locale + '.txt"');
    assert.equal(download.headers.get("content-language"), locale);
    assert.match(download.headers.get("content-type"), /^text\/plain;\s*charset=utf-8/i);
    const offline = await download.text();
    assert.ok(!offline.includes("private-example"));
    for (const [index, id] of courseIds.entries()) {
      const page = pages[index];
      const study = studySessions[locale][id];
      const canonical = new URL(page.match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
      if (new URL(baseUrl).hostname === "gospel-arrow.vercel.app") assert.equal(canonical.origin, new URL(baseUrl).origin);
      assert.equal(canonical.href, canonical.origin + coursePath(locale, id));
      assert.equal(page.match(/<h1\b/g)?.length, 1);
      assert.ok(page.includes('lang="' + locale + '" dir="' + languages[locale].dir + '"'));
      assert.ok(page.includes('href="#guide"') && page.includes('id="guide"'));
      assert.ok(page.includes('download="" href="' + path + '/course.txt"'));
      assert.ok(page.includes('href="/churches?session=' + id + '&host=' + locale + '&guest=' + (locale === "en" ? "es" : "en") + '#meeting-plan"'));
      assert.ok(page.includes('href="/gospel/' + locale + '"'));
      assert.ok(page.includes(studyLabels[locale].compare) && page.includes(listenLabels[locale].listen));
      assert.ok(page.includes('<blockquote dir="ltr" lang="en">'));
      assert.ok(!page.includes("private-example"));
      for (const value of [...Object.values(study), coursePassages[id], "World English Bible", canonical.href]) {
        assert.ok(page.includes(value) && offline.includes(value), "Missing session content " + value.slice(0, 40));
      }
      for (const other of localeIds) {
        const target = coursePath(other, id);
        assert.ok(page.includes('href="' + target + '"'));
        assert.ok(page.includes('rel="alternate" hrefLang="' + other + '" href="' + canonical.origin + target + '"'));
      }
      for (const other of courseIds) assert.ok(page.includes('href="' + coursePath(locale, other) + '"'));
      const edition = scriptureLink(locale, id);
      if (edition) {
        assert.ok(page.includes('href="' + edition.url + '"') && offline.includes(edition.url));
        assert.match(page, /<a [^>]*href="https:\/\/www\.bible\.com\/[^"]+"[^>]*rel="noreferrer"/);
      }
    }
  });
}

test("unavailable study languages, sessions and course files have safe 404 responses", async () => {
  for (const path of ["/discipleship/en/unknown", "/discipleship/xx/pray", "/discipleship/xx/course.txt"]) {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }
});

test("the church partnership planner makes a printable agenda and an invitation for the selected languages", async () => {
  for (const [id, host, guest] of [["follow", "en", "es"], ["pray", "pt", "fr"], ["serve", "ar", "sw"], ["witness", "ar", "ar"]]) {
    const route = "/churches?session=" + id + "&host=" + host + "&guest=" + guest;
    const html = visible(await publicContent(route + "&draft=private-example"));
    assert.ok(html.includes('id="meeting-plan"') && html.includes("45-minute agenda"));
    for (const name of ["session", "host", "guest"]) assert.ok(html.includes('name="' + name + '"'));
    assert.equal(html.match(/type="checkbox"/g)?.length, 5);
    assert.ok(html.includes('download="gospelarrow-meeting-' + id + "-" + host + "-" + guest + '.txt"'));
    const output = html.match(/href="data:text\/plain;charset=utf-8,([^"]+)"/i);
    assert.ok(output, "Missing meeting download");
    const plan = decodeURIComponent(output[1]);
    assert.ok(plan.includes(route + "#meeting-plan"));
    for (const locale of new Set([host, guest])) {
      assert.ok(html.includes('href="' + coursePath(locale, id) + '"'));
      for (const value of [studySessions[locale][id].question, studySessions[locale][id].practice, coursePath(locale, id)]) {
        assert.ok(html.includes(value) && plan.includes(value), "Missing meeting content " + value.slice(0, 40));
      }
    }
    assert.ok(!plan.includes("private-example"));
  }
});

test("unknown and repeated church choices fall back to a safe meeting", async () => {
  const page = await publicContent("/churches?session=bad&guest=es&guest=ar&host=unknown");
  assert.ok(page.includes("We replaced an unavailable choice") && page.includes("45-minute agenda"));
  assert.ok(page.includes('href="/discipleship/en/follow"'));
});

const { courseIds: deeperIds, courses: deeperCourses } = await loadModule("../lib/courses/curriculum.ts");
const courseHtml = async path => visible(await publicContent(path)).replaceAll("&quot;", '"');
const textDownloads = page => Array.from(page.matchAll(/href="data:text\/plain;charset=utf-8,([^"]+)"/ig), match => decodeURIComponent(match[1]));

test("deeper courses, mentors and leaders can be found from the main site and sitemap", async () => {
  const hubs = ["/courses", "/mentorship", "/churches/leaders"];
  const [sitemap, courses] = await Promise.all(["/sitemap.xml", "/courses"].map(courseHtml));
  for (const hub of hubs) assert.ok(sitemap.includes(hub + "</loc>"), hub);
  assert.ok(courses.includes("Deeper Bible courses") && courses.includes('id="schedule"'));
  for (const id of deeperIds) {
    assert.ok(courses.includes('href="/courses/' + id + '/study.txt"'));
    for (const index of deeperCourses[id].lessons.keys()) {
      const path = "/courses/" + id + "/" + (index + 1);
      assert.ok(sitemap.includes(path + "</loc>") && courses.includes('href="' + path + '"'), path);
    }
  }
  for (const path of ["/", "/community", "/faq", "/discover", "/churches", "/discipleship"]) {
    const html = await courseHtml(path);
    const main = html.match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    const expected = path === "/churches" ? hubs.slice(1) : path === "/discipleship" ? hubs.slice(0, 2) : hubs;
    for (const hub of expected) assert.ok(main?.includes('href="' + hub + '"'), path + " should lead to " + hub);
  }
});

for (const id of deeperIds) {
  test("deeper Bible course " + id + " has four complete lessons, matched resources and an offline file", async () => {
    const path = "/courses/" + id;
    const download = await fetch(new URL(path + "/study.txt?draft=private-example", baseUrl));
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("content-disposition"), 'attachment; filename="GospelArrow-' + id + '-study.txt"');
    assert.match(download.headers.get("content-type"), /^text\/plain;\s*charset=utf-8/i);
    const offline = await download.text();
    assert.ok(!offline.includes("private-example"));
    for (const [index, study] of deeperCourses[id].lessons.entries()) {
      const n = index + 1;
      const link = path + "/" + n;
      const query = "?course=" + id + "&lesson=" + n;
      const duration = [30, 45, 60, 30][index];
      const mentor = "/mentorship" + query;
      const leader = "/churches/leaders" + query;
      const [lesson, meeting, guide] = await Promise.all([
        link + "?draft=private-example", mentor + "&draft=private-example", leader + "&duration=" + duration + "&draft=private-example",
      ].map(courseHtml));
      for (const page of [lesson, meeting, guide]) {
        assert.equal(page.match(/<h1\b/g)?.length, 1);
        assert.ok(page.includes(study.passage) && page.includes(study.title), link);
      }
      const canonical = new URL(lesson.match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
      assert.equal(canonical.href, canonical.origin + link);
      for (const href of [mentor, leader, path + "/study.txt"]) assert.ok(lesson.includes('href="' + href + '"'), href);
      for (const key of ["context", "observe", "explore", "discuss", "practice", "prayer", "mentor"]) {
        assert.ok(lesson.includes(study[key]) && offline.includes(study[key]), link + " " + key);
      }
      assert.ok(meeting.includes(study.mentor) && meeting.includes('href="' + leader + '"'));
      assert.ok(guide.includes(study.leader) && guide.includes('href="' + mentor + '"'));
      assert.ok(guide.includes('download="gospelarrow-leader-' + id + "-" + n + "-" + duration + 'min.txt"'));
      assert.ok(guide.includes('download="gospelarrow-participant-' + id + "-" + n + '.txt"'));
      const series = textDownloads(meeting);
      const handouts = textDownloads(guide);
      assert.equal(series.length, 1);
      assert.equal(handouts.length, 2);
      for (const doc of [...series, ...handouts]) {
        assert.ok(doc.includes(study.passage) && doc.includes(canonical.href) && doc.includes(study.practice), link);
        assert.ok(!doc.includes("private-example"));
      }
      for (const item of deeperCourses[id].lessons) assert.ok(series[0].includes(item.mentor));
      const notes = handouts.filter(doc => doc.includes(study.leader));
      assert.equal(notes.length, 1, "Leader notes must stay out of the participant handout");
      assert.ok(notes[0].includes("Timed discussion · " + duration + " minutes"));
    }
  });
}

test("deeper course paths reject unknown lessons and planners explain invalid selections", async () => {
  for (const path of ["/courses/unknown/1", "/courses/jesus/5", "/courses/unknown/study.txt"]) {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }
  for (const path of ["/mentorship", "/churches/leaders"]) {
    const html = await courseHtml(path + "?course=unknown&lesson=3&lesson=4&duration=22");
    assert.ok(html.includes("unavailable") && html.includes('href="/courses/promise/1"'));
    assert.ok(textDownloads(html).every(doc => !doc.includes("course=unknown")));
  }
});

const { readFile: readStudyFile } = await import("node:fs/promises");
const studyText = JSON.parse(await readStudyFile(new URL("../lib/learn/web-readings.json", import.meta.url), "utf8"));
const { guides: translatedGuides } = await loadModule("../lib/courses/translations.ts");
const { cataloguePath, translatedPath, courseWords } = await loadModule("../lib/courses/language.ts");
const { pairs: studyPairs, comparisonFor } = await loadModule("../lib/study/pairs.ts");

test("advanced Bible tools, family and leader training are discoverable alongside all localized courses", async () => {
  const hubs = ["/study-tools", "/family", "/churches/leadership"];
  const xml = await publicContent("/sitemap.xml");
  const items = new XMLParser({ ignoreAttributes: false }).parse(xml).urlset.url;
  const paths = new Map(items.map(item => [new URL(item.loc).pathname, item]));
  for (const route of hubs) assert.ok(paths.has(route));
  for (const page of ["/", "/community", "/discover", "/faq"]) {
    const main = (await courseHtml(page)).match(/<main\b[^>]*\bid="main-content"[^>]*>([\s\S]*?)<\/main>/)?.[1];
    for (const path of hubs) assert.ok(main?.includes('href="' + path + '"'), page + " links to " + path);
  }
  for (const locale of localeIds) {
    for (const path of [cataloguePath(locale), ...deeperIds.flatMap(course =>
      [1, 2, 3, 4].map(lesson => translatedPath(locale, course, lesson)))]) {
      const links = paths.get(path)?.["xhtml:link"];
      assert.equal(links?.length, 7, path);
      assert.equal(new URL(links.find(item => item["@_hreflang"] === locale)["@_href"]).pathname, path);
    }
  }
});

for (const locale of localeIds.filter(id => id !== "en")) {
  test("advanced Bible courses in " + locale + " have twelve complete readings and three matching text files", async () => {
    const root = cataloguePath(locale);
    const home = await courseHtml(root);
    assert.ok(home.includes(courseWords[locale].title));
    for (const course of deeperIds) {
      const volume = translatedGuides[locale][course];
      const download = root + "/" + course + "/study.txt";
      assert.ok(home.includes(volume.title) && home.includes('href="' + download + '"'));
      const response = await fetch(new URL(download + "?draft=private-example", baseUrl));
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("content-disposition"), 'attachment; filename="GospelArrow-' + course + "-" + locale + '.txt"');
      assert.equal(response.headers.get("content-language"), locale);
      const text = await response.text();
      assert.ok(!text.includes("private-example"));
      await Promise.all(volume.lessons.map(async (guide, index) => {
        const path = translatedPath(locale, course, index + 1);
        assert.ok(home.includes('href="' + path + '"'));
        const page = await courseHtml(path + "?draft=private-example");
        assert.equal(page.match(/<h1\b/g)?.length, 1, path);
        assert.ok(page.includes('lang="' + locale + '" dir="' + languages[locale].dir + '"'));
        const url = new URL(page.match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
        assert.equal(url.pathname, path);
        assert.ok(!url.search && text.includes(url.href));
        assert.ok(page.includes('href="' + download + '"') && page.includes(listenLabels[locale].listen));
        for (const lang of localeIds) {
          const target = translatedPath(lang, course, index + 1);
          assert.ok(page.includes('href="' + target + '"'));
          assert.ok(page.includes('rel="alternate" hrefLang="' + lang + '" href="' + url.origin + target + '"'));
        }
        const edition = page.match(/href="(https:\/\/www\.bible\.com\/[^"]+)"/)?.[1];
        assert.ok(edition?.includes("/" + locale + "/bible/") && text.includes(edition));
        const passage = deeperCourses[course].lessons[index].passage;
        assert.ok(page.includes('href="' + comparisonFor(passage) + '"'));
        for (const line of studyText[passage]) assert.ok(page.includes('id="verse-' + line.number + '"'), path);
        if (course === "church" && (index === 0 || index === 3)) {
          const note = page.match(/<aside aria-label="[^"]+"[^>]*><strong[^>]*>[^<]+<\/strong><p[^>]*>([^<]+)<\/p>/)?.[1];
          assert.ok(note && text.includes(note), path + " reading note");
        }
        for (const value of [...Object.values(guide), ...studyText[passage].map(row => row.text)]) {
          assert.ok(page.replace(/<[^>]*>/g, "").includes(value) && text.replace(/[\u2066\u2069]/g, "").includes(value),
            "Missing content in " + path + " " + value.slice(0, 40));
        }
      }));
    }
  });
}

test("advanced Bible comparisons follow every English lesson and render both exact passages", async () => {
  for (const id of deeperIds) {
    await Promise.all(deeperCourses[id].lessons.map(async (item, index) => {
      const path = comparisonFor(item.passage);
      const lesson = await courseHtml(translatedPath("en", id, index + 1));
      assert.ok(lesson.includes('href="' + path + '"'));
      for (const locale of localeIds) assert.ok(lesson.includes('href="' + translatedPath(locale, id, index + 1) + '"'));
      const page = await courseHtml(path);
      const pair = studyPairs.find(row => row.left === item.passage);
      for (const value of [pair.context, pair.question, ...[pair.left, pair.right].flatMap(ref => studyText[ref].map(v => v.text))]) {
        assert.ok(page.includes(value), "Missing " + value.slice(0, 32) + " in " + path);
      }
    }));
  }
  const invalid = await courseHtml("/study-tools?left=unknown&left=unknown&right=bad");
  assert.ok(invalid.includes("Choose two different passages below"));
});

test("advanced Bible family weeks offer age-specific prompts and one complete take-home plan", async () => {
  const file = await fetch(new URL("/family/plan.txt", baseUrl));
  assert.equal(file.headers.get("content-disposition"), 'attachment; filename="GospelArrow-family-bible-time.txt"');
  const text = await file.text();
  for (const [i, [course, lesson]] of [["promise", 2], ["jesus", 1], ["church", 3], ["church", 4]].entries()) {
    const readings = new Set();
    for (const group of ["mixed", "younger", "older"]) {
      const page = await courseHtml("/family?week=" + (i + 1) + "&group=" + group);
      const reference = deeperCourses[course].lessons[lesson - 1].passage;
      assert.ok(page.includes('href="' + translatedPath("en", course, lesson) + '"'));
      assert.ok(page.includes('href="/family/plan.txt"') && page.includes("Print this week"));
      assert.ok(page.includes('href="' + comparisonFor(reference) + '"'));
      assert.ok(page.includes(reference) && page.includes('id="family-questions"'));
      for (const verse of studyText[reference]) assert.ok(page.includes(verse.text) && text.includes(verse.text));
      readings.add(page.split('id="family-questions"')[1].split("</section>")[0]);
    }
    assert.equal(readings.size, 3);
  }
  assert.ok((await courseHtml("/family?week=6&group=missing")).includes("unavailable"));
});

test("advanced Bible leadership cases include their Scripture, coaching plans and matching tools", async () => {
  for (const [slug, course, lesson] of [["serve","jesus",2],["listen","church",3],["prepare","promise",2],["equip","church",4]]) {
    const page = await courseHtml("/churches/leadership?module=" + slug + "&draft=private-example");
    const reference = deeperCourses[course].lessons[lesson - 1].passage;
    const plan = textDownloads(page)[0];
    assert.ok(page.includes('aria-label="Possible responses"') && page.includes('download="gospelarrow-leadership-' + slug + '.txt"'));
    assert.ok(plan.includes("COACH DEBRIEF") && plan.includes("FIELD PRACTICE") && !plan.includes("private-example"));
    for (const value of [comparisonFor(reference), translatedPath("en", course, lesson),
      "/mentorship?course=" + course + "&lesson=" + lesson, "/churches/leaders?course=" + course + "&lesson=" + lesson,
      ...studyText[reference].map(row => row.text)]) assert.ok(page.includes(value) && plan.includes(value), slug + " " + value.slice(0, 30));
  }
  assert.ok((await courseHtml("/churches/leadership?module=serve&module=equip")).includes("unavailable"));
});

test("advanced Bible courses return 404 for missing languages, lessons and downloads", async () => {
  for (const path of ["/courses/language/xx", "/courses/language/en/church/4", "/courses/language/es/promise/5",
    "/courses/language/ar/unknown/study.txt", "/courses/language/xx/church/study.txt"]) {
    const response = await fetch(new URL(path, baseUrl));
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }
});

const { passageKey: scriptureKey } = await loadModule("../lib/study/pairs.ts");

test("phase13 readers can find the four new destinations from public hubs and the sitemap", async () => {
  const hubs = ["/learn/path", "/learn/memorise", "/explore", "/churches/support"];
  const xml = new XMLParser().parse(await publicContent("/sitemap.xml"));
  const listed = xml.urlset.url.map(item => new URL(item.loc));
  for (const hub of hubs) assert.equal(listed.filter(url => url.pathname === hub && !url.search).length, 1, hub);
  for (const page of ["/", "/community", "/discover", "/faq", "/learn", "/churches"]) {
    const html = await courseHtml(page);
    const links = page === "/churches" ? hubs.slice(-1) : page === "/learn" ? hubs.slice(0, 3) : hubs;
    for (const path of links) assert.ok(html.includes('href="' + path + '"'), page + " links to " + path);
  }
});

test("phase13 all twelve courses open the right guided reading, lesson and memory verse", async () => {
  for (const id of deeperIds) {
    for (const [n, lesson] of deeperCourses[id].lessons.entries()) {
      const course = translatedPath("en", id, n + 1);
      const path = "/explore?passage=" + scriptureKey(lesson.passage);
      assert.ok((await courseHtml(course)).includes('href="' + path + '"'), course);
      const html = await courseHtml(path);
      for (const value of ["Guided sections", "Trace a word", "Look closely", 'href="' + course + '#verse-' + studyText[lesson.passage][0].number + '"',
        "/learn/memorise?verse=" + scriptureKey(lesson.passage.split(":")[0] + ":" + studyText[lesson.passage][0].number)]) {
        assert.ok(html.includes(value), path + " " + value);
      }
    }
  }
});

test("phase13 memory practice matches the WEB and opens the full reading for overlapping and multichapter references", async () => {
  for (const [passage, number] of [["Mark 10:35–45", "45"], ["John 11:32–36", "35"], ["Psalm 119:105", "105"], ["2 Samuel 11–12", "12:1"]]) {
    const reference = number.includes(":") ? "2 Samuel " + number : passage.split(":")[0] + ":" + number;
    const html = await courseHtml("/learn/memorise?verse=" + scriptureKey(reference));
    for (const value of [reference, "Hide words", "Type from memory", "Save verse", "/explore?passage=" + scriptureKey(passage),
      ...studyText[passage].map(line => line.text)]) assert.ok(html.includes(value), reference + " " + value.slice(0, 32));
  }
});

test("phase13 learning paths carry public readings into the right devotional, exploration and practice pages", async () => {
  const html = await courseHtml("/learn/path?name=private-example");
  const [doc] = textDownloads(html);
  assert.ok(doc?.includes("John 1:39") && doc.includes("John 21:15") && !doc.includes("private-example"));
  for (const { text } of studyText["John 1:35–42"]) assert.ok(html.includes(text) && doc.includes(text));
  for (const value of ["Reading focus", "Time per reading", "Mark reading complete", "John 1:39",
    "/explore?passage=john-1-35-42", "/learn/memorise?verse=john-1-39", "/learn?section=plans&plan=follow-jesus&day=1"]) {
    assert.ok(html.includes(value), value);
  }
  const first = await courseHtml("/learn?section=plans&plan=follow-jesus&day=1");
  assert.ok(first.includes("/explore?passage=john-1-35-42") && first.includes("/learn/memorise?verse=john-1-39"));
  const library = await courseHtml("/learn?section=library");
  assert.ok(library.includes('href="/learn/path"') && library.includes('href="/learn/memorise"'));
});

test("phase14 eighteen church support choices give private messages and an offline plan", async () => {
  assert.ok((await courseHtml("/community/groups")).includes("/churches/support?role=seek&need=prayer"));
  assert.ok((await courseHtml("/community/outreach")).includes("/churches/support?role=help&need=practical"));
  const headings = new Set();
  for (const role of ["seek", "help", "organise"]) for (const need of ["company", "practical", "prayer", "meal", "errands", "listening"]) {
    const path = "/churches/support?role=" + role + "&need=" + need;
    const html = await courseHtml(path + "&name=private-example");
    for (const text of ["Private message", "Copy message", "World English Bible", "gospelarrow-support-plan.txt", "/explore?passage="]) {
      assert.ok(html.includes(text), path + " " + text);
    }
    const reference = html.match(/<h2 id="support-reading"[^>]*>([^<]+)/)?.[1]?.trim();
    assert.ok(reference, path);
    const destination = html.match(/href="(\/explore\?passage=[a-z0-9-]+&verse=[a-z0-9-]+)"/)?.[1];
    assert.ok(destination?.endsWith("&verse=" + scriptureKey(reference)), path);
    if (role === "seek") assert.ok((await courseHtml(destination)).includes("Look closely at " + reference));
    const title = html.match(/<h2 id="first-step"[^>]*>([^<]+)<\/h2>/)?.[1];
    assert.ok(title);
    headings.add(title);
    const [plan] = textDownloads(html);
    assert.ok(plan.includes("BEFORE YOU START") && !plan.includes("private-example"));
    assert.equal(plan.includes("Week 4"), role === "organise");
  }
  assert.equal(headings.size, 18);
});

test("phase13 unknown and repeated selections fall back without echoing input", async () => {
  for (const [path, warning] of [
    ["/learn/memorise?verse=private-example&verse=mark-10-45", "isn’t in these readings"],
    ["/explore?passage=private-example", "couldn’t find that passage"],
    ["/churches/support?role=private-example&need=prayer&need=company", "unavailable choice"],
  ]) {
    const html = await courseHtml(path);
    assert.ok(html.includes(warning) && !html.includes("private-example"), path);
  }
});

test("phase14 public hubs include daily and weekly practice with working anchors", async () => {
  const xml = new XMLParser().parse(await publicContent("/sitemap.xml"));
  const listed = xml.urlset.url.map(item => new URL(item.loc).pathname);
  for (const route of ["/today", "/learn/reflections"]) assert.equal(listed.filter(item => item === route).length, 1);
  for (const page of ["/", "/community", "/discover", "/learn", "/learn?section=library", "/faq", "/privacy"]) {
    const html = await courseHtml(page);
    for (const route of ["/today", "/learn/reflections"]) assert.ok(html.includes('href="' + route + '"'), page + " links to " + route);
  }
  assert.ok((await courseHtml("/learn?lesson=gospel")).includes('id="lesson"'));
});

test("phase14 dashboard provides the current complete Scripture, prayer and personalisation controls", async () => {
  const today = await courseHtml("/today?notes=private-example");
  const daily = await courseHtml("/learn?section=daily");
  const verse = today.match(/href="\/learn\/memorise\?verse=([a-z0-9-]+)&passage=[a-z0-9-]+"/)?.[1];
  assert.ok(verse && daily.includes("/learn/memorise?verse=" + verse));
  assert.ok(!today.includes("private-example"));
  for (const item of ["My Day with God", "World English Bible", "A prayer for today", "Put it into practice", "Mark complete",
    "Verse practice", "Continue learning", "/learn/reflections", "/learn/path", "/journal", "/churches/support"]) {
    assert.ok(today.includes(item), item);
  }
});

test("phase14 every weekly guide has a matching reflection page with three private prompts", async () => {
  const { weeks } = await loadModule("../lib/learn/weeks.ts");
  const { devotions } = await loadModule("../lib/learn/devotions.ts");
  for (const week of weeks) {
    const path = "/learn/reflections?guide=" + week.slug;
    const guide = await courseHtml("/learn/week?guide=" + week.slug);
    const date = guide.match(/<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"[^>]*>\s*(?:<span[^>]*>[^<]+<\/span>)?Week of /i)?.[1];
    assert.ok(guide.includes('href="' + path + (date ? "&start=" + date : "") + '"'), week.slug);
    const html = await courseHtml(path + "&notes=private-example");
    const { passage } = devotions.find(entry => entry.slug === week.devotion);
    for (const text of [week.title, week.prayer, passage, ...studyText[passage].map(line => line.text), "Download blank reflection (TXT)"]) {
      assert.ok(html.includes(text), week.slug + " " + text.slice(0, 32));
    }
    assert.equal(html.match(/<textarea\b/g)?.length, 3);
    assert.ok(!html.includes("private-example"));
  }
  assert.ok((await courseHtml("/learn/reflections?guide=x&guide=y")).includes("That guide is unavailable"));
});

test("phase14 all guided readings include teaching, evidence checks and six course languages", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  for (const id of deeperIds) for (const [n, lesson] of deeperCourses[id].lessons.entries()) {
    const path = "/explore?passage=" + scriptureKey(lesson.passage);
    const study = studies[lesson.passage];
    const html = await courseHtml(path);
    for (const text of [study.introduction, study.question, ...study.choices, "Check your understanding",
      ...localeIds.map(lang => translatedPath(lang, id, n + 1))]) assert.ok(html.includes(text), path + " " + text.slice(0, 50));
  }
});

test("phase14 memory gives context before recall and opens Explorer at the chosen verse", async () => {
  for (const [key, reference] of [["genesis-22-2","Genesis 22:2"], ["acts-2-36","Acts 2:36"], ["2-samuel-12-1","2 Samuel 12:1"], ["1-peter-4-8","1 Peter 4:8"]]) {
    const practice = await courseHtml("/learn/memorise?verse=" + key);
    const intro = practice.indexOf("Before you practise");
    assert.ok(intro >= 0 && intro < practice.indexOf("Hide words"), key);
    const href = practice.match(/href="(\/explore\?passage=[a-z0-9-]+&verse=[a-z0-9-]+)"/)?.[1];
    assert.ok(href?.endsWith("&verse=" + key), key);
    assert.ok((await courseHtml(href)).includes("Look closely at " + reference));
  }
  assert.ok((await courseHtml("/explore?passage=mark-10-35-45&verse=mark-10-45")).includes("Look closely at Mark 10:45"));
  assert.ok((await courseHtml("/explore?passage=mark-10-35-45&verse=mark-10-45&verse=bad")).includes("didn’t match"));
});

test("phase14 Discover groups destinations by purpose and defaults to all groups for invalid filters", async () => {
  for (const value of ["learn", "practice", "community", "church", "missing"]) {
    const html = await courseHtml("/discover?purpose=" + value);
    assert.ok(html.includes("Filter by purpose"));
    const headings = [...html.matchAll(/<h2 id="(learn|practice|community|church)"/g)].map(match => match[1]);
    assert.deepEqual(headings, value === "missing" ? ["learn","practice","community","church"] : [value]);
  }
});

test("phase16 journey pages connect all stages with the dashboard", async () => {
  for (const route of ["/today", "/learn/journey"]) {
    const page = await courseHtml(route);
    assert.ok(page.includes("Guided journeys") && page.includes('href="/learn/journeys"'));
    if (route === "/learn/journey") {
      assert.equal(page.match(/name="journey-focus"/g)?.length, 4);
      for (const item of journeys) assert.ok(page.includes(item.title));
    }
  }
});

test("phase16 all 62 studies offer six languages and the correct question", async () => {
  const { studies } = await loadModule("../lib/explore/checks.ts");
  const passages = Object.keys(studies);
  assert.equal(passages.length, 62);
  for (let i = 0; i < passages.length; i += 3) await Promise.all(passages.slice(i, i + 3).map(async passage => {
    const page = await courseHtml("/explore?passage=" + scriptureKey(passage));
    const study = studies[passage];
    for (const value of ["Study questions", "All " + passages.length + " guided readings", "Learning path companions (24)", "Church support (6)",
      "English", "Español", "Português", "Français", "Kiswahili", "العربية", study.introduction, study.question, ...study.choices]) {
      assert.ok(page.includes(value), passage + " " + value.slice(0, 40));
    }
  }));
});

test("phase16 sensitive passages include editorial context on comparisons, before practice and in daily TXT files", async () => {
  const { careNotes } = await loadModule("../lib/explore/care.ts");
  for (const [passage, note] of Object.entries(careNotes)) {
    const key = scriptureKey(passage);
    const comparison = await courseHtml("/study-tools?left=" + key + "&right=james-2-1-5");
    assert.ok(comparison.includes(note), passage);
    const example = passage === "Micah 6:6–8" ? "micah-6-7" : scriptureKey(passage.split("–")[0] + (passage.includes(":") ? "" : ":1"));
    const page = await courseHtml("/learn/memorise?verse=" + example);
    assert.ok(page.includes(note) && page.indexOf(note) < page.indexOf("Hide words"), example);
    if (example === "micah-6-7") assert.ok(page.includes("Practise Micah 6:8"));
  }
});

test("phase15 personalised journey and private growth review are reachable from public hubs", async () => {
  const xml = new XMLParser().parse(await publicContent("/sitemap.xml"));
  for (const route of ["/learn/journey", "/learn/review"]) {
    assert.equal(xml.urlset.url.filter(item => new URL(item.loc).pathname === route).length, 1);
    for (const hub of ["/today", "/discover", "/learn", "/learn?section=library", "/faq", "/privacy"]) {
      assert.ok((await courseHtml(hub)).includes('href="' + route + '"'), hub + " links to " + route);
    }
  }
  const html = await courseHtml("/learn/journey?notes=private-example");
  assert.ok(!html.includes("private-example"));
  for (const text of ["My reading focus", "My memory verses", "Your next reading", "Explore the Gospel", "Find hope", "Serve others", "Learn to pray", "/learn/review", "/learn/memorise", "/learn/week?guide="]) assert.ok(html.includes(text), text);
  const today = await courseHtml("/today");
  assert.ok(today.indexOf("Continue learning") < today.indexOf("Today’s Scripture"));
  assert.match(today, /aria-label="Mobile navigation"[\s\S]+?aria-current="page"[^>]*href="\/today"/);
  assert.match(today, /<noscript>[\s\S]*href="\/learn\/offline"/);
});

test("phase16 rotating reviews match their weekly and monthly readings with four optional prompts and a private copy", async () => {
  const { growthReview } = await loadModule("../lib/learning/review.ts", {
  "@/lib/learn/weeks": await moduleUrl("../lib/learn/weeks.ts"),
  "./review-themes": await moduleUrl("../lib/learning/review-themes.ts"),
});
  const { devotions } = await import(devotionsUrl);
  for (const period of ["week", "month", "month&period=week", "month&theme=justice-in-small-decisions", "week&theme=bread-to-share","week&theme=private-example"]) {
    const params = new URLSearchParams("period=" + period);
    const { guide } = growthReview(params.getAll("period").length === 1 ? params.get("period") : undefined, new Date(), devotions, params.get("theme") ?? undefined);
    const { passage } = guide;
    const html = await courseHtml("/learn/review?period=" + period + "&notes=private-example");
    for (const question of guide.prompts) assert.ok(html.includes(question), question);
    assert.ok(html.includes("Choose a recent theme"));
    assert.ok(!html.includes("private-example"));
    assert.equal(html.match(/<textarea\b/g)?.length, 4);
    for (const text of ["Download blank review (TXT)", "My next step", "Faith into action", passage, ...studyText[passage].map(line => line.text)]) assert.ok(html.includes(text), text);
  }
  const bread = await courseHtml("/learn/reflections?guide=bread-to-share");
  for (const role of ["seek", "help"]) assert.ok(bread.includes("/churches/support?role=" + role + "&need=meal"));
});

test("phase15 all 30 devotionals have a complete guided study and offline reading with no personal data", async () => {
  const { devotions } = await loadModule("../lib/learn/devotions.ts");
  const { studies } = await loadModule("../lib/explore/checks.ts");
  const { offlineReading } = await loadModule("../lib/learning/offline.ts", {
    "@/lib/seo": await moduleUrl("../lib/seo.ts"),
    "@/lib/explore/care": await moduleUrl("../lib/explore/care.ts"),
    "@/lib/explore/links": await moduleUrl("../lib/explore/links.ts", { "@/lib/study/pairs": await moduleUrl("../lib/study/pairs.ts") }),
  });
  for (let i=0; i<devotions.length; i+=3) await Promise.all(devotions.slice(i,i+3).map(async item => {
    const study = studies[item.passage];
    const page = await courseHtml("/explore?passage=" + scriptureKey(item.passage));
    for (const part of [study.introduction, study.question, ...study.choices, "Check your understanding", "Faith into action", "/learn/offline?reading=" + item.slug, "/churches/support?role=seek&need=", "/churches/support?role=help&need="]) assert.ok(page.includes(part), item.passage + " " + part.slice(0,40));
    const file = await fetch(new URL("/learn/offline?reading=" + item.slug + "&notes=private-example", baseUrl));
    assert.equal(file.status, 200);
    assert.match(file.headers.get("content-type"), /text\/plain/);
    const text = await file.text();
    assert.ok(text === offlineReading(item, studyText[item.passage], study), item.slug);
  }));
  for (const query of ["private-example","a&reading=b","constructor"]) {
    const res = await fetch(new URL("/learn/offline?reading=" + query, baseUrl));
    assert.equal(res.status, 404);
    assert.ok(!(await res.text()).includes("private-example"));
  }
  assert.ok((await publicContent("/learn/offline")).includes("World English Bible"));
});

test("phase15 memorisation preserves the selected span and translated links keep the verse", async () => {
  for (const [key, verse] of [["mark-10-42-45","mark-10-45"], ["john-20-11-18","john-20-16"]]) {
    const explore = "/explore?passage=" + key + "&verse=" + verse;
    const practice = "/learn/memorise?verse=" + verse + "&passage=" + key;
    assert.ok((await courseHtml(explore)).includes('href="' + practice + '"'), explore);
    assert.ok((await courseHtml(practice)).includes('href="' + explore + '"'), practice);
  }
  for (const path of ["/learn/memorise?verse=psalm-119-105", "/explore?passage=psalm-119-105"]) {
    assert.ok((await courseHtml(path)).includes("biblegateway.com/passage/?search=Psalm+119&version=WEB"), path);
  }
  const full = await courseHtml("/explore?passage=mark-10-35-45&verse=mark-10-45");
  for (const lang of localeIds) assert.ok(full.includes('href="' + translatedPath(lang, "jesus", 2) + '#verse-45"'), lang);
});

test("phase17 a free theme stays undated, dated returns are explicit and the archive covers both cycles", async () => {
  const page = await courseHtml("/learn/review?period=week&theme=still-waters&note=private-example");
  assert.ok(page.includes("Undated weekly review") && page.includes("Browse all 24 themes"));
  assert.ok(page.includes("When you come back") && page.includes('id="earlier-step"'));
  assert.ok(!page.includes("private-example"));
  for (const label of ["week", "month"]) {
    const list = page.split('aria-labelledby="' + label + '-themes"')[1].split("</nav>")[0];
    assert.equal(list.match(/href="\/learn\/review\?period=\w+&theme=[a-z-]+"/g).length, 12);
  }
  const dated = [...page.matchAll(/href="(\/learn\/review\?period=week&theme=[a-z-]+&start=(\d{4}-\d{2}-\d{2}))"/g)];
  assert.equal(dated.length, 3);
  const revisit = await courseHtml(dated[1][1]);
  assert.ok(revisit.includes('dateTime="' + dated[1][2] + '"') && revisit.includes("&start=" + dated[1][2]));
});

test("phase17 every translated check can be reached from a language link with the correct verse and a clean return URL", async () => {
  const { translatedChecks } = await loadModule("../lib/explore/translated-checks.ts");
  const { checkLabels } = await loadModule("../lib/explore/check-labels.ts");
  for (const lang of localeIds.slice(1)) {
    const path = "/explore?passage=romans-16-3-5&verse=romans-16-4&lang=" + lang;
    const html = await courseHtml(path + "&notes=private-example");
    const check = translatedChecks["Romans 16:3–5"][lang];
    for (const value of [checkLabels[lang].title, check.question, ...check.choices, checkLabels[lang].check]) assert.ok(html.includes(value), lang + " " + value);
    assert.ok(textDownloads(html).some(text => text.endsWith(path) && !text.includes("private-example") &&
      [check.question, ...check.choices, check.explanation].every(part => text.includes(part))));
    const lesson = await courseHtml(translatedPath(lang, "promise", 1));
    assert.ok(lesson.includes('href="/explore?passage=genesis-12-1-9&lang=' + lang + '#understanding"'));
  }
  const invalid = await courseHtml("/explore?passage=romans-16-3-5&lang=es&lang=ar");
  assert.ok(invalid.includes("Check your understanding") && !invalid.includes("undefined.txt"));
});

test("overlapping passages, pastoral alternatives and cross-Testament connections", async () => {
  const page = await courseHtml("/explore?passage=john-20-1-18&verse=john-20-16");
  assert.ok(page.includes('href="/explore?passage=john-20-11-18&verse=john-20-16"'));
  for (const [verse, alternative] of [["genesis-39-12", "genesis-39-21"], ["matthew-18-6", "matthew-18-5"], ["matthew-5-43", "matthew-5-44"]]) {
    const html = await courseHtml("/learn/memorise?verse=" + verse);
    assert.ok(html.includes("Before you practise") && html.includes("/learn/memorise?verse=" + alternative + "&passage="));
  }
  const { testamentPairs, comparisonPath } = await loadModule("../lib/study/pairs.ts");
  for (const pair of testamentPairs) {
    const path = comparisonPath(pair.left, pair.right);
    const [left, right, desk] = await Promise.all([
      courseHtml("/explore?passage=" + scriptureKey(pair.left)), courseHtml("/explore?passage=" + scriptureKey(pair.right)), courseHtml(path),
    ]);
    assert.ok(left.includes(path) && right.includes(path) && desk.includes(pair.context) && desk.includes(pair.question), pair.title);
  }
});

test("discipleship plans, reflections, group returns and French edition notes", async () => {
  const [plan, today, journey, review, group, french] = await Promise.all([
    "/learn/plan?notes=private-example", "/today", "/learn/journey", "/learn/review?period=month",
    "/community/studies?group=psalms&session=2", "/explore?passage=psalm-13-1-6&lang=fr",
  ].map(courseHtml));
  for (const text of ["My discipleship plan", "Explore the Gospel", "Learn to pray", "Find hope", "Serve others", "7 days", "14 days", "30 days"]) assert.ok(plan.includes(text), text);
  assert.ok(!plan.includes("private-example"));
  for (const page of [today, journey, review]) assert.ok(page.includes('href="/learn/plan"'));
  for (const href of ["/today", "/learn/journey"]) assert.ok(group.includes('href="' + href + '"'));
  assert.ok(textDownloads(french).some(text => text.includes("WEB v. 5 · LSG v. 6")));
});

test("phase19 plan review links preserve focus, endpoints reject invalid sections and no notes are echoed", async () => {
  const [service, prayer, closing, invalid, badDay, privacy] = await Promise.all([
    "/learn/review?plan=service&days=7&week=1", "/learn/review?plan=prayer&days=14&week=2",
    "/learn/review?plan=hope&days=30&week=5&notes=private-example",
    "/learn/review?plan=service&days=14&week=3", "/learn/plan?plan=hope&days=7&day=8", "/privacy",
  ].map(courseHtml));
  assert.ok(service.includes("Serve others") && service.includes("James 2:1–5"));
  assert.ok(prayer.includes("/learn/plan?plan=prayer&days=14&day=8#plan-day"));
  assert.ok(closing.includes("Days 29–30") && !closing.includes("private-example"));
  assert.ok(invalid.includes("That plan section is unavailable"));
  assert.ok(badDay.includes("That plan link is unavailable"));
  assert.ok(privacy.includes("/study-tools#sheet") && privacy.includes("Remove saved draft"));
});

test("phase20 dashboards, chapter quizzes and day-specific reviews are connected", async () => {
  const [today, journey, quiz, fromPlan, review, arabic] = await Promise.all([
    "/today", "/learn/journey", "/learn/quiz", "/learn/quiz?plan=prayer&days=14&day=13&notes=private-example",
    "/learn/review?plan=service&days=30&week=5&day=30", "/learn/quiz?chapter=john-1&lang=ar",
  ].map(courseHtml));
  for (const page of [today, journey]) assert.ok(page.includes('href="/learn/quiz"') && page.includes("/study-tools#sheet"));
  assert.ok(quiz.includes("Chapter and verses") && quiz.includes("Revise my readings"));
  assert.ok(fromPlan.includes("/learn/plan?plan=prayer&days=14&day=13#plan-day") && !fromPlan.includes("private-example"));
  assert.ok(review.includes("/learn/plan?plan=service&days=30&day=30#plan-day"));
  assert.ok(arabic.includes('lang="ar" dir="rtl"') && arabic.includes("World English Bible · John 1:"));
});
