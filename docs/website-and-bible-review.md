# GospelArrow website and Bible editorial review

## Prayer groups, events and journeys

The three groups share their slugs with the journeys and weekly schedule. The first reading of each journey anchors the corresponding prayer guide. Review Scripture in context and keep practical steps optional. Avoid asking anyone to disclose personal or third-party circumstances.

Use the event occurrence’s UTC date in saved items, invitations and calendar files. Local dates can differ. The calendar describes self-guided prayer times without promising a live host. Check an ended invitation, a time-zone change, a skipped stage and a removed saved event before release.

Group messages use their own channels. Membership is private and independent of reading progress. Reply links stay in the same room and the text of the original is never copied into the reply. Run the chat and membership tests alongside the public page checks. See [the migration guide](../supabase/MIGRATION_GUIDE.md) for the transactional database checks.

## Bible quizzes and discipleship challenges

Each topic in `lib/learn/practice.ts` pairs five questions with a five-step challenge. Check each answer and explanation against the full World English Bible reading. Keep each practice optional, specific and safe to try privately. The prayer and discussion come from the linked devotional. When the reading changes, review all three together.

Keep published topic slugs and step numbers stable because readers use them to resume in My library. Add new topic slugs to the invitation allowlist. Run `npm run test:reliability` for verse evidence, scoring, progress and invitation checks. Run `npm run test:smoke` against a running site to check the published links and every challenge step. Try a wrong answer, a retry, an out-of-order completion and an undo on a phone-sized screen.

## Review responsibilities

| Team | Responsibility | Handoff |
| --- | --- | --- |
| Bible editorial | Read the full passage, distinguish quotations from commentary, and check historical claims against sources. | Supply a lead reading, supporting references, an open question and a prayer. Flag interpretation that depends on a particular church tradition. |
| Website | Design, implement and maintain the public reader and editor. | Give the reviewer a direct link to the lesson and a phone preview. Preserve the last published version when editing a draft. |
| Shared review | Check the published wording against the draft, test keyboard access and verify that the right passage opens from each link. | Record any unresolved editorial or technical issues before release. |

## Reviewing the six lessons

| Lesson | Read in context | Featured verse | Question for the editor |
| --- | --- | --- | --- |
| The Gospel · `/learn?lesson=gospel` | [Luke 19:1–10](https://www.biblegateway.com/passage/?search=Luke+19%3A1-10&version=WEB) | Luke 19:10 | Does the lesson distinguish Jesus’ welcome from Zacchaeus’s response? |
| Life in the Spirit · `/learn?lesson=spirit` | [John 3:1–17](https://www.biblegateway.com/passage/?search=John+3%3A1-17&version=WEB) | John 3:6 | Can someone new to the Bible follow Nicodemus’s question? |
| Kingdom Living · `/learn?lesson=kingdom` | [Matthew 6:19–34](https://www.biblegateway.com/passage/?search=Matthew+6%3A19-34&version=WEB) | Matthew 6:21 | Does the application make space for both giving and receiving practical help? |
| The Resurrection · `/learn?lesson=resurrection` | [Luke 24:1–12](https://ebible.org/eng-web/LUK24.htm) | Luke 24:6 | Does the lesson distinguish the women’s report from the disciples’ later encounter with Jesus? |
| Love Your Neighbour · `/learn?lesson=neighbour` | [Luke 10:25–37](https://ebible.org/eng-web/LUK10.htm) | Luke 10:37 | How does Jesus turn the lawyer’s question around? |
| Learning to Pray · `/learn?lesson=prayer` | [Matthew 6:5–13](https://ebible.org/eng-web/MAT06.htm) | Matthew 6:11 | Does the reflection include the needs of others? |

The readings use the World English Bible. The source links above open the full passages. Use the lesson paths relative to your local or deployed site.

In the Learn editor, put the opening passage on the first line of the Scripture field and each additional reference on a separate line. A new passage will have a reading link. An excerpt appears only if the passage matches a verified entry in `lib/learn/scripture.ts`. Check the quotation, version and verse number before adding another entry. In a Christian history biography, use a passage for reflection and check the historical facts separately.

Built-in lessons and biographies live in `lib/learn/defaults.ts`. Published editor entries with the same slug take precedence. Check the public page when making a change to the defaults. If the content service is unavailable, the reader uses the built-in collection.

## Daily readings and plans

The homepage and `/learn?section=daily` show the same reading. The date changes at midnight UTC in a repeating 30-day cycle. The plans have fixed day links in `/learn?section=plans`. Meet Jesus covers the first week of Follow Jesus. Readers can continue with day 8 after the first plan. No account or reading history is required.

The reflections, practical steps and prayers live in `lib/learn/devotions.ts`. Preserve the order so existing day links keep their meaning. Review each selection against the complete passage and choose the featured verse or range with `verse` and optional `endVerse`. Historical sources for the eight Kingdom Messengers are in `components/learn/HistoricalSource.tsx`.

### Saved readings and discussion

Keep each published reading’s slug stable. A devotional has one completion across the daily reading and both plans. Check that the first unfinished day opens from `/learn?section=library` and that removing a save leaves completion unchanged. Guest items stay in the current browser. Account items use a separate private library.

Review each question in `lib/learn/guidance.ts` alongside the passage it names. Use open questions readers can answer without disclosing personal details. Check all four reading focuses with `npm run test:reliability`. A rewritten chapter gets a general question and drops out of curated suggestions until reviewed. An unavailable link offers the daily question. Opening Fellowship Chat leaves the draft untouched. Members can add the question to an empty draft before choosing whether to send it.

### Updating the passage collection

GospelArrow includes selected passages from [World English Bible Classic](https://ebible.org/eng-web/copyright.htm), a public-domain translation. Full readings are kept separate from editorial text. To update the collection after adding references, download [the verse archive](https://ebible.org/Scriptures/eng-web_vpl.zip) and run the following command from the project directory with the path to the archive.

```sh
tar -xOf eng-web_vpl.zip eng-web_vpl.txt | node scripts/import-readings.mjs
```

The importer writes only the passages referenced by the built-in collection to `lib/learn/web-readings.json`. Check the generated diff, add any missing book codes to the importer and run the tests below. An editor’s new reference outside this collection opens on Bible Gateway until the passage is included in a release.

## Testing together

1. Open a lesson from Home. Check the verse and the full passage, then use the next and previous links.
2. Visit Biblical Figures and Kingdom Messengers. Open a biography by keyboard, check the references, and use Escape to return to the same card. Return to The Good News and check the previous lesson is selected.
3. At phone width, check the text, navigation and reading links. Check the editor preview with a multi-word book name and several paragraphs.
4. Run `npm run test:reliability`, `npm run lint`, `npm run typecheck` and `npm run build`. With the local server running, run `npm run test:smoke`, `npm run test:journey` and `npm run test:community`. Set `GOSPEL_ARROW_BASE_URL` if the server is running on a port other than 3000. The community check requires a healthy connection and verifies that the page links match the two public feeds.

## Illustration credits and prompts

The built-in image generation tool created these illustrations. They are artistic interpretations. The Old Testament and Kingdom Messengers sheets each contain two columns and four rows. The New Testament sheet has two columns and three rows. The order in `components/learn/StoryArtwork.tsx` assigns each panel by slug. A custom image URL in the Learn editor overrides the illustration.

### [Homepage landscape](../public/valley-at-dawn.webp)

Create an ultra-wide panoramic fine-art landscape for the masthead of a Christian community website, 2.8:1 aspect. A solitary simple wooden cross on a grassy hillside at 77% across the frame, overlooking a sweeping luminous valley of layered sage-green mountains, a winding silvery river and distant blue ridges. Amber morning sunlight behind the cross, luminous ivory clouds with peach edges. Soft grasses and a few tiny white meadow flowers catching the light. The cross stands in the central vertical band, a clear dark silhouette roughly 30% of image height. The left 45% of the image recedes into a shadowed deep forest-green slope with atmospheric tree silhouettes, very quiet and dark for later text overlay. A continuous immersive scene edge to edge. Rich, painterly traditional oil painting on linen, visible confident brush marks and softly scumbled light, restrained greens and honey gold, elegant and serene. No text, no mockup, no lettering, no logo, no people, no border.

### [Biblical Figures](../public/biblical-figures.webp)

A perfectly square, high resolution 2048x2048 contact sheet of EIGHT beautiful wide fine art paintings for Bible story cards. Precise regular grid with TWO equal columns and FOUR equal rows, all 8 rectangular paintings in landscape format 2:1, full bleed edge to edge, absolutely zero gaps or borders between panels. Each is a small, evocative, traditional oil painting on linen, visible confident brush marks and softly scumbled light, timeless biblical world, rich forest green shadows and golden light. Focal points in the upper middle of each panel, lower edges in shadow. No typography, letters, labels, numbers or captions anywhere. Each of the 8 scenes MUST be visibly DIFFERENT. Row one left: Abraham, back view of one elderly robed traveller standing outside his desert tent looking up at the blue starry night. Row one right: Moses, a barefoot shepherd with a staff at a luminous burning bush on a rocky ochre mountain. Row two left: David, young shepherd seen from behind playing a small wooden lyre at dusk beside white sheep on rolling green hills. Row two right: Queen Esther in a rich lapis blue robe and gold crown viewed from behind approaching a vast Persian palace with red and gold columns. Row three left: Ruth in a rust-coloured shawl gathering sheaves of golden barley in the field in morning light. Row three right: Daniel kneeling alone in prayer by a tall open arched window in ancient Babylon looking over the city at sunset. Row four left: Joseph, robed Egyptian governor surveying abundant piles of grain and distant pyramids across the Nile. Row four right: Noah's large wooden ark grounded on the mountains as the water recedes with a single rainbow in the sky. All eight panels must be exactly equal in size. No frame or margins.

### [New Testament witnesses](../public/new-testament.webp)

The illustration brief called for six wide paintings in the style of the original gallery. The first row shows Mary Magdalene at the empty tomb and Peter lifting a fishing net. The middle row shows Paul on the road to Damascus and John mending a net. The last row shows Lydia listening by the river and Priscilla teaching with Aquila in a workshop.

### [Kingdom Messengers](../public/kingdom-messengers.webp)

A perfectly square, high resolution 2048x2048 contact sheet of EIGHT beautiful wide fine art paintings for a Christian history collection. Precise regular grid with TWO equal columns and FOUR equal rows, all 8 rectangular paintings in landscape format 2:1, full bleed edge to edge, absolutely zero gaps or borders between panels. A cohesive series in traditional landscape and still life oil painting on linen, visible confident brush marks and softly scumbled light, rich forest green shadows and golden light. Focal points in the upper middle of each panel, lower edges in shadow. No typography, letters, labels, numbers or captions anywhere. Each of the 8 paintings MUST be visibly DIFFERENT. No portraits. Row one left: an old stone path through a northern Chinese mountain village lined with brick houses and tiled sweeping roofs at sunrise. Row one right: a 1950s silver ribbed broadcast microphone by an open bible on a dark wooden podium, distant lights of a packed stadium at twilight. Row two left: antique brass pocket watches on a Dutch watchmaker's bench, teal shadows, warm window light. Row two right: traditional Chinese sailing junk with russet sails on a jade river, distant misty mountains at dawn. Row three left: an old wooden printing press with scattered paper sheets and type in a 16th century workshop, golden window light. Row three right: a tiny 18th century rider in black on horseback in the distance crossing misty green fields beneath a great English oak tree over a stone bridge. Row four left: a light-filled peaceful red tiled bungalow courtyard with flowering pink bougainvillea, tropical palms and mountains of southern India beyond. Row four right: a white feather quill pen resting on a thick blank open manuscript by a glowing candle and an iron barred prison window, dramatic chiaroscuro. All eight panels must be exactly equal in size. No frame or margins.

## Journals, encouragement and Bible studies

Check the home encouragement and daily reading together at the UTC date boundary. Each of the 30 devotionals has one original reflection, prayer and action. Check the full World English Bible passage before editing a study prompt or an outreach suggestion. Leave space for different experiences. Do not promise outcomes, request personal details or pressure readers to post.

Test each study link with the session number intact, then check the next unfinished session in My library. Membership, session completion and individual prayer entries are separate. Check undo, guest storage limits and the temporary journal warning. Use fictional entries only. Never include journal text in a support ticket, screenshot, public post or analytics report.

## Weekly guides and member participation

Each weekly guide points to one existing devotional by slug. Verify the full World English Bible passage, the question in Fellowship Chat, the linked plan day and the prayer together. Keep the 12 guide slugs, order and three practice numbers stable so saved links and completions keep their meaning. The Monday UTC rotation is anchored to 21 December 2026. A calendar file uses four occurrences at the reader’s chosen local time.

Use fictional drafts to test the encouragement page. Never post a test comment to a member’s story. Confirm the settings suppress unavailable interactions, only approved posts appear, text can be copied manually if clipboard access fails, and sign-in retains the right post. Bookmarks store only the approved post ID. A removed bookmark should not affect any public reaction. Resetting the library should leave journals, comments and group memberships alone.

## Multilingual Gospel guides

- Start at [the guide chooser](https://gospel-arrow.vercel.app/gospel). Each language has a stable link and a small UTF-8 download. The headings and reflections in `lib/gospel/guides.ts` are original retellings. Keep the optional prayer and the invitation free of pressure. Ask fluent readers to review each language for clarity, idioms and theological meaning.
- Read John 3:1–17, Matthew 9:35–38, Ephesians 2:4–10, 1 Corinthians 15:3–8 and Matthew 28:16–20 in context. Keep the internal English reference distinct from the label shown to the reader. The quoted text comes from the existing World English Bible collection. Check the translation rights and attribution separately before offering another Bible edition.
- Check every language from the homepage with a keyboard and at phone width. Open the passages and the reading plan. Verify Arabic direction, English quotations, the contents links, enlarged text, contrast, reduced motion and focus after Escape. Try a device with and without an installed voice. Check that changing language stops playback and that resetting the display leaves the reading library intact.
- Check the print preview, offline text and copied link. Only the public language URL belongs in shared links. Verify reciprocal language links in page metadata and the sitemap. Run `npm run test:reliability` and the public tests listed above.

## Multilingual discipleship and church partnerships

- Review [Follow Jesus together](https://gospel-arrow.vercel.app/discipleship) in English, Spanish, Portuguese, French, Swahili and Arabic. The four sessions cover John 1:35–42, Luke 11:1–4, Luke 10:25–37 and 1 Peter 3:15–16. Compare each retelling, question, practice and optional prayer with its full passage. Seek independent fluent-reader review before wider distribution.
- The course includes the existing World English Bible on screen and in each text pack. The five other editions are links to Bible.com. Check the language, edition, book and range when editing `lib/discipleship/scripture.ts`. Preserve the distinction between Scripture and original summaries.
- Choose a second language. Check the paired readings on phone and desktop, including Arabic direction. Advance to another session and check the same two languages appear. Mark one complete, switch languages and check progress. Cancel a reset before confirming one. These marks apply only to this browser.
- In [Church partnerships](https://gospel-arrow.vercel.app/churches), test a shared-language plan and a bilingual one. Check the passage, guest invitation, printable plan, text download, five-step agenda and follow-up. Invitations should contain only the selected public study and planner URLs. Choose partners through existing trusted relationships. The planner neither registers churches nor sends messages.

## Deeper courses, Christian mentorship and leader resources

The three English courses start at [/courses](https://gospel-arrow.vercel.app/courses). Keep their twelve passages aligned with the local World English Bible. Check each observation against the passage before opening the commentary. Review the interpretation, optional prayer, practice, mentoring question and leader note together. Preserve course keys and lesson order when editing so saved progress and calendar links still point to the right lesson.

[Christian mentorship](https://gospel-arrow.vercel.app/mentorship) supports adults who already know one another. Keep the invitation optional and easy to decline. Keep youth work with a supervised church programme. Do not collect contact details or private meeting notes. Verify the four conversations in each download and the selected reading in all three invitation styles.

At [Church leader resources](https://gospel-arrow.vercel.app/churches/leaders), check the 30, 45 and 60 minute schedules. Switch between the two print options. Both should include the complete passage and the lesson link. Only the leader guide should contain facilitation notes. Check a multi-page passage for clipping and legibility.

Completion dates stay in this browser even after sign-in. Test a reload, a first review after seven local days, a return 30 days after review, storage denied and a cancelled reset. Check both weekly and fortnightly calendar files across a change of clocks. Importing the optional all-day entries is a separate choice from marking a lesson complete.

## Studying across languages, generations and church roles

The [study tools](https://gospel-arrow.vercel.app/study-tools) search the curated WEB readings. Check overlap with Mark 10:45 and the chapter boundary in 2 Samuel 11–12. Searching for John 3:16 must keep it separate from 1 John 3:16. Compare an unfamiliar pair as well as a guided pair, swap sides and check the worksheet text. A copied comparison link carries two public references only. The visitor must download any notes they want to keep.

Each of the twelve deeper lessons has concise Spanish, Portuguese, French, Swahili and Arabic guides. For each edit, check the question, teaching, activity and prayer against the English lesson and its exact passage. Check the right-to-left layout and the verse number order in Arabic on screen and in the text file. Ask a fluent reader familiar with the passage to review idiom and theology. The local Scripture is the World English Bible in English. Other editions open on Bible.com. Read-aloud uses an available voice on the device. Changing language preserves the same lesson and browser progress.

[Family Bible time](https://gospel-arrow.vercel.app/family) is adult-led. Keep examples suitable for varied households and let participants pass. Try all question groups, print a week and compare the four-week download with the readings. The [leadership track](https://gospel-arrow.vercel.app/churches/leadership) has four practice cases. Check that each response gives specific feedback, switching modules clears the choice, and the development plan includes the passage and its related resources. No participant should need to name a child, disclose a pastoral situation or send a private reflection.

## Following a passage from study into practice

From an English lesson open the [Scripture explorer](https://gospel-arrow.vercel.app/explore). Check each of its three guided sections against the speakers and sequence of events in the World English Bible. Keep the question, observation and suggestion for reflection distinct from the Scripture text. Trace a repeated word and try a passage outside the courses. Check both the single verse in Psalm 119:105 and the chapter boundary in 2 Samuel 11–12.

Open [Memorise Scripture](https://gospel-arrow.vercel.app/learn/memorise) from a selected verse. Check that the exact WEB wording appears in its surrounding reading. Try a short verse, hiding and revealing words, a partial answer and a complete answer. Only a verse key and review timing stay in the browser. Confirm that a saved verse survives a reload, a typed answer disappears and the next due verse opens. Remove the test verse after checking.

In [My learning path](https://gospel-arrow.vercel.app/learn/path), check a saved unread devotion, then mark it complete in a test library and return. The same completion should appear in Follow Jesus. Undo it there and check the path again. Previewing a focus must leave the library alone. Change time and company, check the six complete readings in the download and reset any test choices. Review each comparison in the context of both passages.

The [church support](https://gospel-arrow.vercel.app/churches/support) guides help adults organise care privately. Try each role for companionship, practical help and prayer. A suggested message should make it easy to decline. Verify that copying never sends it, changing roles clears the previous plan and the rota uses anonymous roles. Keep all personal arrangements off public pages.

## My Day with God and weekly reflections

Compare [My Day with God](https://gospel-arrow.vercel.app/today) with the daily devotional for the same UTC date. In a test library, save one unfinished reading from your focus and mark a different reading complete. The recommendation should favour the saved reading and open it directly. Check that the practice link follows the current weekly guide. Verse reviews use the reader’s local calendar. Check a device date moving backwards across midnight as well as a new day.

Preview the second Find hope reading with family for twenty minutes. Follow its memory link and return to the path. The preview should still be there until reset or reload. Compare the Luke 14:13–14 excerpt on Serve others with the devotional and check that verse practice still starts at verse 13.

Review the new context notes before practicing sensitive verses. In a guided reading, try one wrong and one right answer, check the explanation against the numbered lines, then follow a translated lesson link. The study prompts and explanations are GospelArrow editorial material. The numbered Bible text is the World English Bible.

For each of the twelve guides, open [Weekly reflections](https://gospel-arrow.vercel.app/learn/reflections). Compare the reading and closing prayer with the guide. Test a blank and a filled download with fictional text only. Confirm that cancelling a clear preserves the draft and leaving the page removes it. No response should appear on a profile, in a link or in server logs.

For each support role, review the meal, errand and listening options as well as prayer, company and shared tasks. Confirm that personal arrangements remain outside GospelArrow and the rota contains no contact details.

## Following Jesus between visits

Check [My discipleship journey](https://gospel-arrow.vercel.app/learn/journey) with a guest library. Choose Find hope and open My Day on a narrow phone. The recommendation should appear above the Scripture. Completing Psalm 23 should move the suggestion to John 11. Undo the mark and restore the original focus. Shared readings show the next available days on both plans without guessing which plan the reader started.

Try [Spiritual growth review](https://gospel-arrow.vercel.app/learn/review) and switch between Weekly and Monthly with a fictional answer. Check Keep writing, a private text download and Leave and clear notes. The new review should have four empty fields. Check weekly guide reflections separately. Confirm that care links use only the public role and need.

Open Isaiah 58 in the daily studies, follow a meal guide and check that Explore selects verse 7. Check the same handoff for company, errands and practical help. Compare the full offline reading with the numbered World English Bible text and its explanation. For a short selection of Mark 10:42–45, practise verse 45 and return to the same selection. For the longer lesson, switch languages and confirm the same verse. Review the care notes for Acts 2 and 1 Peter 4 in each language, including the text files and narration.
