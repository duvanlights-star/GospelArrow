import Link from "next/link";
import { CopyInvitation } from "@/components/community/CopyInvitation";
import { OutreachArt } from "@/components/community/OutreachArt";
import { OutreachControls } from "@/components/community/OutreachLibrary";
import { FeaturedScripture } from "@/components/learn/Scripture";
import { outreachPath, type OutreachAction } from "@/lib/community/outreach";
import { readingPlans } from "@/lib/learn/devotions";
import { planHref } from "@/lib/learn/reading-schedule";
import { devotionVerse } from "@/lib/learn/readings";

const guides = {
  listen: {
    reflection: "James asks us to be quick to listen and slow to speak. What might you hear if you gave someone a little more time?",
    steps: [
      "Ask someone you know if they would like a few minutes to talk. Give them room to say no or choose another time.",
      "Let them finish at their own pace. If you have an idea that might help, ask whether they would like advice first.",
    ],
    alternative: "Offer to exchange a short text or voice note instead. Let them know there is no hurry to reply.",
    example: "Do you have time for a chat today? I’d be glad to listen. It’s fine if today doesn’t suit you.",
    href: "/learn/journeys?journey=neighbours", link: "Explore the neighbours journey",
  },
  "lend-a-hand": {
    reflection: "The widows in Joppa showed Peter the clothes Tabitha had made. What everyday skill could you offer a neighbour?",
    steps: [
      "Think of a neighbour you know and one everyday task you could help with, like bringing their recycling bin back after collection.",
      "Ask before helping and agree on what would be useful. If they decline, thank them for letting you know and leave it there.",
    ],
    alternative: "From home, offer to look up a bus time or the opening hours of a local shop. You don’t need anyone’s private details.",
    example: "I’ll be bringing my bin in after collection. Would it help if I brought yours in too? It’s fine either way.",
    href: "/learn?section=challenges&challenge=loving-neighbours", link: "Try the Loving Neighbours challenge",
  },
  "make-room": {
    reflection: "Peter urges his readers to welcome one another gladly. An open seat and a warm invitation can help someone feel they belong.",
    steps: [
      "At a gathering you already attend, look for a table with space to move around and room for someone to join you.",
      "Ask if they would like a seat. If they join you, introduce yourself and let them decide how much they want to talk.",
    ],
    alternative: "If gatherings are difficult, invite a friend to share a tea break by phone or text. Each of you can stay where you feel comfortable.",
    example: "There’s a seat beside me if you’d like some company. You’re welcome to join me.",
    href: "/community/groups?group=neighbours", link: "Visit Love for neighbours",
  },
  encourage: {
    reflection: "Paul calls us to share in each other’s joy and sorrow. How could a few words show a writer that you heard them?",
    steps: [
      "Take your time reading a testimony. Notice whether the writer is sharing joy, grief or a little of both.",
      "If comments are open and you’re signed in, you could leave one kind sentence. Let their story stay in their own words and avoid asking for personal details.",
    ],
    alternative: "You can pray privately for the writer. If there are no stories to read, pray for someone who is finding it hard to speak about their experience.",
    example: "Thank you for trusting us with your story. I’m grateful you chose to share it.",
    href: "/testimonies", link: "Browse testimonies",
  },
  "thank-a-creator": {
    reflection: "Paul pictures the church as a body in which even the eye needs the hand. Whose contribution have you enjoyed but never acknowledged?",
    steps: [
      "Choose something in the Talent Showcase. Notice one detail, perhaps a line in a poem or the way a melody changes.",
      "If comments are open and you’re signed in, tell the creator what you appreciated in your own words. Ask permission before reusing anyone’s work.",
    ],
    alternative: "Try a written piece or description if sound or images are hard to access. You can also quietly thank God for a creative person you know.",
    example: "Thank you for sharing your work. One detail that stayed with me was…",
    href: "/talents", link: "Visit the Talent Showcase",
  },
  "pray-together": {
    reflection: "Paul writes about the comfort we receive from God and can offer to others. Who might need that comfort today?",
    steps: [
      "Take a quiet moment with the prayer in Peace in hard times. Ask God to comfort someone who feels alone today.",
      "If you’d like to pray alongside others in chat, sign in and join the group. Keep names and other people’s circumstances private.",
    ],
    alternative: "Stay here and pray silently. A few words are enough, such as “God of comfort, please be near to everyone who is hurting today.”",
    example: "Would you like to take a quiet minute to pray for people facing a hard week? There’s no need to share any details.",
    href: "/community/groups?group=peace", link: "Visit Peace in hard times",
  },
} as const;

const link = "inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--accent-hover)] underline-offset-4 hover:underline";

function ActionScripture({ action }: { action: OutreachAction }) {
  const plan = readingPlans.find(item => item.slug === "follow-jesus");
  const reading = plan?.days.find(day => day.passage === action.passage);
  const excerpt = reading && devotionVerse({ ...reading, verse: action.verse, endVerse: "endVerse" in action ? action.endVerse : action.verse });
  return (
    <aside aria-label="Scripture and reflection" className="min-w-0">
      <FeaturedScripture reference={action.passage} excerpt={excerpt} />
      {plan && reading && (
        <div className="mt-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Related devotional</p>
          <Link className={link} prefetch={false} href={planHref(plan, plan.days.indexOf(reading) + 1)}>
            {reading.title} <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </aside>
  );
}

export function OutreachGuide({ action }: { action: OutreachAction }) {
  const guide = guides[action.slug];
  return (
    <article>
      <header className="mb-6 border-b border-white/10 pb-5">
        <div className="flex items-start gap-3 @md:gap-5">
          <div className="w-12 shrink-0 @md:w-20 @3xl:w-24"><OutreachArt action={action} /></div>
          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold tracking-widest text-[var(--teal)] uppercase">
              {action.setting === "online" ? "On GospelArrow" : "In your neighbourhood"}
            </p>
            <h1 className="ga-display text-3xl leading-tight text-[var(--cream)] @lg:text-4xl @4xl:text-5xl">{action.title}</h1>
          </div>
        </div>
        <p className="ga-reading-copy mt-3 mb-4 max-w-2xl leading-7 text-[var(--text-secondary)]">{guide.reflection}</p>
        <OutreachControls slug={action.slug} />
      </header>
      <div className="grid items-start gap-7 @3xl:grid-cols-[1.25fr_1fr] @5xl:gap-12">
        <section>
          <h2 className="ga-display text-2xl text-[var(--cream)]">Give it a try</h2>
          <ol className="mt-3 list-outside list-decimal space-y-3 pl-5 leading-7 marker:font-bold marker:text-[var(--accent-hover)]">
            {guide.steps.map(step => <li key={step} className="ga-reading-copy pl-2">{step}</li>)}
          </ol>
          <Link href={guide.href} prefetch={false} className={link + " mt-1"}>{guide.link} <span aria-hidden="true">→</span></Link>
          <div className="my-4 rounded-xl bg-[var(--teal-glow)] px-4 py-3">
            <h3 className="text-sm font-bold text-[var(--teal)]">Another way</h3>
            <p className="ga-reading-copy mt-1 text-sm leading-6">{guide.alternative}</p>
          </div>
          <details className="group border-y border-white/10">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-semibold text-[var(--cream)] [&::-webkit-details-marker]:hidden">
              Find words to use
              <span className="text-lg group-open:hidden" aria-hidden="true">+</span>
              <span className="hidden text-lg group-open:inline" aria-hidden="true">−</span>
            </summary>
            <label className="block text-sm text-[var(--text-secondary)]">
              Edit this example
              <textarea rows={4} autoComplete="off" className="ga-control ga-reading-copy mt-2 block w-full resize-y p-3 text-base leading-6 text-[var(--text-primary)]"
                defaultValue={guide.example} aria-describedby="example-note" />
            </label>
            <p id="example-note" className="mt-2 mb-4 text-xs leading-5 text-[var(--text-secondary)]">
              Leave personal details out. GospelArrow won’t save or send these words.
            </p>
          </details>
        </section>
        <ActionScripture action={action} />
      </div>
      <section className="ga-surface mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-[var(--accent-hover)]">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className="ga-display text-xl text-[var(--cream)]">Invite a friend to try this</h2>
          <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">Copy just the public guide link. Your edits and library choices stay out of the invitation.</p>
        </div>
        <CopyInvitation path={outreachPath(action.slug)} label="Copy invitation" />
      </section>
    </article>
  );
}
