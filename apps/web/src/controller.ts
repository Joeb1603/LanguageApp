import {
  DUE_ID, LOOK_ID, LessonRun, applyEvent, replay, knownWords, MIX_ID, ORDER, PATH_UNITS, PLACED, isSimplePath, currentLesson, reviewDue, PRAC_ID, practiceOf, UNITS, WEAK_ID, isQuestion, lesson, testOf, unitPracticeId, type Lesson, type Look, type Progress, type ProgressEvent, type Rng, type Step,
} from '@toki/core';
import { forgetSeen, forgetTourAt, noteQuiet, quietSince } from './seen';
import type { ProgressStore } from './store';

/** mile: between units of the placement quiz, or stopped part way with ✕: carry on, or finish there. me: the learner's character, to change. */
export type Screen = 'res' | 'mile' | 'path' | 'les' | 'ov' | 'stats' | 'done' | 'tour' | 'me';

export type Action =
  | { type: 'path' | 'stats' | 'notes' }
  /** Show the English tour; at 'end' opens it at its last step, the start question. */
  | { type: 'tour'; at?: 'end' }
  /** Finish or skip the tour. On a first run its last step asks, in English, whether you've learned
   *  any toki pona: then goes on to the placement quiz (test) or the first lesson (new). */
  | { type: 'tourDone'; then?: 'new' | 'test' }
  /** "I know some": start the placement checkpoints. */
  | { type: 'test' }
  /** Go on with the placement quiz, from the screen between its units. */
  | { type: 'placeOn' }
  /** Finish the placement quiz at the unit it's on, from the same screen: units passed stay passed. */
  | { type: 'placeEnd' }
  /** "I'm new": start from the first lesson of the starter unit. */
  | { type: 'new' }
  | { type: 'les'; id: string }
  | { type: 'ov'; id: string }
  | { type: 'mix' | 'weak' }
  /** Practise one unit's words and sentences. */
  | { type: 'unit'; j: number }
  /** The review the path asks for when words have faded. */
  | { type: 'due' }
  /** Practise the words missed in the lesson just finished. */
  | { type: 'prac' | 'tprac' }
  | { type: 'retake' }
  /** ↻ beside a lesson's ✕: ask first. Then start the lesson again, or carry on. */
  | { type: 'ask' | 'again' | 'carryOn' }
  | { type: 'answer'; kind: 'chk' | 'idk' | 'opt'; value?: string }
  | { type: 'go' }
  | { type: 'tile' | 'untile'; i: number }
  /** Letter hint: reveal the next letter of a typing answer (see LessonRun.hintLetter). */
  | { type: 'letter'; typed?: string }
  /** Can't listen now: no listening questions for a while (`QUIET_MS`). */
  | { type: 'quiet' }
  | { type: 'mute' | 'phon' }
  | { type: 'pin'; word: string }
  /** Open the learner's character, from the path. */
  | { type: 'me' }
  /** The character is made or changed. */
  | { type: 'look'; look: Look }
  | { type: 'reset' };

/** How long a question takes no taps once "start again?" over it has been answered. */
const ASK_SETTLE_MS = 350;

/** How long "can't listen now" lasts: long enough for a few lessons, and it needn't be turned back on. */
export const QUIET_MS = 60 * 60_000;

/** App navigation and the lesson in progress. Views read from it and call act(). */
export class Controller {
  scr: Screen;
  run: LessonRun | null = null;
  ov: string | null = null;
  notes = false;
  /** Words answered right when this progress was loaded; labels learned after get a "sin!" badge. */
  knownAtOpen = new Set<string>();
  /** A tour demo seeing made-up progress: nothing it shows is remembered as seen. */
  readonly demo: boolean = false;
  /** The path was the simple starter-unit path when this progress loaded (see the reveal in Path). */
  simpleAtOpen = false;
  /** The path on screen is showing its one-time reveal (so it isn't scrolled away). */
  revealing = false;
  private snapshotKnown() {
    this.simpleAtOpen = isSimplePath(this.p);
    this.knownAtOpen = new Set(Object.keys(this.p.words).filter((w) => (this.p.words[w]?.r ?? 0) > 0));
  }
  /** Where the tour returns to. */
  private tourBack: Screen = 'path';
  /** Someone who hasn't started yet: the tour ends by asking, in English, where to start. */
  get tourFirstRun(): boolean {
    return !this.p.started;
  }
  /** Open the tour at its last step (the start question), not its first. */
  tourAtEnd = false;
  /** Placement results per unit index. */
  placeRes: Record<number, boolean> = {};
  /** The placement unit passed a moment ago, which `mile` celebrates; null when that screen is just picking the quiz up. */
  justPassed: number | null = null;
  /**
   * Events of a placement quiz taken while getting started. They're saved once its first unit is passed (Joe,
   * 2026-12-24) or the quiz is finished; closing the app before that forgets them, so getting started begins again.
   */
  private held: { ev: ProgressEvent[]; p: Progress } | null = null;

  private log(ev: ProgressEvent[]) {
    if (!this.held) return this.store.append(ev);
    // Unsaved, but applied to a working copy so the quiz's later checkpoints see it.
    this.held.ev.push(...ev);
    ev.forEach((e) => applyEvent(this.held!.p, e));
  }

  /** A unit has been passed, or placement is over: keep everything held while getting started. */
  private keepHeld() {
    if (!this.held) return;
    this.store.append([...this.held.ev, { type: 'onboarded', t: this.now() }]);
    this.held = null;
    forgetTourAt();
  }
  version = 0;
  private subs = new Set<() => void>();

  /** The path wants a review of faded words before the next new lesson. */
  needsReview(): boolean {
    return reviewDue(this.p, this.now());
  }

  constructor(
    readonly store: ProgressStore,
    private rng: Rng = Math.random,
    private now: () => number = Date.now,
    /** onTourDone: remember the tour was seen. canHear: this device can play sound. */
    private opts: { onTourDone?: () => void; canHear?: boolean } = {},
  ) {
    // Getting started is all or nothing (Joe, 2026-12-18): until it's finished, the app opens
    // on the tour from the start, whatever happened last time.
    this.scr = store.progress.started ? 'path' : 'tour';
    this.pickUpPlacement();
    this.snapshotKnown();
    store.onSaveState = () => this.emit();
  }

  get p(): Progress {
    return this.held ? this.held.p : this.store.progress;
  }

  subscribe = (f: () => void) => {
    this.subs.add(f);
    return () => this.subs.delete(f);
  };

  getVersion = () => this.version;

  /** Re-render after something outside act() changed (import). */
  refresh(resetScreen = false) {
    if (resetScreen) {
      // Progress was replaced (a backup was imported): its words aren't news.
      this.snapshotKnown();
      this.run = null;
      this.paused = null;
      this.held = null;
      forgetTourAt();
      this.placeRes = {};
      this.scr = this.p.started ? 'path' : 'tour';
      this.pickUpPlacement();
      this.tourAtEnd = false;
    }
    this.emit();
  }

  /**
   * Thinking time for the question on screen (Joe, 2026-12-29: a slow right answer says the word is harder). from: when it
   * came up, or null once that says nothing. first: ms until its first letter or block, so slow typing doesn't count.
   */
  private clock: { step: Step | null; from: number | null; first: number | null } = { step: null, from: null, first: null };

  /** Starts the clock on a new question, and stops it when something else is on screen. */
  private keepTime() {
    const st = this.scr === 'les' ? this.run?.step : undefined;
    if (st && isQuestion(st) && st !== this.clock.step) {
      // Asked again after a miss, they were just shown the answer. By ear, it's as long as the sentence, and any replays.
      const plain = !st.re && !('ear' in st && st.ear);
      this.clock = { step: st, from: plain ? this.now() : null, first: null };
    }
    // Settings can stay open beside a lesson on a computer: a question that came up then isn't new once it's closed.
    if (!st || this.asking || this.notes) this.away();
  }

  /** The learner left the app or the lesson: how long this question takes now says nothing. A first letter already given still does. */
  away() {
    this.clock.from = null;
  }

  /** The answer has something in it, or is empty again: thinking goes on until there's a first letter or block that stays. */
  begun(any: boolean) {
    const c = this.clock;
    if (!any) c.first = null;
    else if (c.first === null && c.from !== null) c.first = this.now() - c.from;
  }

  private thought(now: number): number | undefined {
    const { step, from, first } = this.clock;
    if (step !== this.run?.step) return undefined;
    const ms = first ?? (from === null ? -1 : now - from);
    // Below zero: not known, or the phone's clock was changed.
    return ms >= 0 ? Math.round(ms) : undefined;
  }

  private emit() {
    this.keepTime();
    this.version++;
    this.subs.forEach((f) => f());
  }

  /** Counts lesson starts, so views can reset per-question state. */
  runSerial = 0;
  /**
   * Words met before the lesson in progress started (taught, or answered right). Their pictures
   * rotate between alternatives in its questions; a word met in this lesson keeps its main picture.
   */
  metAtRun = new Set<string>();

  /**
   * A path lesson left part way with ✕: opening it again picks up where it was, so a stray tap (or Android's back
   * button) doesn't lose it (user experience test, 2026-12-22). Kept while the app is open; answers are saved anyway.
   */
  private paused: { run: LessonRun; met: Set<string> } | null = null;

  /** A lesson is waiting to be picked up, so an update shouldn't reload the app yet. */
  get hasPaused(): boolean {
    return !!this.paused;
  }

  /**
   * How much of a path lesson left part way is done, in percent, or null if opening it starts it from the beginning (or
   * opens the faded-words review first). It can be 0, with its first question missed.
   */
  partDone(id: string): number | null {
    const r = this.paused?.run;
    if (r?.id !== id || !(r.asked || r.i > 0) || (id === currentLesson(this.p) && this.needsReview())) return null;
    return r.progress;
  }

  /** The question a lesson was picked up at, so its bar can show it carries on from there. */
  resumedAt: unknown = null;

  /** ↻ was tapped, and the lesson asks if it should start again. */
  asking = false;
  /** When that was answered. A second tap meant for its buttons mustn't land on the question that was behind them. */
  private askedAt = -Infinity;

  /** Whether the lesson on screen offers ↻: once something has been answered. The placement quiz has its own screen for stopping. */
  get canRestart(): boolean {
    return this.scr === 'les' && !!this.run?.asked && this.run.place < 0;
  }

  /** When "can't listen now" was tapped. */
  private quietAt = quietSince();

  /** Whether lessons may ask listening questions. */
  private get hears(): boolean {
    return !this.p.mute && this.opts.canHear !== false && !(Math.abs(this.now() - this.quietAt) < QUIET_MS);
  }

  /** Back to the lesson left part way, if it's this one. */
  private resume(id: string): boolean {
    const w = this.paused;
    if (!w || w.run.id !== id) return false;
    this.paused = null;
    this.run = w.run;
    if (!this.hears) w.run.unhear();
    this.metAtRun = w.met;
    // Seen before it was left, so it can't be timed.
    this.clock = { step: w.run.step ?? null, from: null, first: null };
    this.resumedAt = w.run.asked || w.run.i > 0 ? w.run.step : null;
    this.scr = 'les';
    return true;
  }

  private startLesson(L: Lesson, place = -1, again = false) {
    const run = new LessonRun(L, this.p, this.rng, this.now(), place, again, this.hears);
    // Nothing to ask (for example a practice run with no pictured words): stay put.
    if (!run.steps.length) return;
    this.runSerial++;
    // The faded-words review comes in before a lesson, which still waits where it was left.
    if (L.id !== DUE_ID) this.paused = null;
    this.metAtRun = new Set([...knownWords(this.p), ...Object.keys(this.p.words).filter((w) => (this.p.words[w]?.r ?? 0) > 0)]);
    this.run = run;
    this.scr = 'les';
  }

  /** Placement: the checkpoint of the unit at path position `k` (or the next one that has one). */
  private placeFrom(k: number) {
    while (k < PATH_UNITS.length && UNITS[PATH_UNITS[k]].nt) k++;
    const j = k < PATH_UNITS.length ? PATH_UNITS[k] : -1;
    const n = this.runSerial;
    if (j >= 0) this.startLesson(lesson(testOf(j)!), j);
    // Past the last checkpoint, or nothing to ask: the quiz is over.
    if (this.runSerial === n) this.endPlacement();
  }

  /** The unit the placement quiz is on. (Nothing is logged about it until the first one is passed.) */
  get placeNext(): number {
    return this.p.placing ?? PLACED[0];
  }

  /** A placement quiz left part way carries on from the unit it had reached (Joe, 2026-12-24). */
  private pickUpPlacement() {
    const at = this.p.placing;
    if (at === null) return;
    this.placeRes = Object.fromEntries(
      // Not a unit added to the course since: the quiz never asked it.
      PLACED.slice(0, PLACED.indexOf(at)).filter((j) => this.p.done.has(testOf(j)!)).map((j) => [j, true]),
    );
    this.justPassed = null;
    this.scr = 'mile';
  }

  /** The placement quiz is over. Words it showed you know aren't news: no ✨ sin! flood on the path (QA, 2026-12-18). */
  private endPlacement() {
    this.scr = 'res';
    if (this.p.placing !== null) this.log([{ type: 'placing', t: this.now(), unit: null }]);
    this.keepHeld();
    // The whole snapshot, simpleAtOpen included: left true, passing the starter unit here counted as the path
    // opening up, whose reveal skips scrolling to the current lesson (review, 2026-12-22; pitfall 43).
    this.snapshotKnown();
  }

  act(a: Action) {
    const r = this.run;
    const now = this.now();
    // Whatever comes next answers "start again?". Android's back button only closes it.
    if (Math.abs(now - this.askedAt) < ASK_SETTLE_MS && ['answer', 'letter', 'tile', 'untile', 'go'].includes(a.type)) return;
    const asking = this.asking;
    if (asking) this.askedAt = now;
    this.asking = false;
    switch (a.type) {
      case 'ask':
        this.asking = this.canRestart;
        break;
      case 'carryOn':
        break;
      case 'again':
        // Not `retake`: a review started again part way is still that review, with the same words.
        if (r && asking && this.canRestart) {
          const met = this.metAtRun;
          this.startLesson(r.lesson, -1, true);
          if (this.run === r) break;
          // Words new in this lesson keep their main picture, though some have been answered by now.
          this.metAtRun = met;
        }
        break;
      case 'path':
      case 'stats':
        if (asking) break;
        // Closing the placement quiz never ends it or loses anything (Joe, 2026-12-24: "I was just worried clicking it
        // would make me lose my progress"): a screen says what's saved, and it's finished or carried on from there.
        if (this.scr === 'les' && r && r.place >= 0) {
          // On the unit's last answer, passed: that's saved first, or finishing here would lose it (review, 2026-12-24).
          if (r.passedAlready) {
            this.act({ type: 'go' });
            return;
          }
          this.justPassed = null;
          this.scr = 'mile';
          break;
        }
        if (this.scr === 'mile') break;
        if (this.scr === 'les' && r && !r.finished && ORDER.includes(r.id)) this.paused = { run: r, met: this.metAtRun };
        this.scr = a.type;
        break;
      case 'notes':
        this.notes = !this.notes;
        break;
      case 'tour':
        this.notes = false;
        this.tourBack = this.scr === 'tour' ? this.tourBack : this.scr;
        this.tourAtEnd = a.at === 'end';
        this.scr = 'tour';
        break;
      case 'tourDone':
        this.opts.onTourDone?.();
        this.scr = this.tourBack;
        if (a.then) {
          this.act({ type: a.then });
          return;
        }
        break;
      case 'test':
        this.notes = false;
        this.placeRes = {};
        this.held = this.store.progress.started ? null : { ev: [], p: replay(this.store.events) };
        // From the start again, not from where one left part way had got to (Settings stays open beside it on a computer).
        if (this.p.placing !== null) this.log([{ type: 'placing', t: now, unit: null }]);
        this.placeFrom(0);
        break;
      case 'placeOn':
        // Ignore a second tap: the quiz has already gone on.
        if (this.scr !== 'mile') break;
        // Stopped with ✕: back to the same question.
        if (r && r.place === this.placeNext && !r.finished) this.scr = 'les';
        else this.placeFrom(PATH_UNITS.indexOf(this.placeNext));
        break;
      case 'placeEnd':
        if (this.scr !== 'mile') break;
        // The unit it stops at isn't a failed one: the results show it as where you start (review, 2026-12-24).
        this.run = null;
        this.endPlacement();
        // Nothing passed: no results to show.
        if (!Object.values(this.placeRes).includes(true)) this.scr = 'path';
        break;
      case 'new':
        this.held = null;
        this.store.append([{ type: 'onboarded', t: now }]);
        forgetTourAt();
        // The starter unit's first lesson: easy picture words, nothing about the interface yet.
        this.startLesson(lesson(ORDER[0]));
        break;
      case 'les':
        // Words may have faded while the path was open: the review comes first.
        {
          const id = a.id === currentLesson(this.p) && this.needsReview() ? DUE_ID : a.id;
          if (!this.resume(id)) this.startLesson(lesson(id));
        }
        break;
      case 'ov':
        this.ov = a.id;
        this.scr = 'ov';
        break;
      case 'me':
        this.scr = 'me';
        break;
      case 'look':
        // Ignore a second tap on ✓: the first one has already moved on.
        if (this.scr === 'me') {
          this.log([{ type: 'look', t: now, look: a.look }]);
          // Questions left part way are about how they looked before.
          if (this.paused?.run.id === LOOK_ID) this.paused = null;
          this.scr = 'path';
        } else if (this.scr === 'les' && r?.step?.t === 'look') {
          this.log([{ type: 'look', t: now, look: a.look }]);
          r.wear(a.look);
          this.act({ type: 'go' });
          return;
        }
        break;
      case 'mix':
        this.startLesson(lesson(MIX_ID));
        break;
      case 'weak':
        this.startLesson(lesson(WEAK_ID));
        break;
      case 'unit':
        this.startLesson(lesson(unitPracticeId(a.j)));
        break;
      case 'due':
        this.startLesson(lesson(DUE_ID));
        break;
      case 'prac':
        if (r) this.startLesson(practiceOf(r.missed));
        break;
      case 'tprac':
        if (r) this.startLesson(practiceOf(r.missed));
        break;
      case 'retake':
        // A practice round or the faded-words review replays the same words (Codex, PR 28: replay did nothing).
        if (r && (r.id === PRAC_ID || r.lesson.mix === 3)) this.startLesson(practiceOf([...(r.lesson.w || []), ...(r.lesson.s || [])]));
        else if (r) this.startLesson(lesson(r.id));
        break;
      case 'answer':
        if (r) this.log(r.answer(a.kind, a.value, now, this.thought(now)));
        break;
      case 'letter':
        // Already typed right: ? just checks it, no hint and no miss (Joe, 2026-12-18).
        // (After a hint it's still checked as typed, and the hint makes it a miss.)
        if (r && r.typedRight(a.typed ?? '')) this.log(r.answer('chk', a.typed ?? '', now, this.thought(now)));
        else if (r && r.hintLetter(a.typed) === null) this.log(r.answer('idk', '', now, this.thought(now)));
        break;
      case 'tile':
        r?.placeTile(a.i);
        this.begun(!!r?.arr.length);
        break;
      case 'untile':
        r?.removeTile(a.i);
        this.begun(!!r?.arr.length);
        break;
      case 'go': {
        // Ignore repeats (a fast double tap) and skipping an unanswered question.
        if (!r || r.finished || this.scr !== 'les' || (r.step && isQuestion(r.step) && !r.fb)) break;
        r.next();
        if (!r.finished) break;
        const ev = r.complete(now);
        if (r.place >= 0) {
          this.placeRes[r.place] = r.pass;
          const next = r.pass ? PLACED[PLACED.indexOf(r.place) + 1] : undefined;
          // Logged together, so the unit is never saved without where the quiz goes on.
          this.log(next === undefined ? ev : [...ev, { type: 'placing', t: now, unit: next }]);
          if (next === undefined) this.endPlacement();
          else {
            this.keepHeld();
            this.snapshotKnown();
            this.justPassed = r.place;
            this.scr = 'mile';
          }
          break;
        }
        this.log(ev);
        this.scr = 'done';
        break;
      }
      case 'quiet':
        this.quietAt = now;
        noteQuiet(now);
        r?.unhear();
        break;
      case 'mute':
      case 'phon':
        this.log([{ type: 'setting', t: now, key: a.type, value: !this.p[a.type] }]);
        if (a.type === 'phon') break;
        // Turned back on: they can listen again.
        if (!this.p.mute) {
          this.quietAt = -Infinity;
          noteQuiet(null);
        } else r?.unhear();
        break;
      case 'pin':
        this.log([{ type: 'pin', t: now, word: a.word, on: !this.p.pins.has(a.word) }]);
        break;
      case 'reset':
        this.store.append([{ type: 'reset', t: now, scope: 'all' }]);
        this.run = null;
        this.paused = null;
        this.placeRes = {};
        this.held = null;
        this.notes = false;
        this.tourAtEnd = false;
        this.tourBack = 'path';
        forgetSeen();
        this.quietAt = -Infinity;
        this.snapshotKnown();
        this.scr = 'tour';
        break;
    }
    this.emit();
  }
}
