# Roadmap

Planned work that isn't built yet, roughly in order. Phase 1, the offline web app, is live at https://tokipona.joe-bainbridge.com.

Every change still goes branch → Claude code review → PR with Codex review → merge.

## Next: listening

### Recorded audio

Done: every word and sentence plays kala Asi's recordings from Linku (`apps/web/src/speech.ts`), offline too, with the device's voice as the fallback. Still possible:

- **Joe's own recordings.** A simple recording page that steps through every word and saves clips under the same names, to replace the Linku ones.

### Listening questions and listening mode

- **Listening questions in lessons:** play a word or sentence without showing the text, and the learner picks the matching picture. These sit alongside the existing pick and type steps.
- **Listening mode:** a review run made only of listening questions, using words from finished lessons, like the shuffle and weakest-words reviews.
- Listening answers update word strength the same way picks do, logged as their own step kind in the progress log.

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

## Phase 2: optional accounts and sync

- Accounts stay optional. The app keeps working fully offline with no sign-in.
- Signing in syncs the progress log between devices. The log is append-only, so syncing means merging events by time. That is why storage sits behind the `EventStorage` interface.
- Export and import of progress as a file stays available.

## Phase 3: app store apps

- Wrap the web app with Capacitor for the iOS App Store and Google Play.
- Same code and content as the web app. Native builds add store distribution, a proper app icon and splash screen, and native audio playback if it is needed.
