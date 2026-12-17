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

## Phase 2: optional accounts and sync

- Accounts stay optional. The app keeps working fully offline with no sign-in.
- Signing in syncs the progress log between devices. The log is append-only, so syncing means merging events by time. That is why storage sits behind the `EventStorage` interface.
- Export and import of progress as a file stays available.

## Phase 3: app store apps

- Wrap the web app with Capacitor for the iOS App Store and Google Play.
- Same code and content as the web app. Native builds add store distribution, a proper app icon and splash screen, and native audio playback if it is needed.
