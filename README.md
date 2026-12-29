# toki pona

Learn toki pona entirely in toki pona. A short placement check finds what you already know, then picture-based lessons teach from first principles. Every word shows its spelling with a pronunciation spelling underneath (telo, TEH-loh), and the speaker reads it aloud.

It runs in the browser, works offline, and can be added to your Home Screen. Progress stays on your device; no account is needed.

## Layout

| Path | What |
| --- | --- |
| `packages/core` | Course content and all learning logic, no UI: lessons, word strength (each word has its own memory rate), stars, checkpoints, review modes, and the progress event log. Fully tested. |
| `apps/web` | The React app (Vite, TypeScript, PWA). |
| `docs/DEPLOY.md` | Cloudflare Pages setup. |
| `ROADMAP.md` | What's planned next: listening questions, accounts and sync, app store apps. |

## Progress storage

Progress is an append-only log of events, mostly answers, kept in IndexedDB. Everything shown (word strength, stars, finished lessons) is worked out by replaying the log. Storage sits behind the `EventStorage` interface (`apps/web/src/storage`), so a sync backend can replace or sit alongside IndexedDB later. Settings → Export saves the whole log as a JSON file, and Import restores it.

## Develop

Needs Node 22 or newer.

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # core and web tests
npm run typecheck
npm run build      # apps/web/dist
npm run preview    # serve the build (service worker included)
```

## How the course works

- **Placement:** answering Yes at the end of the tour runs unit checkpoints in order until one is failed; passed units are unlocked. Each one passed is saved and celebrated, and a quiz left part way carries on at the next unit. ✕ stops it on a screen that says what's saved, to finish there or carry on. Sentences are typed whole, never built from blocks. No starts the first lesson.
- **Lessons:** show each new word, then pick its picture, then type it. A word already known goes straight to typing. Grammar (li, e) is taught by pattern and example sentences, never explained.
- **Sentences:** see examples, pick the picture, build it from word blocks, then type it whole. Typing comes in later lessons, once that kind of sentence has been built from blocks, and in every unit test.
- **Missed questions** come back two questions later. A word missed while typing gets its picture question next, then is typed again. Typing questions repeat until right, or until missed three times: then the lesson moves on, and earns no stars.
- **Stars:** three for no first-try misses, two for one or two, one for more, none if something was missed three times and given up on. The best is kept, and two open the next lesson.
- **Word strength:** every pick and typed answer updates the word. Its memory rate grows with spaced right answers and halves on a miss; strength fades over time at that rate, except that a word only got right in one sitting fades in about four days. Two correct typed answers in a row (while still strong) marks it mastered.
- **Checkpoints:** each unit ends with a typing-only test, its sentences typed whole from their pictures; 80% unlocks the next unit.
- **Reviews** (shuffle and weakest words) only use words from finished lessons. Pinned words always join the weakest-words review.
