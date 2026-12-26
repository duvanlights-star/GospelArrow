import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { loadSitePublicInfo } from "@/lib/site-public-info-server";
import { communityConfig } from "@/lib/discord/community";

export const metadata: Metadata = {
  title: "Privacy",
  description: "See what other visitors can read, what GospelArrow stores and how to manage your profile and posts.",
};

const linkStyle = "font-semibold text-[var(--accent-hover)] underline underline-offset-4 hover:text-white";
const heading = "mb-1 text-lg font-bold text-white";

export default async function PrivacyPage() {
  const { info, available } = await loadSitePublicInfo();
  const { serverId, inviteUrl } = communityConfig(process.env);
  return <AppShell><article className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Your information</p>
    <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Privacy notice</h1>
    <div className="mt-6 space-y-6 text-sm leading-7 text-[var(--text-secondary)]">
      <section className="rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-glow)] p-5">
        <h2 className={heading}>What other people can see</h2>
        <p>Anyone can read approved talents, testimonies and public comments, even without signing in. Fellowship Chat is a shared conversation. Leave out personal contact details, birthdays and confidential prayer requests.</p>
        <p className="mt-3">Joining a <Link href="/community/groups" className={linkStyle}>prayer group</Link> or <Link href="/community/studies" className={linkStyle}>Bible study group</Link> saves your choice privately with your account. Any active member can join a group. Group members, including future members, and moderators can read its messages. Replies link to the original message in the same conversation. They are visible to the same audience. Please keep requests general.</p>
        <p className="mt-3">Leave group removes your membership. It leaves earlier messages in place. Delete your own messages before leaving if you want to remove them. Clearing My library keeps your group memberships.</p>
        <p className="mt-3">To hide your profile, open <Link href="/profile" className={linkStyle}>Edit My Profile</Link>, clear “Show my profile to the community” and save. Your approved posts can still appear publicly. Images shared by direct link may still be accessible.</p>
      </section>
      <section>
        <h2 className={heading}>Account and profile</h2>
        <p>When you sign in with Google, GospelArrow receives an account identifier and basic profile information. We store the profile details you provide, such as your display name, username, biography, ministry area, growth goal, profile picture and links. These can appear on your public profile.</p>
      </section>
      <section id="prayer-journal" className="scroll-mt-24">
        <h2 className={heading}>Prayer journal</h2>
        <p>As a guest, you can write a temporary prayer. It disappears when you leave the journal, reload or sign in. GospelArrow does not save it to your browser library or send it to Supabase.</p>
        <p className="mt-2">When signed in, you save entries in Supabase under your own account. They are separate from chats and profiles. Other members cannot read them. People with privileged database access may be able to read them. Leave out sensitive details about yourself and others.</p>
        <p className="mt-2">You can edit or delete individual prayers in your <Link href="/journal" prefetch={false} className={linkStyle}>journal</Link>. Clearing your library leaves the journal intact. Deleted entries can remain in GospelArrow’s protected daily database snapshots until they rotate out after seven calendar days.</p>
      </section>
      <section>
        <h2 className={heading}>Saved readings and preferences</h2>
        <p>The Aa accessibility settings apply across the site in this browser, including on shared devices. Use Reset settings to remove those choices. Gospel guide audio uses an available on-device voice and reads only the guide. Copy link copies the public guide address without account details. Text downloads stay wherever you save them.</p>
        <p className="mt-2"><Link href="/today" className={linkStyle}>My Day with God</Link> uses the same library marks and this browser’s verse review dates. A path preview stays in memory during this visit and clears on a full reload. <Link href="/learn/reflections" className={linkStyle}>Weekly reflections</Link>, <Link href="/learn/review" className={linkStyle}>spiritual growth reviews</Link> and understanding checks keep what you type or select on the page. GospelArrow doesn’t send those answers to an account or publish them. Downloaded reflections and reviews include your words, so save them somewhere private. <Link href="/learn/journey" className={linkStyle}>My discipleship journey</Link> uses the marks you already made. Care links are chosen by the reading and carry no answers.</p>
        <p className="mt-2"><Link href="/learn/path" className={linkStyle}>My learning path</Link> uses the focus and completed readings in My library. You can remember the time and group setting separately in this browser. Use Reset time and company on the path to remove them. <Link href="/learn/memorise" className={linkStyle}>Memorise Scripture</Link> keeps saved verse references and review schedules in this browser. Use Remove verse for each saved verse. Other people using this browser can see these choices, even after you sign out or clear My library. Typed practice answers stay on the page.</p>
        <p className="mt-2">Links can include the verse, passage or type of church support selected. These choices may appear in browser history or request logs. The <Link href="/churches/support" className={linkStyle}>church support</Link> planner does not ask for names or send messages. Share copied text and downloaded plans only with people you choose.</p>
        <p className="mt-2">Your <Link href={{ pathname: "/learn/plan" }} className={linkStyle}>discipleship plan</Link> uses the reading marks in My library. You can remember the plan length separately in this browser. Plan and review links can include a reading focus, length, week and day. Anyone who can see your history may see those choices. Your written answers stay out of the links.</p>
        <p className="mt-2">The <Link href="/study-tools" className={linkStyle}>Bible study tools</Link> search passages in your browser. A comparison link can include the passages, selected verse and language. It does not include your search or study notes.</p>
        <p className="mt-2">You can download a study sheet or choose to save drafts in this browser. Each draft keeps its name, the two passages in order, the selected verse, language, marked verses and notes. Drafts and searches stay on this browser and do not sync to your account. Anyone using this browser can read saved drafts, even after sign-out. To remove one, open <Link href="/study-tools#sheet" className={linkStyle}>your study sheet</Link>, choose Show my drafts and then Remove saved draft. Anyone with a downloaded copy can read it.</p>
        <p className="mt-2">Family links can include a week and question group. Leadership links can include the module. Exercise answers are not saved or sent.</p>
        <p className="mt-2">The <Link href="/courses" className={linkStyle}>deeper Bible courses</Link> share completion and review dates across all six languages in this browser, even when you sign in. Other users of the browser can see them. Reset course progress removes these marks separately from My library. Calendar dates stay on your device unless you import or share the file. Imported events follow your calendar settings. Mentoring and leader guides use public lesson choices. No notes or mentor contact details are requested. Copying an invitation or verse places it on your clipboard without sending it.</p>
        <p className="mt-2">Choosing a study language or completing a course lesson sets the language for this tab. The “Remember” checkbox saves your choice in this browser for later visits. Clear that checkbox to forget it. A study link in a download may include the language and verse. It never includes your answers.</p>
        <p className="mt-2">The four <Link href="/discipleship" className={linkStyle}>discipleship sessions</Link> use separate progress marks in this browser, even when signed in. Other people using it can see these marks. Use Reset progress in the course to remove them. The church meeting planner puts only the session and language choices in the plan link. Copying an invitation does not send it. Bible.com is a separate site with its own privacy practices. Its pages open only when you follow a Scripture link.</p>
        <p className="mt-2">While signed out, saved readings, weekly guides, community bookmarks, prayer times and outreach actions, weekly practices, study, journey and reading progress, quiz and challenge completions, reading focus and text size stay in this browser. Anyone using the same browser while signed out can see them. Signing in opens a separate library stored with your account in Supabase. Guest choices are not copied to your account.</p>
        <p className="mt-2">The homepage uses your library to suggest an unfinished activity. You choose which steps to mark complete. GospelArrow stores a bookmark as a post ID. When you revisit My library, it checks that the post is still approved before displaying its title. Saving a post never sends a notification to its author.</p>
        <p className="mt-2">Drafts on <Link href="/community/encourage" className={linkStyle}>Encourage someone</Link> stay on that page until you leave. Copy reply puts the text on your device’s clipboard. Check the text before pasting it anywhere. Comments you choose to post are public.</p>
        <p className="mt-2">The weekly guide can create an optional calendar file on your device. GospelArrow does not receive your reminder time or sign you up for emails. Imported entries follow your calendar’s sharing settings. Remove them in your calendar.</p>
        <p className="mt-2">Quiz answers and scores stay on the quiz page. If you mark a quiz or challenge step complete, your library records which one you finished. Achievements reflect the activities you mark complete. They stay off your public profile. Outreach examples are yours to edit and are never sent automatically. Copied invitations contain a public link without your progress or draft message.</p>
        <p className="mt-2">Your library is separate from your public profile. In <Link href="/learn?section=library" className={linkStyle}>My library</Link>, choose Clear library to remove saves, progress and preferences from the current library. Clearing the account library resets it on all your devices. Saving a prayer time does not publish an RSVP. Downloading a calendar file puts a separate copy on your device. Opening a discussion passes the reading link to Fellowship Chat. Only messages you send appear in the conversation.</p>
      </section>
      <section>
        <h2 className={heading}>Community activity and moderation</h2>
        <p>GospelArrow stores posts, images, video references, comments, chat messages and reactions to show your contributions and provide notifications. We use reports and moderation records to review concerns and prevent spam. Reports go to the moderation team.</p>
        <p className="mt-2">You can edit eligible comments, remove your reactions and delete your own chat messages. Visit <Link className={linkStyle} href="/my-submissions">My submissions</Link> to check post reviews or <Link className={linkStyle} href="/profile#account-appeal">your profile</Link> for account appeals.</p>
      </section>
      <section>
        <h2 className={heading}>Services we use</h2>
        <p>Supabase provides sign-in, database and file storage services. YouTube hosts the videos shared here. When you play a video or visit a linked publisher, that service handles your visit under its own privacy policy.</p>
        {(serverId || inviteUrl) && <p className="mt-2">Discord links open separately. Discord manages server membership, messages and calls on its service.</p>}
        <p className="mt-2">The separate Talent Rise preview saves activity in your browser and does not use your GospelArrow account.</p>
      </section>
      <section>
        <h2 className={heading}>Reliability and recovery</h2>
        <p>When a page fails, GospelArrow can send the type of error, the page pattern and a numeric error reference to our hosting logs and staff error history. Reports omit message text, account details and URL queries. The service uses a coded network address to limit repeated reports.</p>
        <p className="mt-2">We make daily recovery copies of application records, including posts, private reading choices and account profiles. We keep up to seven daily database snapshots and seven encrypted local copies. Local copies also include uploaded images. Records you change or remove may remain in earlier recovery copies until those copies rotate out.</p>
      </section>
      <section>
        <h2 className={heading}>Data retention</h2>
        <p>Hiding a profile changes its visibility. Your account data stays stored. Moderation records can include information about hidden content.</p>
        <p className="mt-2 whitespace-pre-line">{available ? info.retention_notice || "GospelArrow has not published a general retention schedule for account or community data." : "The retention notice could not be loaded."}</p>
      </section>
      <section id="privacy-requests" className="scroll-mt-24">
        <h2 className={heading}>Privacy requests and help</h2>
        {info.operator_name && <p>GospelArrow is operated by {info.operator_name}{info.operator_country && ` in ${info.operator_country}`}.</p>}
        {!available ? (
          <p role="status">Contact information could not be loaded. <a className={linkStyle} href="/privacy">Try again</a></p>
        ) : info.contact_email ? (
          <p>To request access, a correction or deletion, email <a href={`mailto:${info.contact_email}`} className={`break-all ${linkStyle}`}>{info.contact_email}</a>. Never include passwords or sign-in codes.</p>
        ) : (
          <p>GospelArrow currently has no public email for data requests. You can update your profile directly. If a post, comment or chat message exposes personal information, sign in and choose Report on that item.</p>
        )}
        <Link href="/contact" className={`mt-2 inline-block ${linkStyle}`}>Contact and reporting options</Link>
      </section>
    </div>
  </article></AppShell>;
}
