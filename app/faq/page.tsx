import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { communityConfig } from "@/lib/discord/community";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Quick answers about GospelArrow sign-in, posting approval, Fellowship Chat and the Talent Rise preview.",
};

const answerLink = "font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white";
const sections: { id: string; title: string; questions: { id: string; question: string; answer: ReactNode }[] }[] = [
  {
    id: "getting-started", title: "Getting started", questions: [
      {
        id: "sign-in", question: "Do I need an account, and how do I sign in?",
        answer: <p>You can browse public content without an account. <Link href="/login" className={answerLink}>Sign in with Google</Link> to submit a talent or testimony, comment, react, or participate in Fellowship Chat when those features are available to your account. If you already have an account, choose the same Google account you used before. If you cancelled the sign-in, return to GospelArrow and select “Continue with Google” again.</p>,
      },
      {
        id: "bible-reading", question: "Where can I start reading the Bible?",
        answer: <p>Try <Link href="/learn?lesson=gospel" className={answerLink}>The Gospel</Link> or the seven-day <Link href="/learn?section=plans&plan=meet-jesus&day=1" className={answerLink}>Meet Jesus plan</Link>. Select a passage to read it here in the World English Bible. For a shorter visit, open <Link href="/learn?section=daily" className={answerLink}>today’s devotional</Link>. Select Save on any reading to keep it in <Link href="/learn?section=library" className={answerLink}>My library</Link>.</p>,
      },
      {
        id: "gospel-languages", question: "Can I read or share the Gospel in another language?",
        answer: <><p>Choose <Link href="/gospel" className={answerLink}>a Gospel guide</Link> in English, Spanish, Portuguese, French, Swahili or Arabic. Each guide tells the story in its own words. Open a reference to read the World English Bible passage in English. You can also study in six languages. Most other pages are in English.</p><p className="mt-2">Use Save as text for a small offline copy, including all five passages. Copy link gives you the public address for that language. Ask before sharing it with someone.</p></>,
      },
      {
        id: "discipleship", question: "Can we study together in different languages?",
        answer: <><p>Open <Link href="/discipleship" className={answerLink}>Follow Jesus together</Link> in your language. Select a second language to compare the reflections, questions, practices and prayers. The full English passages are available here. Links to Bible.com open the passage in the other languages.</p><p className="mt-2">Mark any session complete to keep your place across languages in this browser. You can undo that choice or reset all four session marks. This course has its own progress, separate from My library. Save all four sessions as text for offline reading.</p></>,
      },
      {
        id: "church-partnerships", question: "How can our church lead a study with another group?",
        answer: <p>Ask a group you know if they’d like to take part. Open <Link href="/churches" className={answerLink}>Church partnerships</Link>, choose the session and both languages, then build your meeting kit. Review the invitation before sharing it yourself. Arrange any date and contact details privately. GospelArrow does not send invitations or register either church.</p>,
      },
      {
        id: "courses", question: "Can I follow a longer Bible course?",
        answer: <><p>Choose one of three <Link href="/courses" className={answerLink}>deeper Bible courses</Link> in six languages. Change language at the top of a lesson to stay with the same passage. The shorter translated guides include questions, teaching and a prayer. Read the World English Bible here or follow a Bible.com link to read in another language. The English lesson also has a verse selector and expanded commentary.</p><p className="mt-2">Mark a lesson complete to pick it up again a week later. When you mark it reviewed, the next suggested review is 30 days later. The marks stay in this browser. You can also <Link href="/courses#schedule" className={answerLink}>plan your weeks</Link> and download a calendar file. Import it only once.</p></>,
      },
      {
        id: "today", question: "Where can I start today?",
        answer: <p><Link className={answerLink} href="/today">My Day with God</Link> gathers today’s reading, a prayer, verse reviews and a weekly practice. It suggests unfinished readings in your library focus, giving saved readings priority. Changing a preview leaves that focus alone until you choose to use it in My library.</p>,
      },
      {
        id: "discipleship-journey", question: "Where can I see my next reading and review my progress?",
        answer: <p><Link className={answerLink} href="/learn/journey">My discipleship journey</Link> gathers your completed devotionals, saved readings, focus and this browser’s memory verses. You can change focus without losing your reading marks. For an optional weekly or monthly pause, open <Link className={answerLink} href="/learn/review">Spiritual growth review</Link>. All the questions are optional. On My Day and individual devotionals, Download this Bible study saves the passage, questions and prayer for offline reading.</p>,
      },
      {
        id: "reflections", question: "Who sees my weekly reflections?",
        answer: <p><Link className={answerLink} href="/learn/reflections">Weekly reflections</Link> offers three optional questions about the reading, the past week and a next step. Your words stay on the page. Download a text copy before leaving if you want to keep them. The file is readable by anyone who can open it.</p>,
      },
      {
        id: "learning-path", question: "Can I fit a reading around my day?",
        answer: <p>In <Link href="/learn/path" className={answerLink}>My learning path</Link>, pick a focus, choose five, ten or twenty minutes and say who’s reading. Your six readings use completion marks from My library. A new focus is a preview until you choose to use it in My library. You can download the plan for offline use.</p>,
      },
      {
        id: "memorise", question: "How do I practise a verse in context?",
        answer: <p>Choose a passage in the <Link href="/explore" className={answerLink}>Scripture explorer</Link>, follow a word and select a verse. In <Link href="/learn/memorise" className={answerLink}>Memorise Scripture</Link>, hide words or type what you remember. Save a verse and rate your recall to set a review date in this browser. Come back here to review it.</p>,
      },
      {
        id: "church-support", question: "How can I ask my church for help or offer support?",
        answer: <p>For a meal, an errand, a listening ear, company, practical help or prayer, choose a role and a need in <Link href="/churches/support" className={answerLink}>Church community support</Link>. Copy a suggested message for someone you trust or download a plan for meeting regularly. Arrange the details privately with their agreement. GospelArrow doesn’t contact anyone.</p>,
      },
      {
        id: "study-tools", question: "Can I search and compare Bible passages?",
        answer: <p>Open <Link href="/study-tools" className={answerLink}>Bible study tools</Link> to search our selected World English Bible readings. Type a phrase or a reference, then open a match in either column. Choose a guided comparison or pick two readings yourself. Add verses with the plus button and download your study sheet before leaving. The notes disappear when you leave or reload.</p>,
      },
      {
        id: "family", question: "Can we study together at home?",
        answer: <p><Link href="/family" className={answerLink}>Family Bible time</Link> gives a trusted adult four short sessions to lead. Choose questions for younger children, older children or mixed ages. Everyone can pass. No child needs to join the site or share an answer online.</p>,
      },
      {
        id: "leadership", question: "How do I practise leading a group?",
        answer: <p>Choose a situation in <Link href="/churches/leadership" className={answerLink}>Church leadership development</Link>. Explore different responses, try a practice and use the debrief questions with a trusted leader. The activities offer coaching and do not award a qualification.</p>,
      },
      {
        id: "mentoring", question: "Will GospelArrow introduce me to a mentor?",
        answer: <p>The <Link href="/mentorship" className={answerLink}>mentoring guide</Link> is for adults who already know one another. We do not match or vet mentors. Ask a trusted Christian or a church leader you know. Anyone can decline or stop meeting. For young people, use your church’s supervised youth programme.</p>,
      },
      {
        id: "leader-resources", question: "What can I take to a group study?",
        answer: <p>Open <Link href="/churches/leaders" className={answerLink}>Church leader resources</Link>. Choose a reading and meeting length. Print or download the leader guide for preparation and the participant handout for the group. You can use these without an account.</p>,
      },
      {
        id: "accessibility", question: "How do I make reading more comfortable?",
        answer: <p>Open the Aa accessibility settings to enlarge text, increase contrast or reduce animation. Reset settings returns to your device preferences. In a Gospel guide, Listen reads the introduction, five reflections, prayer and next step aloud if your browser offers an on-device voice for that language. You can also use your screen reader or save the text.</p>,
      },
      {
        id: "quizzes-and-challenges", question: "Can I try a quiz or challenge with a friend?",
        answer: <><p>Choose a <Link href="/learn?section=quizzes" className={answerLink}>Bible quiz</Link> or a <Link href="/learn?section=challenges" className={answerLink}>discipleship challenge</Link>. Anyone can take part. Copy the link to invite a friend to the same topic. They start with their own answers and progress.</p><p className="mt-2">Open the passage as you go, then check each answer for an explanation. Leaving the quiz ends your attempt. You can mark the quiz or each challenge step complete in My library. Return there to pick up at the first unfinished step.</p></>,
      },
      {
        id: "reading-progress", question: "How do I keep my place or change my reading preferences?",
        answer: <><p>Choose Mark complete at the end of a reading. The same devotional counts toward every plan that includes it. Open <Link href="/learn?section=library" className={answerLink}>My library</Link> to continue at the first unfinished reading, undo a completion, choose a focus or switch to larger text.</p><p className="mt-2">While signed out, your library stays in this browser, where others using it can see it. Sign in to save to a separate account library across devices. Guest choices stay here. Use Clear library to reset the library you have open.</p></>,
      },
      {
        id: "talent-rise", question: "How is Talent Rise different from the talent showcase?",
        answer: <p>The <Link href="/talents" className={answerLink}>talent showcase</Link> contains approved work shared on GospelArrow. <a href="/talent" className={answerLink}>Talent Rise</a> is a separate creative-community preview: its posts, comments, and follows stay in your browser, are not shared with other visitors, and do not use your GospelArrow account. Its sample creators are fictional.</p>,
      },
    ],
  },
  {
    id: "sharing", title: "Sharing your work", questions: [
      {
        id: "what-to-share", question: "What can I post?",
        answer: <p>Share a talent—such as music, teaching, writing, or creative work—or a personal testimony of faith. Give it a clear title and enough context for others to understand it. You may include a supported YouTube link or an optional image when uploads are enabled. Share only material you own or have permission to use, and leave out private information. The <Link href="/posting-guide" className={answerLink}>posting guide</Link> has examples and a simple checklist.</p>,
      },
      {
        id: "pending-post", question: "Why is my post pending instead of appearing publicly?",
        answer: <p>When submission review is enabled, new posts wait for a moderator before appearing in the public listings. Pending does not mean rejected. Check <Link href="/my-submissions" className={answerLink}>My submissions</Link> for your post’s status and any feedback.</p>,
      },
      {
        id: "requested-changes", question: "What should I do if a moderator requests changes?",
        answer: <p>Open <Link href="/my-submissions" className={answerLink}>My submissions</Link>, read the feedback on the pending post, and update its title or description. Choose “Save and resubmit” to return it to the review queue. Approved posts are not hidden simply because the writing could be improved or they were not selected for the homepage spotlight; separate safety moderation still applies.</p>,
      },
    ],
  },
  {
    id: "chat-and-help", title: "Chat and help", questions: [
      {
        id: "my-week", question: "How do I keep going with a weekly guide?",
        answer: <><p>Open <Link href="/learn/week" className={answerLink}>this week’s Bible guide</Link> for three short practices. GospelArrow features a different guide each Monday at midnight UTC. You can work through any guide at your own pace. Save it or mark a practice complete to find it in <Link href="/learn?section=library" className={answerLink}>My library</Link>. Unsave keeps your completed practices. Use Undo next to a practice to change it.</p><p className="mt-2">The homepage suggests an unfinished guide, Bible study, challenge, journey or devotional plan based on what you’ve marked complete. For an optional reminder, choose your local day and time under Weekly reading reminder. Import the .ics file once to add four ten-minute readings. Set alerts or remove the series in your calendar.</p></>,
      },
      {
        id: "support-a-member", question: "How do I encourage someone or save a post?",
        answer: <><p>Visit <Link href="/community/encourage" className={answerLink}>Encourage someone</Link> to read a testimony or explore a creative gift. You can copy a draft if comments are open. Sign in before pasting it into the post’s comment box. Only choose Post comment when you’re ready to share it publicly.</p><p className="mt-2">Choose Save post on a testimony or talent to bookmark it in My library. Other guests using the same browser can see guest bookmarks. A post that is no longer approved can still be removed from your library.</p></>,
      },
      {
        id: "personal-prayer", question: "Can I keep a private prayer journal?",
        answer: <p>Sign in before writing in your <Link prefetch={false} href="/journal" className={answerLink}>prayer journal</Link> to return to prayers, mark answers or delete entries. A guest prayer disappears when you leave, reload or sign in. Leave out sensitive details. For a starting point, read <Link href="/learn/encouragement" className={answerLink}>today’s encouragement</Link>.</p>,
      },
      {
        id: "study-groups", question: "Can I study without joining a group?",
        answer: <p>Yes. Choose a <Link href="/community/studies" className={answerLink}>Bible study</Link> and read any session. Save your progress by marking sessions complete. If you choose to join, all three sessions share one conversation. Current and future group members and moderators can read messages. Leaving keeps your earlier messages in the group.</p>,
      },
      {
        id: "outreach", question: "How do outreach and achievements work?",
        answer: <p>Choose an <Link href="/community/outreach" className={answerLink}>outreach action</Link>. Adapt an example in your own words and ask what would help. Nothing is sent automatically. Mark activities complete to see them in <Link href="/learn/achievements" className={answerLink}>My achievements</Link>. Undoing progress updates badges. Prayers, messages and quiz scores never count.</p>,
      },
      {
        id: "prayer-groups", question: "Who can see a prayer group?",
        answer: <><p>Anyone can read the prayer and Scripture. To see the conversation, visit <Link href="/community/groups" className={answerLink}>Prayer groups</Link>, choose a group, sign in and select Join this prayer group. Any active member can join. Other members of that group, including those who join later, and moderators can read messages.</p><p className="mt-2">Use Reply to respond to a message in that conversation. Select Send when you’re ready. Leave names and private details out. To leave, choose Leave group and confirm. Messages stay there unless you delete them before leaving.</p></>,
      },
      {
        id: "prayer-calendar", question: "How do weekly prayer times work?",
        answer: <p>Choose a time in the <Link href="/community/events" className={answerLink}>prayer calendar</Link>. Anyone can follow the 15-minute guide. The gatherings are self-guided and attendance varies. Save event keeps the date in My library. Download .ics lets you add that one date to your own calendar. Neither action joins a group or publishes an attendance list.</p>,
      },
      {
        id: "journeys", question: "How do I start a spiritual growth journey?",
        answer: <p>Choose a theme in <Link href="/learn/journeys" className={answerLink}>Spiritual growth journeys</Link>. Each of the five stages includes a Bible passage, reflection, practice and prayer. You can skip a stage and return from My library. Completing a stage leaves your reading plan progress unchanged.</p>,
      },
      {
        id: "fellowship-chat", question: "How do I join Fellowship Chat?",
        answer: <p>Open the <Link href="/community" className={answerLink}>Community Forum</Link> and sign in with Google. You can read and join the conversation right here on GospelArrow. Choose Discuss in Fellowship Chat on a reading to open its question. You can also choose Prayer or Encouragement. Use question adds the prompt to an empty draft for you to edit. Select Send to post. Enter also sends a new Fellowship Chat message. For replies, prayer groups and Bible study groups, use the Send button. Shift+Enter adds a new line. Other members can read what you share, so keep private details out of chat.</p>,
      },
      {
        id: "discord-sign-in", question: "Why does a voice-room link ask me to sign in to Discord?",
        answer: <p>Voice-room links open Discord in a separate tab. Discord has its own account, server membership, and microphone controls. Your Google sign-in here does not sign you in to Discord. You can leave Discord separate and continue using Fellowship Chat on GospelArrow.</p>,
      },
      {
        id: "report-and-contact", question: "How do I report a concern or get help?",
        answer: <p>Sign in and use the report action on the relevant post, comment, or Fellowship Chat message to send a concern to moderators. For website, account, or privacy questions, see the available details on <Link href="/contact" className={answerLink}>Contact</Link>. You can also read the <Link href="/community-guidelines" className={answerLink}>community guidelines</Link> and <Link href="/privacy" className={answerLink}>privacy notice</Link>. Never share passwords or sign-in codes.</p>,
      },
    ],
  },
];

export default function FaqPage() {
  const { rooms } = communityConfig(process.env);
  return <AppShell><article className="mx-auto max-w-3xl">
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">A little help</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Frequently asked questions</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">Quick answers to help you feel at home. Choose a question to read more.</p>
      <nav aria-label="FAQ topics" className="mt-5 flex flex-wrap gap-2">{sections.map((section) => <a key={section.id} href={`#${section.id}`} className="rounded-full border border-white/15 bg-[var(--bg-secondary)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-white">{section.title}</a>)}</nav>
    </header>
    <div className="mt-8 space-y-8">{sections.map((section) => <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-24">
      <h2 id={`${section.id}-title`} className="mb-3 text-lg font-bold">{section.title}</h2>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-secondary)]">{section.questions.filter(item => item.id !== "discord-sign-in" || rooms.length > 0).map((item) => <details key={item.id} id={item.id} open={item.id === "sign-in"} className="group scroll-mt-24 border-b border-white/10 last:border-b-0">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 text-sm font-semibold leading-6 transition hover:bg-white/[0.025] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] [&::-webkit-details-marker]:hidden"><span>{item.question}</span><svg aria-hidden="true" viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 fill-none stroke-current text-[var(--text-muted)] transition-transform group-open:rotate-180"><path d="m6 9 6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
        <div className="px-5 pb-5 text-sm leading-7 text-[var(--text-secondary)]">{item.answer}</div>
      </details>)}</div>
    </section>)}</div>
    <section className="mt-8 rounded-xl border border-white/10 bg-black/10 p-5"><h2 className="font-bold">Ready to join in?</h2><p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Start with a conversation, or take a look at the guide before sharing your own story.</p><div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm"><Link href="/community" className={answerLink}>Visit the Community Forum</Link><Link href="/posting-guide" className={answerLink}>Read the posting guide</Link></div></section>
  </article></AppShell>;
}
