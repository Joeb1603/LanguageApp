/**
 * A lesson in progress: answers, feedback, re-asking missed questions, and the events
 * to log when it ends. Mutable on purpose; the UI re-renders after each call.
 */
import { NOUN, PH, PICTURED, UNITS, lesson as getLesson, type Lesson } from './content';
import { buildSteps, isQuestion, sentencesFrom, type Step } from './lessons';
import { wordsUpTo } from './path';
import type { Progress, ProgressEvent } from './progress';
import { shuffle, type Rng } from './rng';
import { full, norm } from './text';

/** Share of a checkpoint that must be right to pass. */
export const PASS_MARK = 0.8;

export interface Feedback {
  /** true right, false wrong, null "I don't know". */
  ok: boolean | null;
  /** The right answer. */
  txt: string;
  /** What was given. */
  v: string;
}

/** Stars for a lesson from first-try misses: 3 for none, 2 for one or two, 1 for more. */
export const starsFor = (misses: number): number => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);

/** Stars for each lesson of a unit, judged from a checkpoint's right and wrong words. */
export function unitStars(unit: number, right: string[], wrong: string[]): Record<string, number> {
  const ok = new Set(right);
  const bad = new Set(wrong);
  const out: Record<string, number> = {};
  const score = (r: number, m: number) => (m === 0 && r > 0 ? 3 : r > m ? 2 : 1);
  for (const id of UNITS[unit].ls) {
    const L = getLesson(id);
    if (L.chk || L.intro || L.mix) continue;
    // Only words the checkpoint asks about count. A lesson with none of them (the e
    // lesson teaches a particle) is judged on the whole checkpoint instead.
    const W = [...(L.w || []), ...(L.n || [])];
    out[id] = W.length
      ? score(W.filter((w) => ok.has(w) && !bad.has(w)).length, W.filter((w) => bad.has(w)).length)
      : score(right.length, wrong.length);
  }
  return out;
}

/**
 * The placement quiz's own pass mark. Two slips in a unit's test don't send someone who knows it back to its start:
 * at the usual 80%, two wrong answers in the first six ended the quiz (user experience test, 2026-12-22).
 */
export const PLACE_PASS = 0.7;

/** Placement stops after this many misses in a row. */
export const PLACE_STOP = 3;

/** toki pona words the course doesn't use: typing one is a different word, not a typo (tawa / lawa, suli / suwi). */
const OTHER_WORDS = new Set(
  `a akesi alasa ale ali anpa ante anu awen esun insa jaki jelo jo kala ken kepeken kin kipisi kiwen ko kon kulupu kute
  lanpan lawa leko len lete linja lipu loje lupa mama mani meli meso mije misikeke moli monsi monsuta mun musi namako nasa
  nena noka oko olin ona pake palisa pan pilin pimeja pini pipi poka poki pu sama seli selo sewi sijelo sike sinpin sona
  soko sonko suwi taso tan tenpo toki tonsi tu uta utala walo wan waso wawa weka wile`.split(/\s+/),
);

/** Whether two words differ by one letter: changed, missing, extra, or two neighbours swapped. */
function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export class LessonRun {
  readonly id: string;
  readonly lesson: Lesson;
  /** Placement: the unit being tested, or -1 for a normal lesson. */
  readonly place: number;
  steps: Step[];
  i = 0;
  fb: Feedback | null = null;
  /** Tile indices placed in a build question. */
  arr: number[] = [];
  /** Letters of the answer revealed with ? in this typing question (letter hints). */
  hinted = 0;
  /** Words answered wrong at least once. */
  bad = new Set<string>();
  /** Of those, the ones missed on their own, not as part of a sentence. */
  badOwn = new Set<string>();
  /** Sentences missed: the end screen lists these, not all their words, and practises them (Joe, 2026-12-23). */
  badS: string[] = [];
  /** Sentences answered right. */
  okS: string[] = [];
  /** Words in at least one right answer. */
  right = new Set<string>();
  /** Any question has been asked. */
  asked = false;
  /** Every word asked, in order: the lesson's own and any older ones mixed in (Joe, 2026-12-18: waso was asked but missing at the end). */
  seen: string[] = [];
  /** First-try misses. */
  nmiss = 0;
  /** Checkpoint tallies. */
  tot = 0;
  sc = 0;
  okw: string[] = [];
  mw: string[] = [];
  /** "I don't know" (?) answers in a row. */
  missRun = 0;
  /** Placement stopped early: the learner had clearly reached their level. */
  stoppedEarly = false;
  /** Set when the lesson ends. */
  pass = false;
  stars = 0;
  private rng: Rng;

  constructor(lesson: Lesson, p: Progress, rng: Rng, now: number, place = -1) {
    const b = buildSteps(lesson, p, rng, now);
    this.id = lesson.id;
    this.lesson = b.lesson;
    this.steps = b.steps;
    this.place = place;
    this.rng = rng;
    this.allowed = wordsUpTo(p, lesson.id);
  }
  /** Words this lesson may show (`wordsUpTo`): fillers added later stay inside it too. */
  private allowed: Set<string>;

  get step(): Step | undefined {
    return this.steps[this.i];
  }

  get finished(): boolean {
    return this.i >= this.steps.length;
  }

  /**
   * The progress bar, in percent. It only moves forward (Joe, 2026-12-22): a miss adds a repeat, which used to
   * shrink the filled share. Each step now fills an equal part of what's left, so repeats only make later steps
   * smaller, and the last step always fills it.
   */
  get progress(): number {
    return this.filled * 100;
  }
  private filled = 0;

  /**
   * Letter hints: in a typing question (not placement), ? reveals the answer one letter at a
   * time. Returns the revealed start of the answer, or null when ? should just show the answer
   * (placement, other questions, or every letter already shown). Any hint makes the answer
   * count as not known (Joe): the word comes back later and earns no credit.
   * It builds on what's typed (Joe): the right start of it stays, plus the next letter, so "te" for
   * telo becomes "tel", and "tx" goes back to "te".
   */
  /** Whether this is a right answer to the current typing question (before any hint counts against it). */
  typedRight(typed: string): boolean {
    const st = this.step;
    if (!st || st.t !== 'type') return false;
    const v = norm(typed);
    return !!v && (v === st.a || v === norm(full(st)) || (st.q === '_' && v === norm(`ni li ${st.a}`)));
  }

  /**
   * Placement only: one letter wrong, missing, extra or swapped in a word of four letters or more is a typo, not a
   * word they don't know, unless it spells another word. The answer panel shows the right spelling.
   */
  private typo(typed: string): boolean {
    const st = this.step;
    if (this.place < 0 || !st || st.t !== 'type' || st.a.length < 4) return false;
    const v = norm(typed);
    return !(v in PH) && !OTHER_WORDS.has(v) && oneSlip(v, st.a);
  }

  hintLetter(typed = ''): string | null {
    const st = this.step;
    // The placement quiz too (Joe, 2026-12-18: be consistent). A hinted answer counts as not known there,
    // and toward the PLACE_STOP run, so hints can't place anyone too far ahead.
    if (!st || st.t !== 'type' || this.fb) return null;
    // Typing the whole sentence is fine too, so count letters from where the blank starts (review, 2026-12-22:
    // ? part way through a sentence threw the right letters away).
    let t = typed.toLowerCase().trimStart();
    const before = st.q === '_' ? 'ni li ' : st.q.slice(0, st.q.indexOf('_'));
    if (before && t.startsWith(before)) t = t.slice(before.length);
    let ok = 0;
    while (ok < t.length && ok < st.a.length && t[ok] === st.a[ok]) ok++;
    // The next letter, not a space: spaces come free.
    while (ok < st.a.length && st.a[ok] === ' ') ok++;
    if (ok >= st.a.length) return null;
    this.hinted = ok + 1;
    // Spaces come free with the letter before them.
    while (this.hinted < st.a.length && st.a[this.hinted] === ' ') this.hinted++;
    return st.a.slice(0, this.hinted);
  }

  /**
   * Answers the current question. kind 'idk' is the ? button. For pick questions `value`
   * is the chosen option; for typing it is the text typed; build questions use `arr`.
   * Returns the events to log (none if the answer was empty).
   */
  answer(kind: 'chk' | 'idk' | 'opt', value = '', now = Date.now()): ProgressEvent[] {
    const st = this.step;
    if (!st || !isQuestion(st) || this.fb) return [];
    let ok: boolean | null;
    let txt: string;
    let v: string;
    const idk = kind === 'idk';
    switch (st.t) {
      case 'type': {
        v = norm(value);
        if (!idk && !v) return [];
        txt = full(st);
        // The sentence, or the word alone; "ni li <word>" (this is <word>) also counts for a lone word.
        ok = idk ? null : this.typedRight(value) || this.typo(value);
        // Helped by letter hints: shown the answer, not known (Joe: ? always counts as a miss).
        if (this.hinted > 0 && ok === true) ok = null;
        break;
      }
      case 'build': {
        txt = st.s;
        if (idk) {
          v = '';
          ok = null;
        } else {
          if (!this.arr.length) return [];
          v = this.arr.map((i) => st.tiles[i]).join(' ');
          ok = v === st.s;
        }
        break;
      }
      case 'pick':
        v = value;
        txt = st.k;
        ok = idk ? null : v === st.k;
        break;
      case 'pickS':
        v = value;
        txt = st.s;
        ok = idk ? null : v === st.s;
        break;
    }
    const wk = st.t === 'pick' ? st.k : st.t === 'type' ? st.a : null;
    const ev: ProgressEvent = {
      type: 'answer', t: now, lesson: this.id, step: st.t, word: wk, ok, typed: st.t === 'type', expected: txt, given: v,
    };
    this.asked = true;
    if (ok !== true && !st.re) this.nmiss++;
    const LW = this.lesson.w || this.lesson.n || [];
    const s = st.t === 'build' || st.t === 'pickS' ? st.s : '';
    // A lesson with no words of its own (e) counts every pictured word in its sentences: otherwise its end screen
    // had nothing to show for a missed sentence (review, 2026-12-22).
    const asked = wk ? [wk] : s.split(' ').filter((x) => (LW.length ? LW.includes(x) : PICTURED.has(x)));
    asked.forEach((x) => !this.seen.includes(x) && this.seen.push(x));
    if (ok === true) {
      asked.forEach((x) => this.right.add(x));
      if (s && !this.okS.includes(s)) this.okS.push(s);
    } else {
      asked.forEach((x) => this.bad.add(x));
      if (!s) asked.forEach((x) => this.badOwn.add(x));
      else if (!this.badS.includes(s)) this.badS.push(s);
    }
    this.fb = { ok, txt, v };

    if (this.lesson.chk) {
      // Checkpoints: no retries.
      this.tot++;
      if (ok === true) {
        this.sc++;
        this.missRun = 0;
        this.okw.push(wk || txt);
      } else {
        // Only ? counts towards stopping placement; a slip in an answer the learner knows doesn't.
        if (ok === null) this.missRun++;
        else this.missRun = 0;
        this.mw.push(wk || txt);
      }
      return [ev];
    }

    if (ok !== true && (st.t === 'type' || !st.re)) {
      // Ask it again after a couple of other questions. If this was the last question,
      // add a quick extra one first so the repeat isn't immediate.
      if (this.i === this.steps.length - 1) this.addFiller(st);
      this.steps.splice(Math.min(this.i + 3, this.steps.length), 0, { ...st, re: true });
    }
    return [ev];
  }

  private addFiller(st: Step) {
    const L = this.lesson;
    const sh = <T>(a: readonly T[]) => shuffle(a, this.rng);
    if (L.w && L.w.length) {
      const skip = st.t === 'type' ? st.a : st.t === 'pick' ? st.k : '';
      // Another word from the lesson, or an everyday noun if the lesson has only one word.
      const nouns = NOUN.filter((x) => this.allowed.has(x));
      const k = sh(L.w.filter((x) => x !== skip))[0] || sh(nouns.filter((x) => x !== skip))[0];
      if (!k) return;
      const others = sh([...new Set([...L.w, ...sh(nouns)])].filter((x) => x !== k));
      this.steps.push({ t: 'pick', k, o: sh([k, ...others.slice(0, 3)]), re: true });
    } else if (L.s && L.s.length) {
      const S = L.prac ? [...new Set([...L.s, ...sentencesFrom(this.allowed)])] : L.s;
      const cur = st.t === 'type' ? full(st) : st.t === 'build' || st.t === 'pickS' ? st.s : '';
      const x = sh(S.filter((y) => y !== cur))[0];
      if (!x) return;
      this.steps.push({ t: 'pickS', s: x, o: sh([x, ...sh(S.filter((y) => y !== x)).slice(0, 2)]), re: true });
    }
  }

  /** Tap a tile into the sentence line. */
  placeTile(i: number) {
    if (!this.fb && !this.arr.includes(i)) this.arr.push(i);
  }

  /** Tap a tile back out of the sentence line. */
  removeTile(i: number) {
    if (!this.fb) this.arr = this.arr.filter((x) => x !== i);
  }

  /** Moves on from a teaching screen or from feedback. */
  next() {
    this.fb = null;
    this.arr = [];
    this.hinted = 0;
    if (!this.finished) this.filled += (1 - this.filled) / (this.steps.length - this.i);
    this.i++;
    if (this.place >= 0 && !this.finished && this.placementOver()) {
      this.stoppedEarly = true;
      this.i = this.steps.length;
      this.filled = 1;
    }
  }

  /**
   * Placement only: stop asking once the learner has clearly hit their level, after
   * PLACE_STOP ? answers in a row, or when even all-right answers from here couldn't pass.
   * A stopped checkpoint is not passed: the learner is placed at that unit.
   */
  private placementOver(): boolean {
    if (this.missRun >= PLACE_STOP) return true;
    const left = this.steps.slice(this.i).filter(isQuestion).length;
    return this.tot > 0 && (this.sc + left) / (this.tot + left) < this.passMark;
  }

  private get passMark(): number {
    return this.place >= 0 ? PLACE_PASS : PASS_MARK;
  }

  /** Checkpoint score as a share. */
  get ratio(): number {
    return this.tot ? this.sc / this.tot : 0;
  }

  /**
   * Call once when `finished`. Works out pass and stars and returns the events to log.
   */
  complete(now = Date.now()): ProgressEvent[] {
    const L = this.lesson;
    const ev: ProgressEvent[] = [];
    this.pass = !L.chk || (!this.stoppedEarly && this.ratio >= this.passMark);
    // A partial score isn't a test score: keep it out of the record.
    if (L.chk && !this.stoppedEarly) ev.push({ type: 'testScore', t: now, lesson: this.id, sc: this.sc, tot: this.tot });
    if (L.chk && this.pass) ev.push({ type: 'unitPassed', t: now, unit: L.unit!, stars: unitStars(L.unit!, this.okw, this.mw) });
    if (this.pass && !L.chk && !L.prac) {
      this.stars = this.asked ? starsFor(this.nmiss) : 0;
      ev.push({ type: 'lessonDone', t: now, lesson: this.id, ...(this.stars ? { stars: this.stars } : {}) });
    }
    // A finished path review is logged too, so the path knows when it last asked for one.
    if (L.mix === 3) ev.push({ type: 'lessonDone', t: now, lesson: this.id });
    return ev;
  }
}
