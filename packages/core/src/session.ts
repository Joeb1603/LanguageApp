/**
 * A lesson in progress: answers, feedback, re-asking missed questions, and the events
 * to log when it ends. Mutable on purpose; the UI re-renders after each call.
 */
import { NOUN, PICTURED, UNITS, inScenes, lesson as getLesson, type Lesson } from './content';
import { buildSteps, everyday, isQuestion, pickSentence, sentencesFrom, type Step } from './lessons';
import { knownWords, testCovers, wordsUpTo } from './path';
import { lookQuestions, type Look } from './look';
import type { Progress, ProgressEvent } from './progress';
import { shuffle, type Rng } from './rng';
import { broader, gapAlso, pickClash, isTypo, nearly, sameSentences, oneWord, sentenceSaid, swappedWord } from './sentences';
import { backToBack, givesAway, sameThing, spread } from './spread';
import { full, norm } from './text';

/** Share of a checkpoint that must be right to pass. */
export const PASS_MARK = 0.8;

/**
 * Something to type that's missed this many times in one lesson isn't asked again there (Joe, 2026-12-25: "after
 * getting something wrong a couple times should it give up"). The lesson then earns no stars.
 */
export const GIVE_UP = 3;

/** How full the progress bar is once a lesson is under way with nothing settled yet, in percent: short, but not a dot. */
export const BAR_START = 14;

/** A round about one thing gets at most this many easy questions to go between its own. */
const MAX_FILLERS = 3;

export interface Feedback {
  /** true right, false wrong, null helped, "I don't know" or close (`near`). */
  ok: boolean | null;
  /** The right answer. */
  txt: string;
  /** What was given. */
  v: string;
  /** Right, but not the sentence asked: the other true sentence given, shown with the more exact one (Joe, 2026-12-23). */
  also?: string;
  /** One letter off (`nearly`), or soweli for a bird (`broader`): a miss, but purple. If it was close to another true sentence, `also` is that one. */
  near?: boolean;
  /** Missed GIVE_UP times: the lesson moves on, and won't ask it again. */
  over?: boolean;
}

/** Stars for a lesson from first-try misses: 3 for none, 2 for one or two, 1 for more. */
export const starsFor = (misses: number): number => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);

/**
 * Stars for each lesson of a unit, judged from a checkpoint's right and wrong words. swapped: words missed inside a
 * sentence, which is itself one of the wrong ones. knew and lost: words
 * given in a sentence typed right, and not given in one missed. A word in both counts as right.
 */
export function unitStars(unit: number, right: string[], wrong: string[], swapped: Iterable<string> = [], knew: Iterable<string> = [], lost: Iterable<string> = []): Record<string, number> {
  const ok = new Set([...right, ...knew]);
  const bad = new Set([...wrong, ...swapped, ...[...lost].filter((w) => !ok.has(w))]);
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
  /**
   * How many times one word alone was given for this whole sentence, since the answer last changed. That's a slip of
   * the finger, not an answer: it isn't marked, and the learner carries on (Joe, 2026-12-26).
   */
  short = 0;
  /** What's in the answer box, kept so that leaving a question and coming back to it loses nothing. */
  draft = '';
  /** What the answer box shows after a hint. */
  hintText = '';
  /** Words answered wrong at least once. */
  bad = new Set<string>();
  /** Of those, the ones missed on their own, or swapped for another word in a sentence: the miss is that word's. */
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
  /** Something was given up on (GIVE_UP). */
  gaveUp = false;
  /** Misses of each thing to type. */
  private misses = new Map<string, number>();
  /** Checkpoint tallies. */
  tot = 0;
  sc = 0;
  okw: string[] = [];
  mw: string[] = [];
  /** The unit's words in the sentences typed right: a test asks most words only that way (Joe, 2026-12-29). */
  knew = new Set<string>();
  /** Those not given in a sentence missed, and any other word swapped in one. */
  lost = new Set<string>();
  /** The words given whole before the first ? in this sentence. */
  private own: string[] | null = null;
  /** "I don't know" (?) answers in a row. */
  missRun = 0;
  /** Placement stopped early: the learner had clearly reached their level. */
  stoppedEarly = false;
  /** Set when the lesson ends. */
  pass = false;
  stars = 0;
  private rng: Rng;

  /** A sentence's picture question, its wrong pictures as close as its words are known. */
  private pickS: (s: string, from: string[]) => ReturnType<typeof pickSentence>;

  constructor(lesson: Lesson, p: Progress, rng: Rng, now: number, place = -1, again = false, heard = !p.mute) {
    const b = buildSteps(lesson, p, rng, now, place >= 0, again, heard);
    this.id = lesson.id;
    this.lesson = b.lesson;
    this.steps = b.steps;
    this.place = place;
    this.rng = rng;
    this.allowed = wordsUpTo(p, lesson.id);
    this.pickS = (s, from) => pickSentence(s, from, p, this.allowed, rng, now);
    this.met = new Set(knownWords(p));
    // A test asks each thing once.
    if (!lesson.chk) this.space();
    this.total = this.steps.length;
    if (lesson.chk) this.covers = place >= 0 ? [...UNITS[lesson.unit!].ls] : testCovers(p, lesson.unit!);
  }
  /** Words this lesson may show (`wordsUpTo`): fillers added later stay inside it too. */
  private allowed: Set<string>;
  /** Of those, the ones really met: the first choice for a filler. */
  private met: Set<string>;
  /** A test: the lessons passing it covers. */
  private covers: string[] = [];

  get step(): Step | undefined {
    return this.steps[this.i];
  }

  get finished(): boolean {
    return this.i >= this.steps.length;
  }

  /**
   * The progress bar, in percent: how many of the lesson's questions are settled. A miss leaves it where it is, since
   * that question is still to come, so it never goes backwards (Joe, 2026-12-22) and is only full once nothing is left
   * (Joe, 2026-12-25: it crept so close to the end that it looked full with questions still to come). The first step
   * always gives it a head start, so it isn't empty after a wrong first answer (Joe, 2026-12-29).
   */
  get progress(): number {
    if (this.i === 0) return 0;
    const settled = 1 - this.steps.slice(this.i).filter((x) => !this.extra.has(x)).length / this.total;
    return BAR_START + (100 - BAR_START) * settled;
  }
  /** Steps the bar doesn't count: help added after a miss, and a missed question, which its repeat stands for. */
  private extra = new Set<Step>();
  /** How many steps the bar is made of. */
  private total: number;

  /**
   * At the start: the same word or sentence never comes twice in a row (Joe, 2026-12-31). Practising one thing asks it
   * in a few forms with nothing else to ask, so an easy question goes between each. A lesson's own questions are nearly
   * always enough.
   */
  private space() {
    const at = this.steps.findIndex(isQuestion);
    if (at < 0) return;
    this.steps = spread(this.steps, at);
    // The first question may follow its own word's card; only questions need something between them.
    for (let n = 0; n < MAX_FILLERS && backToBack(this.steps, at + 1); n++) {
      const twice = this.steps.findIndex((x, i) => i > at && sameThing(this.steps[i - 1], x));
      const f = this.filler(this.steps[twice], twice);
      if (!f) return;
      // It's one of the lesson's questions, not a repeat: wrong, it counts and comes back.
      delete f.re;
      this.steps = spread([...this.steps.slice(0, twice), f, ...this.steps.slice(twice)], at);
    }
  }

  /**
   * Letter hints: in a typing question (not placement), ? reveals the answer one letter at a
   * time. Returns the revealed start of the answer, or null when ? should just show the answer
   * (placement, other questions, or every letter already shown). Any hint makes the answer
   * count as not known (Joe): the word comes back later and earns no credit.
   * It builds on what's typed (Joe): the right start of it stays, plus the next letter, so "te" for
   * telo becomes "tel", and "tx" goes back to "te".
   */
  /** What's right for a whole sentence: any that's true of its picture, but only itself when it was heard, not shown. */
  private rightS(st: { s: string; ear?: true }): readonly string[] {
    return st.ear ? [st.s] : sameSentences(st.s);
  }

  /** The sound is off, or can't be listened to now: the listening questions still to answer show their words or pictures. */
  unhear() {
    // Changed in place, so the question on screen is still the same one.
    for (const s of this.steps.slice(this.fb ? this.i + 1 : this.i)) if ('ear' in s) delete s.ear;
  }

  /** Whether this is a right answer to the current typing question (before any hint counts against it). */
  typedRight(typed: string): boolean {
    const st = this.step;
    // To the letter: ? on "... e tel" gives the o, though ✓ would let that slip off.
    if (st?.t === 'typeS') return this.rightS(st).includes(norm(typed));
    if (!st || st.t !== 'type') return false;
    const v = norm(typed);
    return !!v && (v === st.a || v === norm(full(st)) || (st.q === '_' && v === norm(`ni li ${st.a}`)) || this.gapWord(v) !== null || this.saidWhole(v) !== null);
  }

  /**
   * Placement only: one letter wrong, missing, extra or swapped in a word of four letters or more is a typo, not a
   * word they don't know, unless it spells another word. The answer panel shows the right spelling.
   */
  private typo(typed: string): boolean {
    const st = this.step;
    return this.place >= 0 && st?.t === 'type' && isTypo(norm(typed), st.a);
  }

  /** What the answer was close to (`nearly`, `broader`): the sentence asked, or another that's true of the picture. */
  private nearTo(typed: string): string | null {
    const st = this.step;
    // By ear it's what was said that counts, not another sentence true of its picture.
    const heard = !!st && 'ear' in st && st.ear;
    const close = (x: string) => nearly(typed, x) || (!heard && broader(typed, x));
    if (st?.t === 'typeS') return this.rightS(st).find(close) ?? null;
    // Blocks have no typos.
    if (st?.t === 'build') return sameSentences(st.s).find((x) => broader(typed, x)) ?? null;
    if (st?.t !== 'type') return null;
    const is = (a: string, whole: string) => close(a) || close(whole);
    if (is(st.a, full(st)) || (st.q === '_' && close(`ni li ${st.a}`))) return full(st);
    const w = gapAlso(st).find((x) => is(x, full({ q: st.q, a: x })));
    return w ? full({ q: st.q, a: w }) : null;
  }

  /** The other true word given for a sentence's gap ("moku" or "moku li pona" for an apple's "_ li pona"), or null. */
  private gapWord(v: string): string | null {
    const st = this.step;
    if (st?.t !== 'type') return null;
    return gapAlso(st).find((w) => v === w || v === norm(full({ q: st.q, a: w }))) ?? null;
  }

  /**
   * Another true sentence typed in full into a gap: "sina o pana e kili" for "_ pana e kili". It has to say the word
   * the gap asks for, which gets the credit: "jan li jo" doesn't show that wan is known.
   */
  private saidWhole(v: string): string | null {
    const st = this.step;
    return st?.t === 'type' && st.q !== '_' && v !== full(st) && v.split(' ').includes(st.a) && sameSentences(full(st)).includes(v) ? v : null;
  }

  hintLetter(typed = ''): string | null {
    const st = this.step;
    // The placement quiz too (Joe, 2026-12-18: be consistent). A hinted answer counts as not known there,
    // and toward the PLACE_STOP run, so hints can't place anyone too far ahead.
    if (!st || (st.t !== 'type' && st.t !== 'typeS') || this.fb) return null;
    // Except on a whole sentence there: it's up to 20 letters, and one ? is enough to say it's not known (pitfall 10).
    if (this.place >= 0 && st.t === 'typeS') return null;
    // Typing the whole sentence is fine too, so count letters from where the blank starts (review, 2026-12-22:
    // ? part way through a sentence threw the right letters away).
    let t = typed.toLowerCase().replace(/\s+/g, ' ').trimStart().replace(/\bali\b/g, 'ale');
    const before = st.t === 'typeS' ? '' : st.q === '_' ? 'ni li ' : st.q.slice(0, st.q.indexOf('_'));
    if (before && t.startsWith(before)) t = t.slice(before.length);
    const same = (x: string) => {
      let n = 0;
      while (n < x.length && t[n] === x[n]) n++;
      return n;
    };
    // Part way through another true sentence ("moku li po" for an apple), the hint carries on with that one.
    const a = (st.t === 'type' ? [st.a, ...gapAlso(st)] : this.rightS(st)).reduce((best, x) => (same(x) > same(best) ? x : best));
    let ok = same(a);
    // The next letter, not a space: spaces come free.
    while (ok < a.length && a[ok] === ' ') ok++;
    if (ok >= a.length) return null;
    // "soweli li pim" and then ?: soweli and li were known.
    this.own ??= a.slice(0, a.lastIndexOf(' ', ok) + 1).split(' ').filter(Boolean);
    this.hinted = ok + 1;
    // Spaces come free with the letter before them.
    while (this.hinted < a.length && a[this.hinted] === ' ') this.hinted++;
    return (this.hintText = a.slice(0, this.hinted));
  }

  /**
   * Answers the current question. kind 'idk' is the ? button. For pick questions `value`
   * is the chosen option; for typing it is the text typed; build questions use `arr`.
   * Returns the events to log (none if the answer was empty, or one word of a whole sentence: `short`).
   * ms: the thinking time, if it's known.
   */
  answer(kind: 'chk' | 'idk' | 'opt', value = '', now = Date.now(), ms?: number): ProgressEvent[] {
    const st = this.step;
    if (!st || !isQuestion(st) || this.fb) return [];
    let ok: boolean | null;
    let txt: string;
    let v: string;
    const idk = kind === 'idk';
    let other: string | null = null;
    // The sentence typed, if it's true of the picture: the one asked, or another.
    const gw = idk ? null : this.gapWord(norm(value));
    const said = idk ? null : st.t === 'typeS' ? sentenceSaid(value, st.s, this.rightS(st)) : st.t === 'type' && gw ? full({ q: st.q, a: gw }) : this.saidWhole(norm(value));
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
      case 'typeS': {
        v = norm(value);
        if (!idk && !v) return [];
        if (!idk && said === null && oneWord(value, st.s)) {
          this.short++;
          return [];
        }
        txt = st.s;
        ok = idk ? null : said !== null;
        // Helped by letter hints: a miss, as for a word.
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
          if (this.arr.length === 1 && !sameSentences(st.s).includes(st.tiles[this.arr[0]])) {
            this.short++;
            return [];
          }
          v = this.arr.map((i) => st.tiles[i]).join(' ');
          // The same blocks can say it another way: "a pona" is as right as "pona a".
          if (v !== st.s && sameSentences(st.s).includes(v)) other = v;
          ok = v === st.s || !!other;
        }
        break;
      }
      case 'pick':
        v = value;
        txt = st.k;
        ok = idk ? null : v === st.k;
        break;
      case 'me':
        v = value;
        txt = full(st);
        ok = idk ? null : v === st.a;
        break;
      case 'pickS':
        v = value;
        txt = st.s;
        ok = idk ? null : v === st.s;
        break;
    }
    // One letter off, or soweli for a bird, is a miss like a hint: no credit, and it comes back, but it isn't shown as wrong.
    const near = ok === false ? this.nearTo(v) : null;
    // Not after a letter hint: some of the answer was shown (Codex). Nor for one letter off, which is no other word.
    const swap = ok === false && !this.hinted && (!near || broader(v, near)) && (st.t === 'typeS' || st.t === 'build') ? swappedWord(v, st.s, st.t === 'typeS' && st.ear) : null;
    if (near) ok = null;
    const wk = st.t === 'pick' ? st.k : st.t === 'type' ? ((ok === true && gw) || st.a) : st.t === 'me' && !st.a.includes(' ') ? st.a : null;
    // A test asks most words only inside a sentence, so it says which of the unit's words were given. Right, it's the
    // words said: "moku li pona" for an apple credits moku, as in a sentence's gap. Missed, only words that weren't
    // given: with them all there and the order wrong, none is. Each counts once a test, however many sentences have it:
    // six with lon made it look mastered in one sitting (code review).
    const mine = this.lesson.chk && st.t === 'typeS' ? (this.lesson.w2 ?? []) : [];
    const given = this.own ?? v.split(' ');
    const knew = ok === true && said ? mine.filter((w) => said.split(' ').includes(w) && !this.knew.has(w)) : [];
    const lost = ok === true ? [] : mine.filter((w) => txt.split(' ').includes(w) && !given.includes(w) && !this.lost.has(w));
    // A word swapped in two of a test's sentences is one miss as well (Codex).
    const again = !!swap && !!this.lesson.chk && this.lost.has(swap);
    if (swap && this.lesson.chk) this.lost.add(swap);
    knew.forEach((w) => this.knew.add(w));
    lost.forEach((w) => this.lost.add(w));
    const ev: ProgressEvent = {
      type: 'answer', t: now, lesson: this.id, step: st.t, word: wk, ok, typed: st.t === 'type' || st.t === 'typeS', expected: txt, given: v,
      ...(swap && !again ? { swap } : {}),
      ...('ear' in st && st.ear ? { ear: true as const } : {}),
      ...(ms !== undefined ? { ms } : {}),
      ...(knew.length ? { knew } : {}),
      ...(lost.length ? { lost } : {}),
    };
    this.asked = true;
    if (ok !== true && !st.re) this.nmiss++;
    const LW = this.lesson.w || this.lesson.n || [];
    const s = st.t === 'build' || st.t === 'pickS' || st.t === 'typeS' ? st.s : '';
    // A lesson with no words of its own (e) counts every pictured word in its sentences: otherwise its end screen
    // had nothing to show for a missed sentence (review, 2026-12-22).
    const asked = wk ? [wk] : st.t === 'me' ? st.a.split(' ') : s.split(' ').filter((x) => (LW.length ? LW.includes(x) : PICTURED.has(x)));
    asked.forEach((x) => !this.seen.includes(x) && this.seen.push(x));
    if (ok === true) {
      asked.forEach((x) => this.right.add(x));
      if (s && !this.okS.includes(s)) this.okS.push(s);
    } else {
      asked.forEach((x) => this.bad.add(x));
      if (!s) asked.forEach((x) => this.badOwn.add(x));
      else if (!this.badS.includes(s)) this.badS.push(s);
      if (swap) {
        this.bad.add(swap);
        this.badOwn.add(swap);
        if (!this.seen.includes(swap)) this.seen.push(swap);
      }
    }
    this.short = 0;
    const also = near ?? (ok === true ? said ?? other : null);
    this.fb = { ok, txt, v, ...(also && also !== txt ? { also } : {}), ...(near ? { near: true } : {}) };

    if (this.lesson.chk) {
      // Checkpoints: no retries.
      this.tot++;
      if (ok === true) {
        this.sc++;
        this.missRun = 0;
        this.okw.push(wk || txt);
      } else {
        // Only ? counts towards stopping placement; a slip in an answer the learner knows doesn't.
        if (ok === null && !near) this.missRun++;
        else this.missRun = 0;
        this.mw.push(wk || txt);
      }
      return [ev];
    }

    if (ok !== true && (st.t === 'type' || st.t === 'typeS')) {
      // By word, whatever sentence it was the gap in. A sentence typed whole is its own thing to miss.
      const what = st.t === 'type' ? st.a : `${st.s}.`;
      const n = (this.misses.get(what) ?? 0) + 1;
      this.misses.set(what, n);
      if (n >= GIVE_UP) {
        this.gaveUp = true;
        this.fb.over = true;
        if (st.t === 'type') this.drop(st.a);
        return [ev];
      }
    }
    if (ok !== true && (st.t === 'type' || st.t === 'typeS' || !st.re)) {
      // A word missed while typing gets its picture question next, then it's typed again (Joe, 2026-12-23). So does one
      // swapped for another in a sentence (Joe, 2026-12-28), unless it's been given up on.
      const word = st.t === 'type' ? wk : swap && (this.misses.get(swap) ?? 0) < GIVE_UP ? swap : null;
      const pic = word ? this.pickFor(word) : null;
      // Its picture may be waiting to be asked again already: once is enough.
      const waiting = pic ? this.steps.filter((x, i) => i > this.i && x.t === 'pick' && x.k === word) : [];
      this.steps = this.steps.filter((x) => !waiting.includes(x));
      // The bar counts it only if it takes the place of a question that was counted.
      if (pic && !waiting.some((x) => !this.extra.has(x))) this.extra.add(pic);
      this.extra.add(st);
      // Missed typing by ear, it comes back from its picture: right by ear earns nothing, so the miss would stay.
      const back: Step = { ...st, re: true };
      if (back.t === 'typeS') delete back.ear;
      this.bringBack(st, back, pic);
    }
    return [ev];
  }

  /**
   * Asks a missed question again after a few others, its word's picture first if there is one. The answer has just been
   * shown, so neither comes straight away (Joe, 2026-12-31), unless the picture is for a word swapped in a sentence.
   * Near the end of the lesson, quick extra questions go between.
   */
  private bringBack(st: Step, back: Step, pic: Step | null) {
    const next = this.i + 1;
    const rest = this.steps.slice(next);
    // Before anything harder still to come about the same thing: its picture before typing it.
    const before = (x: Step, at: number, list: Step[]) => {
      const same = list.findIndex((y) => sameThing(x, y));
      return same < 0 ? at : Math.min(at, same);
    };
    const ownPic = !!pic && sameThing(st, pic);
    rest.splice(before(back, ownPic ? 3 : 2, rest), 0, back);
    if (pic) rest.splice(ownPic ? before(pic, 1, rest) : 0, 0, pic);
    this.steps = [...this.steps.slice(0, next), ...rest];
    this.apart(st, pic && !ownPic ? next + 1 : next, pic, () => this.steps.indexOf(back) - this.i < (pic ? 3 : 2) ? this.steps.indexOf(back) : -1);
  }

  /**
   * Spreads out the questions from `from` on, with up to two easy ones added where there aren't enough others.
   * tooSoon: where else one is needed, or -1.
   */
  private apart(st: Step, from: number, pic: Step | null = null, tooSoon: () => number = () => -1) {
    this.steps = spread(this.steps, from);
    for (let n = 0; n < 2; n++) {
      const twice = this.steps.findIndex((x, i) => i >= from && sameThing(this.steps[i - 1], x));
      const at = twice >= 0 ? twice : tooSoon();
      const f = at >= 0 ? this.filler(st, at, pic) : null;
      if (!f) break;
      this.extra.add(f);
      this.steps = spread([...this.steps.slice(0, at), f, ...this.steps.slice(at)], from);
    }
    this.trim();
  }

  /** An extra question only keeps others apart: with none after it, it has nothing left to do. */
  private trim() {
    while (this.steps.length - 1 > this.i && this.extra.has(this.steps[this.steps.length - 1])) this.steps.pop();
  }

  /** A picture question for one word, or null if there's no picture, or nothing to choose it from. */
  private pickFor(k: string): Extract<Step, { t: 'pick' }> | null {
    if (!PICTURED.has(k)) return null;
    const own = this.lesson.w?.length ? this.lesson.w : this.lesson.n || [];
    const more = everyday(k).filter((x) => this.allowed.has(x));
    const others = shuffle([...new Set([...own, ...more])].filter((x) => PICTURED.has(x) && !pickClash(x, k)), this.rng).slice(0, 3);
    return others.length ? { t: 'pick', k, o: shuffle([k, ...others], this.rng), re: true } : null;
  }

  /**
   * An easy question to go between two about the same thing (st), at step `at`: a word's picture, or a sentence's.
   * Best is one the learner has met, that isn't still to come and hasn't just been asked.
   */
  private filler(st: Step, at: number, pic: Step | null = null): Extract<Step, { t: 'pick' | 'pickS' }> | null {
    const L = this.lesson;
    const sh = <T>(a: readonly T[]) => shuffle(a, this.rng);
    const near = this.steps.slice(Math.max(0, at - 2), at);
    const ahead = this.steps.slice(Math.max(at, this.i + 1));
    // A sentence with a word still to be typed would show its spelling.
    const rank = (x: Step, met = true) =>
      (met ? 0 : 4) + ([st, ...ahead].some((y) => sameThing(x, y) || givesAway(x, y)) ? 2 : 0) + (near.some((y) => sameThing(x, y)) ? 1 : 0);
    // Never the same as what's on either side of it: with nothing else left, there's none (code review).
    const not = [st, pic, this.steps[at - 1], this.steps[at]].filter((x): x is Step => !!x);
    const own = L.w ?? [];
    const fits = (x: string) => (this.misses.get(x) ?? 0) < GIVE_UP && !not.some((y) => sameThing(y, { t: 'pick', k: x, o: [] }));
    // Another word from the lesson, or else an everyday noun.
    const words = [...new Set([...sh(own), ...sh(NOUN.filter((x) => this.allowed.has(x)))])].filter(fits);
    const picks = words.map((k): Step => ({ t: 'pick', k, o: [] }));
    // With no words of its own, one of its sentences first.
    const S = own.length ? [] : L.prac ? [...new Set([...(L.s ?? []), ...sentencesFrom(this.allowed)])] : (L.s ?? []);
    const lines = sh(S).map((x): Step => ({ t: 'pickS', s: x, o: [] })).filter((x) => !not.some((y) => sameThing(y, x)));
    const known = (x: Step) =>
      x.t === 'pick'
        ? own.includes(x.k) || this.met.has(x.k)
        : x.t === 'pickS' && (!L.prac || L.s!.includes(x.s) || x.s.split(' ').every((w) => !PICTURED.has(w) || this.met.has(w)));
    const best = [...lines, ...picks].map((x) => ({ x, n: rank(x, known(x)) })).sort((a, b) => a.n - b.n);
    for (const { x } of best) {
      if (x.t === 'pickS') return { ...this.pickS(x.s, S), re: true };
      const p = x.t === 'pick' ? this.pickFor(x.k) : null;
      if (p) return p;
    }
    return null;
  }

  /** Takes out the questions still to come for a word that's been given up on. */
  private drop(w: string) {
    this.steps = this.steps.filter((x, i) => i <= this.i || !((x.t === 'type' && x.a === w) || (x.t === 'pick' && x.k === w)));
    // What was on either side of them may now be the same thing. Extras left at the end go first: they keep nothing apart.
    this.trim();
    this.apart(this.steps[this.i], this.i + 1);
  }

  /** The character is made: the lesson about it asks how it looks. */
  wear(look: Look) {
    const st = this.step;
    if (st?.t !== 'look' || !st.words) return;
    this.steps = [...this.steps.slice(0, this.i + 1), ...lookQuestions(look, this.rng)];
    this.total = this.steps.length;
  }

  /** Tap a tile into the sentence line. */
  placeTile(i: number) {
    if (this.fb || this.arr.includes(i)) return;
    this.arr.push(i);
    this.short = 0;
  }

  /** Tap a tile back out of the sentence line. */
  removeTile(i: number) {
    if (this.fb) return;
    this.arr = this.arr.filter((x) => x !== i);
    this.short = 0;
  }

  /** Moves on from a teaching screen or from feedback. */
  next() {
    this.fb = null;
    this.arr = [];
    this.hinted = 0;
    this.own = null;
    this.draft = '';
    this.short = 0;
    this.i++;
    if (this.place >= 0 && !this.finished && this.placementOver()) {
      this.stoppedEarly = true;
      this.i = this.steps.length;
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

  /** A test whose last question is answered, with enough right to pass: all that's left is →. */
  get passedAlready(): boolean {
    return !!this.lesson.chk && !!this.fb && this.i === this.steps.length - 1 && this.ratio >= this.passMark;
  }

  /** Everything missed, words and sentences, for the end screen's list and its practice. */
  get missed(): string[] {
    return [...new Set([...this.mw, ...this.badOwn, ...this.badS])];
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
    if (L.chk && this.pass) ev.push({ type: 'unitPassed', t: now, unit: L.unit!, stars: unitStars(L.unit!, this.okw, this.mw, this.badOwn, this.knew, this.lost), ls: this.covers });
    if (this.pass && !L.chk && !L.prac) {
      this.stars = this.asked && !this.gaveUp ? starsFor(this.nmiss) : 0;
      // No stars in the event means nothing to score, which opens the next lesson. Giving up is a 0, which doesn't.
      ev.push({ type: 'lessonDone', t: now, lesson: this.id, ...(this.asked ? { stars: this.stars } : {}), ...(inScenes(L) ? { told: true as const } : {}) });
    }
    // A finished path review is logged too, so the path knows when it last asked for one.
    if (L.mix === 3) ev.push({ type: 'lessonDone', t: now, lesson: this.id });
    return ev;
  }
}
