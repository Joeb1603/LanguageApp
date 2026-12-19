# toki pona app: notes for Claude

Read this first. It records how work lands here and the lessons from every bug Joe has found.

## How changes land

- Never commit to main. Branch, run `npm run check` (typecheck, tests, build), run a Claude code review, then open a PR.
- Codex reviews each PR automatically. Fix or answer every Codex comment. After pushing fixes, comment `@codex review` and wait for a clean pass on the new head (summary shows `has_unresolved_findings: false`, or a 👍).
- Merge with squash. Cloudflare Pages deploys main to tokipona.joe-bainbridge.com.
- **When a feature or word is added or changed, check everywhere else it must show up, and update it in the same change:** the tour (`ui/Tour.tsx`), the interface-word lessons and their examples, hint cards and lesson overviews, button labels (`labelLearned`), the stats screens, ROADMAP.md and this file.
- Every bug Joe reports gets **a regression test** (named or commented with the bug) and **an entry below**. Read the list before changing the area it covers.

## Before a PR (run through it every time)

Joe found the same kinds of mistakes again and again on 2026-12-18. Each line below has a test or tool behind it:

1. **Real parts, not lookalikes.** A tour demo or example uses the real lesson component (`AnswerRow`, `Sheet`, `TypeCard`, `HintCard`, `PicBrowser`, `PinRow`) and the word's real picture. Test: "every hands-on tour step uses the real lesson parts" (a new task step must be added to its list).
2. **Show, don't describe.** If a step says "in lessons X happens", show X. If it names a control, put it on screen and let the learner use it. Name exactly what to tap ("tap moku"), never "a word" or "it".
3. **Readable in light and dark.** Anything with a light or coloured background sets its own text colour. Test: `contrast.test.ts` (stylesheet). Tool: `__audit()` (live page).
4. **Fits on a phone.** Check every changed screen and tour step at **375 × 700** (an iPhone's screen minus its status and home bars; 812 is too generous) in the browser pane and run `__audit()` in the page (dev builds only). It lists low-contrast text, tour bubbles behind the bottom buttons, anything tappable that something else covers, and answer panels not fully on screen. Don't lean on scrolling: a step's instruction and its controls should be in view without it. The phone keyboard can't be emulated here: when a change touches typing, say so and ask Joe to try it.
5. **No English outside the tour; no interface toki pona before it's learned** (`Lbl`, not `Tp`). Tests: "icon-first lesson text", the start-question tests.
6. **Don't hide a feature by accident.** A button or screen shown "once X is known" must still appear when a learner reaches it some other way (starter unit, placement). Tests: "path after the starter unit", "starter test result".
7. **Check the code you think you're checking.** The Vite dev server on Windows can miss file changes. Before a browser check, confirm the page serves your edit (`fetch('/src/ui/Tour.tsx?t=' + Date.now())` and look for it); restart the server if not.
8. **Every bug Joe reports:** a regression test, a pitfall below, and this list if it's a new kind.
9. **Play it through, scaled to the change (Joe, 2026-12-18: keep usage down).** Every PR: the automatic checks (`npm run check`, which runs the contrast and real-tour-parts tests). A UI change: also play through just the screens and tour steps it touches at 375 × 700, running `__audit()` on each, in its starting state and after its task. A big or flow change (the tour, onboarding, placement, the path, progression): the full two-way play-through, as a brand-new learner (whole tour, then No and the first lessons) and as a returning one (Yes, placement with passes and a fail, the path it lands on, a lesson with a wrong answer, a failed test, stats). The full one exists because each fix was once checked alone and nobody walked the whole thing; a QA play-through then found about 40 issues.

## Product rules

- Lessons are toki pona only. The exceptions are the English tour (`ui/Tour.tsx`, shown once, reopened from settings), and settings. **No English outside the tour.** The "Have you learned any toki pona before?" question is the tour's last step on a first run (`ctl.tourFirstRun`): no goes straight to the first lesson, yes straight to the placement quiz (asking again in toki pona was a repeat). Outside the tour, toki! goes to the toki pona question. Nothing translates a word, except the tour's examples that Joe approved: open (open / start / first), soweli (animals in general) and waso (a bird).
- In a browser, the tour opens on the Add-to-Home-Screen step (its Next reads "Continue in the browser"), so nobody does the tour twice: on iPhone the Home Screen app keeps its own progress. Running from the Home Screen, that step is left out.
- Getting started is all or nothing: the tour (Skip jumps to its last step), its Yes / No question, and on Yes the whole placement quiz. Until that's finished nothing is saved and the app opens on the tour from the start (`p.started`). Answering No logs `onboarded`; a placement quiz taken while getting started holds its events (`ctl.held`) and saves them, with `onboarded`, only when it ends. Leaving part way goes back to the tour's question.
- Interface words are icon-first everywhere: buttons, lesson instructions (`o pana e nimi`), feedback (`pona!`), path labels and badges (`o open!`). Each shows only once its pictured words have been answered right (`Lbl` / `labelLearned`); until then only the icon shows. The intro lesson's words (o open: it shows how the app works and asks nothing) all count once it's finished or placed past (Joe, 2026-12-19). In the starter unit, the only toki pona on screen is the words being learned. The first screens and the previews that teach interface words always show their words (`<Bl show>`).
- Letter hints: in a typing question, each ? keeps the right start of what's typed and adds the next letter (`LessonRun.hintLetter(typed)`: "te" for telo becomes "tel", "tx" becomes "te"); once every letter is shown, ? shows the answer. Any hint counts as a miss (Joe): no credit, and the word comes back. The tour's "One letter at a time" step lets you try it.
- An answer panel has three looks: green (right), coral (wrong, with the answer) and purple (helped by ? or letter hints: a ? badge, the answer and ↻, since the word comes back). Helped still counts as a miss. Joe: red read as "you did something wrong" when asking for help is fine.
- The tour's picture step is the real pick question, and its answer panel docks where the buttons are, as in a lesson; its → moves the tour on.
- No word from a lesson after the learner's current one ever shows: not as a question, a wrong choice, a spare block or in any review (`wordsUpTo`). Lessons placement skipped count as earlier.
- A lesson's end screen lists every word asked, wrong ones first with their 🎯 practise button inside that box; replay sits beside the yellow →.
- Gold on the path means done. The current lesson is coral. A review is blue.
- Opening the path scrolls to what's next: the faded-words review, the current lesson, or the path's end. The end of a finished path always has something to do (the faded-words review when it's due, and the practice buttons), never a locked unit. A lesson's overview (?) has a start button when it's open.
- Text on a unit colour uses whichever of white or dark ink reads better (`uink`); light colours get dark ink.
- Each unit after the simple starter unit (`simple` in content.ts, which has only its word lessons and test) has a recap (`review-N`, mix 4, blue) baked in midway, drilling earlier words weakest first, and a learn lesson (`learn-N`, mix 5, purple) right before its checkpoint, drilling that unit's weakest words. Both only ask words actually met. The faded-words review (`review-due`) still appears after a break, but never right before a baked-in one. Clearing a recap or the faded-words review starts the 12-hour gap. Adding baked-in lessons needs a cutoff (`PATH_REVIEWS_SINCE`, `PATH_LEARN_SINCE`) so learners past them keep their place.
- The path starts with a simple starter unit of easy picture words (`STARTER_UNIT`, first in `PATH_UNITS`). Until it's passed, the path shows only that unit (`isSimplePath`): no review buttons, stats or later units. Passing it opens the full path once, with a reveal. Units are reordered in `PATH_UNITS`, never in `UNITS`, because a unit's index is its id in saved events.
- Pictures have alternatives (`ALT` in `art/alts.ts`): a word is met with its main picture (first in its list) and keeps it for the rest of the lesson it's new in. In later lessons each question picks one (`ctl.metAtRun`). A question with one picture lets you swipe through that word's pictures (`PicBrowser`, as on intro and hint cards); a question with several has the purple swap button (`sitelen ante`), which moves every picture on. Intro and hint cards browse them (`PicBrowser`). A word with several meanings has a set per grid picture (`VAR`), and a phrase that means one of them (`SEN`) only shows that set. Interface icons never change. A new pictured word needs alternatives too (a test checks; sona keeps one picture by Joe's choice, since its book read as lipu), drawn in the same flat style and checked inside the frame.
- ROADMAP.md lists ideas that are not built yet. Don't build them without Joe saying so.

## Pitfalls (from Joe's bug reports)

1. **Rows that mix left and centred alignment** (example boxes, word above its sound line). `.w` centres its word over the pronunciation by default. In left-aligned contexts, align them to the start. Check new word displays with a DOM offset check, not by eye.
2. **Lists need an obvious order.** The weakest-words list must sort weakest first (`weakestFirst`).
3. **Never filter a list down to nothing.** Hiding mastered words emptied the side panel. Show the best available items instead.
4. **A button must look like a button.** Give it a filled background, a shadow and a clear label or icon. Plain text links weren't recognised.
5. **Controls must say what they do, and sit where the action is.** A separate skip button was unclear. The 🏁 node itself became "skip ahead".
6. **Phone keyboard state must follow the step, not linger.** The green answer panel jumped when the keyboard closed. Keyboard layout applies only while a typing step is unanswered (App.tsx `typing`).
7. **Colours carry meaning.** Gold means done, so the current lesson can't be gold.
8. **Don't duplicate a control on the same screen** (the stats button in the top bar and the side panel on desktop).
9. **SVG art can spill past its viewBox and get clipped.** When adding or changing pictures, check bounding boxes against the frame. `fit()` in pictures.ts scales art inside.
10. **Placement must adapt.** Don't make anyone tap ? through a whole test. Stop after 3 ? in a row, or once a pass is out of reach (`PLACE_STOP`).
11. **"New" means newly learned, not newly seen.** The ✨ sin! badge showed for old labels the first time they appeared. It only shows for words learned since the progress was loaded (`ctl.knownAtOpen`).
12. **Passing a test is not being taught.** Placement and skip-ahead tests cover whole lessons, but only the words they asked count as known (`knownWords` uses `p.taught` or an answer). Otherwise reviews ask words the learner has never seen.
13. **Changing scoring or unlocking rules re-replays old event logs.** Keep existing learners where they were (`passed()` in path.ts) and add a test with old-style events.
14. **Icons need contrast with their tile.** The tour's "Buttons at the top" icons were near-white on pale blue and couldn't be seen. Draw tour illustrations in the real buttons' colours (or dark ink on light tiles), and give a list's icon tiles one width so the text lines up.
15. **Changing a flow means changing the tour's description of it.** The tour still described the old "do you know some?" toki pona question after the English first question replaced it. Search Tour.tsx for the feature when it changes.
16. **No English after the tour.** The English start question first lived on its own screen after the tour. Anything English belongs inside the tour.
17. **Don't describe a control that isn't on screen.** "Tap the tick" in the sentence step had no tick to see. Show the real control and have the learner use it, and show one hint bubble at a time.
18. **The tour shows the real thing, not a description of it.** The hint step only said "the hint shows a picture" underneath. Show the real control or card, as it looks in lessons, in the place it appears.
19. **Tour demos reuse the real lesson components, never lookalikes.** A made-up tick in the sentence step didn't match the lesson's yellow check button. Share the component (`AnswerRow` in Lesson.tsx) instead of drawing a copy.
20. **If the tour mentions an action, let the learner do it.** It said you could swipe between pictures without a way to try. Every gesture or control the tour names gets a hands-on step.
21. **No interface toki pona before its words are learned.** The starter unit showed "o pana e nimi", "pona!" and "o open!" as text. Use `Lbl` for any interface words, not `Tp`.
22. **The starter unit stays simple.** A recap and learn lesson appeared in it. Baked-in lessons skip units marked `simple`.
23. **Retrying mistakes is always offered.** The test result screen hid "practise these" until the practice buttons' words were known, so the starter unit had no way to retry. Don't tie a core action to whether its label is learned: show it icon-only instead.
24. **Never `scrollIntoView` inside the app frame.** It also scrolls `#app` (overflow hidden), which pushed the path's top bar (stats, settings, TOH-kee) out of sight with no way back. Scroll the screen's own `.body` instead.
25. **Unlock features by progress, not by known labels.** The practice buttons waited for `canReview` (their words known), so after the starter unit they never appeared. Show them once the full path opens, icon-only (`Lbl`).
26. **Half-finished onboarding must not leave a half state.** Someone who had seen the tour but never answered its question reopened on the old welcome page, and its button jumped to the tour's last page. Opening the app keys off `p.started` only (not "tour seen"), and nothing from getting started is saved until it's finished.
27. **"In lessons the bottom turns green" isn't showing it.** The picture step described the answer panel; it now shows the real one (`Sheet` with `demo`).
28. **Vague instructions.** "Tap a block to take it back" didn't say which. Name the word.
29. **A demo that pushes its instruction off screen.** The hint word sat at the bottom, so its hint card and bubble were squeezed under the bottom buttons. The word now starts high and slides down as the card opens.
30. **Contrast again** (Home Screen chips: white on pale blue). The stylesheet test now fails on any light background that inherits the page's ink.
31. **A lone picture standing in for a lesson screen** (kili as a single apple). Use `TypeCard` and the word's real picture.
32. **Telling the learner to work it out in the tour.** "Which one is suno?" quizzed people who hadn't learned anything yet. The tour says exactly what to tap ("tap the sun") and makes it glow.
33. **A demo panel that pushed the page.** The green panel sat inside the scrolling page under the pictures, cut off by the bottom buttons with "Now tap Next" over it. The old phone check missed it: it only checked bubbles, measured at 812 high, and trusted the auto-scroll. Now the panel docks like a lesson's, and `__audit()` checks for covered buttons and off-screen panels at 375 × 700.
34. **A ? that threw away right letters.** "te" then ? went back to "t". Hints build on the right start of what's typed.
35. **An outcome that doesn't say if it counted.** The hinted answer got a purple "ni li:" panel. Panels are green or coral only.
36. **Placeholders are interface words too.** "o sitelen..." showed in the starter unit. Use `labelLearned` for placeholders and any text a learner reads.
37. **iPhone keyboards float a bar over the page** (^ v ✓) that covered ? and ✓. While typing on iOS the buttons get extra room (`kbbar`).
38. **A 🎯 that couldn't be tapped.** On hint and intro cards the picture browser after it sat on top (found by the tightened `__audit()`). Overlaid buttons need a z-index above what follows them.
39. **"Now tap Next" over the step's own tip.** The Next bubble floats over the bottom of the page; the tour scrolls tips clear of it, and the audit checks.
40. **Labels with words that have no picture showed to brand-new learners** ("ijo li seme"): `labelLearned` counted unpictured words as learned. A word counts once it's been answered right, or taught if it has no picture; grammar particles (o, e, li, la, pi, en) never hold a label back.
41. **A finished path ended in nothing.** It showed the locked "kule en nanpa", and the faded-words review needed a current lesson to appear. Handle "every unit done" (`currentLesson` is null) wherever the path's state is used.
42. **An action under the fold.** After a failed test, "practise these" sat under the word lists. Main actions go in the bottom bar (`.act`), or, on a lesson's end screen, in the wrong-words box shown first (Joe wanted it beside the words it practises).
43. **After placement the path opened at the top, with a ✨ sin! on every label.** Scroll to the next node, and reset `knownAtOpen` when placement ends: words it showed you know aren't new.
44. **A tour panel that disagreed with the lesson.** The letter step showed a hinted answer green; lessons show it coral. Demo panels use `Sheet` with the same outcome a lesson would give, and a demo `Sheet` never pins for real.
45. **Lookalike parts again** (tour tiles, a red box for a wrong answer, a bare ?). Shared components now: `BuildTiles`, `PickCard`, `Sheet`, `AnswerRow`. The real-parts test checks their layout, not just a class name.
46. **Colour that means the wrong thing:** typed letters drawn coral (red means wrong), wrong-answer tips the same yellow as instructions, the tour's No in red. Coral is for wrong only (`Callout ok={false}`).
47. **Opacity for disabled buttons** made their text 1.1:1. Dim with real colours.
48. **Decorative bits that need contrast too:** empty stars, the ? on nodes, unit numbers. The audit and `contrast.test.ts` cover them.
49. **A tour step's control below the tour's buttons.** The ? step's glowing ? needed scrolling. `__audit()` now flags a glowing control below the bottom buttons.
50. **Claims the app can't keep.** The Home Screen step said progress carries over; on iPhone a Home Screen web app has its own storage.
51. **A tour promise the demo didn't keep.** The typing step said "you'll hear the word too", but tour demos never spoke. Tour demos read answers out like lessons (`useSpeak`: from the tap, which iPhones need, and respecting mute), and a test checks it.
52. **A guided step that let you do anything.** The tour's sentence step took the blocks in any order, and its tips sat apart from them. Guided steps enable only the next block, with its tip right under it (`BuildTiles` `guide`).
53. **A word from a later lesson.** waso showed in the first lesson as a wrong picture choice, and kili showed early too. Joe's rule: no word from a lesson after the current one ever shows, in any round, even if placement says it's known. Every round takes its words through `wordsUpTo`, and a test sweeps every lesson and round. The end screen lists every word asked (`LessonRun.seen`).
54. **A red focus ring.** After Enter, the green panel's → was ringed in coral, which reads as wrong. Focus rings are blue, on computers only; a test keeps coral out of `:focus` rules.
55. **A tip pointing at the wrong control.** "Tap ? for the first letter" pointed at the check button: tips were centred, not aimed. A tip about a control takes `aim` (a selector), which puts its arrow on that control; `__audit()` flags an aimed tip whose arrow misses.
56. **Help shown as wrong.** ? turned the panel red. Helped answers get their own purple panel (see the product rule); pitfall 35's "green or coral only" is replaced by it.
57. **The path described, not shown.** The tour's path step was one lone circle. It's now six steps on a real piece of the path (`UnitSection`, `UnitBanner` with demo progress through a controller that sees it), each lighting one circle with its tip above it (`PathWalk`). Demo parts that are real components get demo progress, not lookalikes.
58. **Labels that never switched on.** The intro lesson asks nothing, so a learner placed past it never answered its words and their labels stayed hidden. Its words count once it's finished or placed past (`introWord`).
59. **Audio comes from recordings.** Words play kala Asi's Linku recordings (`public/audio`, CC BY-SA 4.0, credited in Settings and `CREDITS.txt`), chained for sentences; the device voice is only a fallback. A new word or particle in the content needs its mp3 from lipu-linku/ijo `kalama/kalaasi2023` and an entry in `RECORDED` (a test checks).
