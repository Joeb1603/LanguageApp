/**
 * Progress is never stored directly. The app keeps an append-only log of events
 * (mostly answers) and derives everything else by replaying it, so the log can be
 * exported, imported, merged or synced later without losing history.
 */
import { DUE_ID, INTRO_ID, lesson, lessonWords, LESSONS, PLACED, UNITS } from './content';
import { OLD_UNITS } from './shipped';
import { isLook, safeLook, type Look } from './look';
import { taughtWord } from './path';
import { sentenceKind } from './sentences';
import { PACE_KEEP, TOO_LONG, isSlow, recordAnswer, type WordStat } from './strength';

export type StepKind = 'pick' | 'pickS' | 'type' | 'build' | 'typeS' | 'me';

export type ProgressEvent =
  | {
      type: 'answer';
      t: number;
      lesson: string;
      step: StepKind;
      /** The word being tested, or null for sentence questions. */
      word: string | null;
      /** A whole sentence with one word swapped for another: the right word, which gets the miss (Joe, 2026-12-28). */
      swap?: string;
      /** A whole sentence typed right in a test: the unit's words in it, which get the credit (Joe, 2026-12-29). */
      knew?: string[];
      /** One missed there: the unit's words that weren't given, which get the miss. */
      lost?: string[];
      /** A listening question: it was heard, not shown (Joe, 2026-12-29). */
      ear?: true;
      /**
       * Thinking time: ms from the question coming up to the first letter, block or tap (Joe, 2026-12-29). Left out when
       * it says nothing: they left the app or the lesson, only heard the question, or had just been shown the answer.
       */
      ms?: number;
      /** true right, false wrong, null "I don't know" (counts as wrong). */
      ok: boolean | null;
      typed: boolean;
      expected: string;
      given: string;
    }
  /** stars: 0 when something was given up on; left out when nothing was asked. told: its stories (`tales`), or the pairs in place of them (`beside`), were in it. */
  | { type: 'lessonDone'; t: number; lesson: string; stars?: number; told?: true }
  | { type: 'testScore'; t: number; lesson: string; sc: number; tot: number }
  /** ls: the lessons it covered, as the unit was that day. Events from before that was kept have none (`OLD_UNITS`). */
  | { type: 'unitPassed'; t: number; unit: number; stars: Record<string, number>; ls?: string[] }
  | { type: 'pin'; t: number; word: string; on: boolean }
  | { type: 'setting'; t: number; key: 'phon' | 'mute'; value: boolean }
  /** The learner's character, made or changed. */
  | { type: 'look'; t: number; look: Look }
  /** The learner finished getting started (the tour's question, and placement if they took it). */
  | { type: 'onboarded'; t: number }
  /** The placement quiz goes on at this unit next time (null: it's over), so closing the app doesn't lose it. */
  | { type: 'placing'; t: number; unit: number | null }
  /** progress: forget learning progress; all: also pins, settings and the character. */
  | { type: 'reset'; t: number; scope: 'progress' | 'all' };

/** Stars a lesson needs before the next one opens. */
export const UNLOCK_STARS = 2;

export interface Progress {
  /** Finished lesson ids, in the order they were finished. */
  done: Set<string>;
  /**
   * Lessons that open the next one: finished with at least UNLOCK_STARS (or with nothing to
   * score, like the intro), or covered by passing their unit's checkpoint.
   */
  cleared: Set<string>;
  /** When each lesson was first cleared. */
  clearedAt: Record<string, number>;
  /** Lessons actually worked through (lessonDone), as opposed to covered by passing a test. */
  taught: Set<string>;
  /** Of those, the ones finished with their stories in them (`Lesson.tales`). */
  told: Set<string>;
  /** When the last path review (faded words) was finished, or 0. */
  lastReview: number;
  /** Words met in finished lessons. */
  known: Set<string>;
  /** Best stars per lesson. */
  stars: Record<string, number>;
  /** Best checkpoint score per checkpoint lesson. */
  tests: Record<string, { sc: number; tot: number }>;
  words: Record<string, WordStat>;
  /** The latest thinking times of right answers, by kind of question (`paceKind`): how quick this learner usually is. */
  pace: Record<string, number[]>;
  /** Kinds of sentence built right from blocks, or typed whole in a test (`sentenceKind`): lessons can ask those as typing. */
  built: Set<string>;
  /** Sentences missed, and how many right answers each still needs before it counts as known (`SENTENCE_BACK`). */
  missedS: Record<string, number>;
  /** The intro lesson has been seen (or skipped by passing unit 1). */
  intro: boolean;
  pins: Set<string>;
  phon: boolean;
  mute: boolean;
  /** Anything has been answered since the last reset. */
  started: boolean;
  /** The unit an unfinished placement quiz goes on at: every tested unit before it was passed. */
  placing: number | null;
  /** The learner's character, or null until they've made one. */
  look: Look | null;
}

/**
 * Right answers a missed sentence needs. Two, as for a word: it's asked again in the lesson it was missed in, so one
 * would always hide the miss.
 */
const SENTENCE_BACK = 2;

export function emptyProgress(): Progress {
  return {
    done: new Set(),
    cleared: new Set(), clearedAt: {}, taught: new Set(), told: new Set(), lastReview: 0,
    known: new Set(),
    stars: {},
    tests: {},
    words: {},
    pace: {},
    built: new Set(),
    missedS: {},
    intro: false,
    pins: new Set(),
    phon: true,
    mute: false,
    started: false,
    placing: null,
    look: null,
  };
}

function finish(p: Progress, id: string) {
  p.done.add(id);
  const l = LESSONS.get(id);
  if (l) lessonWords(l).forEach((w) => p.known.add(w));
}

function clear(p: Progress, id: string, t: number) {
  if (!p.cleared.has(id)) p.clearedAt[id] = t;
  p.cleared.add(id);
}

/** Times are only compared within a kind of question. A word in a sentence's gap takes longer to read than one alone. */
const paceKind = (e: Extract<ProgressEvent, { type: 'answer' }>): string => (e.expected.includes(' ') ? `${e.step} in a sentence` : e.step);

/** Whether a word's right answer was slow, if that can be told; its time then counts towards the usual one. */
function timed(p: Progress, e: Extract<ProgressEvent, { type: 'answer' }>): boolean | undefined {
  if (e.ms === undefined || !e.word || e.ok !== true || e.ms > TOO_LONG) return undefined;
  const usual = (p.pace[paceKind(e)] ??= []);
  const slow = isSlow(e.ms, usual);
  usual.push(e.ms);
  if (usual.length > PACE_KEEP) usual.shift();
  return slow;
}

/** Applies one event to `p` in place. Unknown lessons are ignored so old logs keep loading. */
export function applyEvent(p: Progress, e: ProgressEvent): Progress {
  switch (e.type) {
    case 'answer':
      p.started = true;
      // Writing down what was heard doesn't show what it means, so it earns no credit. A miss still counts.
      if (e.ear && e.typed && e.ok === true) break;
      if (e.word) p.words[e.word] = recordAnswer(p.words[e.word], e.ok === true, e.typed, e.t, timed(p, e));
      for (const w of e.knew ?? []) p.words[w] = recordAnswer(p.words[w], true, e.typed, e.t);
      for (const w of e.lost ?? []) p.words[w] = recordAnswer(p.words[w], false, e.typed, e.t);
      // Not a word never met, in a test passed to skip ahead: any stats make it count as known (pitfall 12).
      if (e.swap && !e.lost?.includes(e.swap) && (p.words[e.swap] || taughtWord(p, e.swap))) p.words[e.swap] = recordAnswer(p.words[e.swap], false, e.typed, e.t);
      if ((e.step === 'build' || e.step === 'typeS') && e.ok === true) p.built.add(sentenceKind(e.expected));
      if (e.step === 'pickS' || e.step === 'build' || e.step === 'typeS') {
        if (e.ok !== true) p.missedS[e.expected] = SENTENCE_BACK;
        else if (p.missedS[e.expected] && !--p.missedS[e.expected]) delete p.missedS[e.expected];
      }
      break;
    case 'lessonDone': {
      p.started = true;
      if (!LESSONS.has(e.lesson)) break;
      if (e.lesson === DUE_ID) {
        p.lastReview = Math.max(p.lastReview, e.t);
        break;
      }
      const clears = e.stars === undefined || e.stars >= UNLOCK_STARS;
      // Clearing a review on the path counts as a review too, so a faded-words one doesn't
      // follow straight after. Replaying an old one, or scraping one star, doesn't.
      if (lesson(e.lesson).mix === 4 && clears && !p.cleared.has(e.lesson)) p.lastReview = Math.max(p.lastReview, e.t);
      finish(p, e.lesson);
      p.taught.add(e.lesson);
      if (e.told) p.told.add(e.lesson);
      if (clears) clear(p, e.lesson, e.t);
      if (e.stars) p.stars[e.lesson] = Math.max(p.stars[e.lesson] || 0, e.stars);
      if (lesson(e.lesson).intro) p.intro = true;
      break;
    }
    case 'look':
      p.look = safeLook(e.look);
      break;
    case 'onboarded':
      p.started = true;
      break;
    case 'placing':
      p.placing = e.unit !== null && PLACED.includes(e.unit) ? e.unit : null;
      break;
    case 'testScore': {
      const o = p.tests[e.lesson];
      if (e.tot > 0 && (!o || e.sc / e.tot > o.sc / o.tot)) p.tests[e.lesson] = { sc: e.sc, tot: e.tot };
      break;
    }
    case 'unitPassed': {
      if (!UNITS[e.unit]) break;
      p.started = true;
      // Only what was there when the test was passed: a lesson added to the unit since hasn't been done (Joe, 2026-12-24).
      for (const id of e.ls ?? OLD_UNITS[e.unit] ?? []) {
        if (!LESSONS.has(id)) continue;
        const st = e.stars[id];
        if (st) p.stars[id] = Math.max(p.stars[id] || 0, st);
        finish(p, id);
        clear(p, id, e.t);
      }
      // Passing the first interface unit also covers the intro.
      if (e.unit <= 1) {
        finish(p, INTRO_ID);
        clear(p, INTRO_ID, e.t);
        p.intro = true;
      }
      break;
    }
    case 'pin':
      if (e.on) p.pins.add(e.word);
      else p.pins.delete(e.word);
      break;
    case 'setting':
      p[e.key] = e.value;
      break;
    case 'reset': {
      const keep = e.scope === 'progress' ? { pins: p.pins, phon: p.phon, mute: p.mute, look: p.look } : {};
      Object.assign(p, emptyProgress(), keep);
      break;
    }
  }
  return p;
}

export function replay(events: readonly ProgressEvent[]): Progress {
  const p = emptyProgress();
  for (const e of events) applyEvent(p, e);
  return p;
}

const STEP_KINDS: StepKind[] = ['pick', 'pickS', 'type', 'build', 'typeS', 'me'];
const isCount = (x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 0;
const isStar = (x: unknown) => x === 1 || x === 2 || x === 3;

/** Checks that an unknown value looks like a progress event (used when importing). */
export function isProgressEvent(x: unknown): x is ProgressEvent {
  if (!x || typeof x !== 'object') return false;
  const e = x as Record<string, unknown>;
  if (typeof e.t !== 'number' || !Number.isFinite(e.t)) return false;
  switch (e.type) {
    case 'answer':
      return typeof e.lesson === 'string' && STEP_KINDS.includes(e.step as StepKind) && (e.word === null || typeof e.word === 'string') &&
        (e.ok === null || typeof e.ok === 'boolean') && typeof e.typed === 'boolean' &&
        typeof e.expected === 'string' && typeof e.given === 'string' && (e.swap === undefined || typeof e.swap === 'string') && (e.ear === undefined || e.ear === true) &&
        (e.ms === undefined || (typeof e.ms === 'number' && Number.isFinite(e.ms) && e.ms >= 0)) &&
        [e.knew, e.lost].every((a) => a === undefined || (Array.isArray(a) && a.every((x) => typeof x === 'string')));
    case 'lessonDone':
      return typeof e.lesson === 'string' && (e.stars === undefined || e.stars === 0 || isStar(e.stars)) && (e.told === undefined || e.told === true);
    case 'testScore':
      return typeof e.lesson === 'string' && isCount(e.sc) && isCount(e.tot) && (e.sc as number) <= (e.tot as number);
    case 'unitPassed':
      return isCount(e.unit) && !!e.stars && typeof e.stars === 'object' && !Array.isArray(e.stars) &&
        Object.values(e.stars).every(isStar) && (e.ls === undefined || (Array.isArray(e.ls) && e.ls.every((x) => typeof x === 'string')));
    case 'look':
      return isLook(e.look);
    case 'placing':
      return e.unit === null || isCount(e.unit);
    case 'pin':
      return typeof e.word === 'string' && typeof e.on === 'boolean';
    case 'setting':
      return (e.key === 'phon' || e.key === 'mute') && typeof e.value === 'boolean';
    case 'reset':
      return e.scope === 'progress' || e.scope === 'all';
    case 'onboarded':
      return true;
    default:
      return false;
  }
}
