# Roadmap

Planned work that isn't built yet, roughly in order. Phase 1, the offline web app, is live at https://tokipona.joe-bainbridge.com.

Every change still goes branch → Claude code review → PR with Codex review → merge.

## Next: listening

### Recorded audio

Today the speaker button uses the device's speech voice (Italian, then Spanish, from `apps/web/src/speech.ts`). How good it sounds depends on the phone, and some devices have no suitable voice.

- Ship one short audio clip for each word and each example sentence. A few hundred clips is only a few MB.
- **Generate the clips first** with a text-to-speech service, run once at build time. A Spanish or Italian voice suits toki pona's sounds. The script reads the course content from `packages/core`, so new words get clips when it is re-run.
- **Joe's own recordings can replace them later.** Add a simple recording page that steps through every word and sentence and saves clips under the same names. A recorded clip wins over a generated one.
- Precache the clips in the service worker so audio works offline, like the rest of the app.
- Keep device speech as the fallback for anything without a clip.

### Listening questions and listening mode

- **Listening questions in lessons:** play a word or sentence without showing the text, and the learner picks the matching picture. These sit alongside the existing pick and type steps.
- **Listening mode:** a review run made only of listening questions, using words from finished lessons, like the shuffle and weakest-words reviews.
- Listening answers update word strength the same way picks do, logged as their own step kind in the progress log.
- This depends on recorded audio, so speech quality doesn't decide whether an answer is fair.

### Speaking mode

You see a picture and say the word. It comes after recorded audio, which provides the reference clips. Ways to check the answer:

- **Self-check:** record yourself, play your clip next to the reference clip, and mark ✓ or ✗. The clip is kept in memory only; optionally keep your last clip per word in IndexedDB so you can hear your progress. This works offline and needs nothing external.
- **Whisper:** speech-to-text, either on the device (a small model in the browser, a large download) or through Cloudflare Workers AI (needs a network connection and a small server endpoint). It is not trained on toki pona, so the result would be compared loosely against the expected word.
- **Browser speech recognition:** built in, but it has no toki pona model and works poorly for it, so it's the weakest option.

With automatic checking, show what was heard and the closest words:

- Show the transcription of what you said.
- Map it onto toki pona's small sound set (for example "b" → "p", "v" → "w", vowels to a/e/i/o/u) and compare it with every word in the course by phonetic distance.
- Show the closest few toki pona words with a match score, and mark the expected one, so a near miss shows what it sounded like.

Self-check first, as it is simple and reliable; automatic checking can come later.

### Overall word score

One number that shows how much toki pona you know right now.

- Each learned word scores 0 to 100 points from its current strength.
- The overall score is the sum over all learned words (for example "1,240"). It is a sum, not an average, so a new word starts at 0 and can only add.
- Forgetting lowers it: as words fade, their points drop, and a review brings them back.
- Optionally, a small bonus for a run of correct answers, capped so a word never goes past 100.
- Shown on the home screen and in stats, with the change since yesterday (for example "+35 ▲").

### Review the course in three stages

Rework the units into three stages, bringing the most-used words in early:

1. **Learn the system**, with easy-to-picture words.
2. **Basic conversation words**: mi, sina, toki, jan, li, e, wile, ala.
3. **Topics.**

### Alternative pictures

Meet each word with its current main picture first, then rotate in alternatives later. Mockup: `mockup/alt-pictures-mockup.jpg` in the project files.

- **Intro card:** swipe, or tap the dots, to browse a word's alternative pictures.
- **Words with several meanings** (for example open: open, start, first) keep a picture set per meaning, each with its own alternatives. Context sentences only use that meaning's set.
- **Swap button:** a purple ↻ on questions swaps all the pictures.
- **Hints** only appear on dotted words being read, never on the word being asked.
- **Interface symbols** stay fixed.
- **Tour additions:**
  - An English "One word, many things" card. toki pona has about 120 words, so duck, owl and songbird are all waso.
  - A step where you tap the ↻ swap button ("Not sure what a picture shows? Tap here for different pictures.").

### Letter hints

- In typing questions, ? reveals one letter per tap, and each letter lowers the credit for the answer.
- Revealing every letter counts the same as today's ?.
- The placement quiz keeps a plain ?.
- Add a tour step for it.

## Phase 2: optional accounts and sync

- Accounts stay optional. The app keeps working fully offline with no sign-in.
- Signing in syncs the progress log between devices. The log is append-only, so syncing means merging events by time. That is why storage sits behind the `EventStorage` interface.
- Export and import of progress as a file stays available.

## Phase 3: app store apps

- Wrap the web app with Capacitor for the iOS App Store and Google Play.
- Same code and content as the web app. Native builds add store distribution, a proper app icon and splash screen, and native audio playback if it is needed.
