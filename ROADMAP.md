# Roadmap

Planned work that isn't built yet, roughly in order. Phase 1, the offline web app, is live at https://tokipona.joe-bainbridge.com.

Every change still goes branch → Claude code review → PR with Codex review → merge.

## Next: listening

### Recorded audio

Done: every word and sentence plays kala Asi's recordings from Linku (`apps/web/src/speech.ts`), offline too, with the device's voice as the fallback. Still possible:

- **Joe's own recordings.** A simple recording page that steps through every word and saves clips under the same names, to replace the Linku ones.

### Listening questions and listening mode

- **Listening questions** (built, 2026-12-29): a sentence of five words or more, all known well, is only heard, and the learner picks its picture or types it. Mostly in recaps, learn lessons and shuffle, in place of other questions, with a tortoise button that says it slowly. The wrong pictures are each one word off, and sentences of words known very well are only typed (2026-12-31). Next: Joe tries them, and says if lessons should be split into an easier and a harder one.
- **Listening mode:** a review run made only of listening questions, using words from finished lessons, like the shuffle and weakest-words reviews.
- Picking by ear updates word strength the same way other picks do. Typing by ear only counts when missed. Both are logged with `ear`.

### Speaking mode

You see a picture and say the word. The recordings are the reference clips. Ways to check the answer:

- **Self-check:** record yourself, play your clip next to the reference clip, and mark ✓ or ✗. The clip is kept in memory only; optionally keep your last clip per word in IndexedDB so you can hear your progress. This works offline and needs nothing external.
- **Whisper:** speech-to-text, either on the device (a small model in the browser, a large download) or through Cloudflare Workers AI (needs a network connection and a small server endpoint). It is not trained on toki pona, so the result would be compared loosely against the expected word.
- **Browser speech recognition:** built in, but it has no toki pona model and works poorly for it, so it's the weakest option.

With automatic checking, show what was heard and the closest words:

- Show the transcription of what you said.
- Map it onto toki pona's small sound set (for example "b" → "p", "v" → "w", vowels to a/e/i/o/u) and compare it with every word in the course by phonetic distance.
- Show the closest few toki pona words with a match score, and mark the expected one, so a near miss shows what it sounded like.

Self-check first, as it is simple and reliable; automatic checking can come later.

### Answer time

Built, 2026-12-29: a right answer that's slow for the learner brings its word back a bit sooner. Still possible: use the times saved for whole sentences, which change nothing yet.

### Overall word score

One number that shows how much toki pona you know right now.

- Each learned word scores 0 to 100 points from its current strength.
- The overall score is the sum over all learned words (for example "1,240"). It is a sum, not an average, so a new word starts at 0 and can only add.
- Forgetting lowers it: as words fade, their points drop, and a review brings them back.
- Optionally, a small bonus for a run of correct answers, capped so a word never goes past 100.
- Shown on the home screen and in stats, with the change since yesterday (for example "+35 ▲").

### All 120 words

Agreed with Joe, 2026-12-23. The goal is the 120 words of the original toki pona book, less unpa (Joe: no sex), so 119. The later dictionary's 17 extra words are out for now. Easy and hard units take turns. Lessons stay small (two to four new words), and new words go straight into sentences someone would say: Joe doesn't want learners overwhelmed, or feeling they're learning pointless stuff at the start. So the first unit is colours alone, and numbers wait until after asking and having, when "sina jo e soweli mute" can be said.

31 words were taught before this plan. In order:

1. **Colours** (built): kule loje jelo laso walo pimeja. The describing word goes after its thing.
2. **Asking and having** (built): ni seme ona ijo jo o a. Questions and commands.
3. **Numbers** (built): wan tu mute ale nanpa en
4. **Animals, sounds, body** (built): kala pipi akesi mu, kalama kute uta, lawa noka sijelo
5. **Places** (built): lon ma insa poka, sewi anpa sinpin monsi, kama tan weka. Saying where.
6. **Want and can** (built): wile ken awen pini, ilo kepeken. Two verbs together.
7. **Objects and shapes** (built): len lipu poki supa, sike palisa linja, lupa nena selo
8. **Materials** (built): seli lete mun, kiwen ko kon jaki
9. **Feelings and events** (built): pilin olin musi, wawa utala pakala, nasa moli
10. **People, food, buying** (built): mama meli mije kulupu, pan suwi alasa, esun mani
11. **Time and stories** (built): tenpo la, sama ante anu, taso. "When" and "if".
12. **pi, pu and stories** (built): pi, pu (the book itself), and two short stories. That's every word of the 120 but unpa, which Joe left out.

Before unit 6 is built, its pictures for wile and ken are tried on people who know no toki pona. Units 6 and 11 need two new kinds of question: pairs of scenes with one thing changed, and short picture stories.

### Review the course in three stages

Rework the units into three stages, bringing the most-used words in early:

1. **Learn the system**, with easy-to-picture words.
2. **Basic conversation words**: mi, sina, toki, jan, li, e, wile, ala.
3. **Topics.**

### Teaching harder words without English

The words taught so far are mostly easy to picture. The next ones are harder.

Where trouble is likely:

- **Wide meanings.** pona is good, simple, friendly, and to fix or improve. A smiley only teaches "good", and nothing tells a learner there is more to find.
- **Quiet misunderstandings.** Someone can match every picture and still have the wrong idea (that pona means "happy", say) and never find out. This is the biggest worry.
- **Words with no obvious picture:** ken (can), wile (want), taso (but). sona (know) is already taught, with a lightbulb, and has the same problem.
- **Grammar words.** li and e work with side-by-side pictures and their sitelen pona signs (> and >>) between them. pi (regroups words) and la (sets the context, like "if" or "when") are much harder.
- **Word combinations.** tomo telo is often a bathroom, but it depends on the context, so there isn't one right answer.

Ideas to try:

- **Contrast pairs:** the same scene with one thing changed, such as "mi moku" (someone eating) next to "mi wile moku" (someone imagining food).
- **Short picture stories,** where the meaning comes from what happens. Best for la, taso and wile.
- **Trap questions,** where a wrong choice matches the common misunderstanding, so the app catches it.
- **Meanings spread over time:** teach one meaning, then bring in the next in a later lesson.
- **Known words explain new ones,** once a learner has about 50.

Decided (Joe, 2026-12-22): this stays without English. There will be no hint in the learner's own language, not even a hidden one.

Parked (Joe, 2026-12-22): a separate menu that explains the pictures in English. Not for now; look at it again once there is feedback from real learners. A picture-only version, showing a met word's pictures with an example scene for each meaning, would keep to no English, but Joe hasn't agreed to it.

## Phase 2: optional accounts and sync

- Accounts stay optional. The app keeps working fully offline with no sign-in.
- Signing in syncs the progress log between devices. The log is append-only, so syncing means merging events by time. That is why storage sits behind the `EventStorage` interface.
- Export and import of progress as a file stays available.

## Phase 3: app store apps

- Wrap the web app with Capacitor for the iOS App Store and Google Play.
- Same code and content as the web app. Native builds add store distribution, a proper app icon and splash screen, and native audio playback if it is needed.
