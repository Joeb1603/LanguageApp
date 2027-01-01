/** Builds the list of steps (questions and teaching screens) for a lesson. */
import { COLOURS, LESSONS, NOUN, NUMBERS, ORDER, PICTURED, PRAC_ID, UNITS, inScenes, lesson, lessonWords, sceneOf, type Lesson, type SceneItem, type TaleFrame } from './content';
import { FADE_DUE, PATH_REVIEW_MIN, dueWords, heldWords, knownWords, newBehind, reviewPool, taughtWord, testCovers, wordsUpTo } from './path';
import type { LookPart } from './look';
import type { Progress } from './progress';
import { shuffle, type Rng } from './rng';
import { closest, nearMisses, twoNear } from './near';
import { NOT_THINGS, NO_THING_SHOWN, alsoTrue, clash, drawnToo, pickClash, sentenceKind } from './sentences';
import { fade, mastered, strength, weakestFirst, type WordStat } from './strength';

export type Step =
  /** Show a new word with its picture. kn: already known (no "new word" tag). */
  | { t: 'learn'; k: string; kn: boolean }
  /** Show a grammar pattern with two examples. */
  | { t: 'rule'; p: 'li' | 'e'; ex: string[]; kn: boolean }
  /** A story in three pictures, one after another, to show what word k does. */
  | { t: 'tale'; k: string; f: TaleFrame[]; kn: boolean }
  /** Two scenes that differ in one thing, to show what word k means. */
  | { t: 'pair'; k: string; a: [string, string]; kn: boolean }
  /** Show a sentence with its picture and word glosses. */
  /** a: words told apart, k the new one of them. */
  | { t: 'among'; k: string; a: string[] }
  | { t: 'see'; s: string }
  /** Tap the picture for a word. */
  | { t: 'pick'; k: string; o: string[]; re?: boolean }
  /** Tap the picture for a sentence. ear, here and below: it's only heard, not shown (see `listen`). vs: between the scenes of a pair. */
  | { t: 'pickS'; s: string; o: string[]; re?: boolean; ear?: true; vs?: true }
  /** Type the missing word. rv: a review of a word missed in an earlier lesson. */
  | { t: 'type'; sc: SceneItem[]; q: string; a: string; rv?: boolean; re?: boolean }
  /** Build the sentence from tiles. */
  | { t: 'build'; s: string; tiles: string[]; re?: boolean }
  /** Type the whole sentence, from its picture alone (or its sound alone: ear). */
  | { t: 'typeS'; s: string; re?: boolean; ear?: true }
  /** Make the learner's character: from pictures alone, or (words) with each choice said in toki pona. */
  | { t: 'look'; words: boolean }
  /** Choose what's true of the learner's character. z: the part of it shown. */
  | { t: 'me'; q: string; a: string; o: string[]; z: LookPart; re?: boolean };

export type Question = Extract<Step, { t: 'pick' | 'pickS' | 'type' | 'build' | 'typeS' | 'me' }>;

export const isQuestion = (s: Step): s is Question =>
  s.t === 'pick' || s.t === 'pickS' || s.t === 'type' || s.t === 'build' || s.t === 'typeS' || s.t === 'me';

/** A typing question for word k: a lesson sentence with k blanked out, or else the picture and a blank. */
export function typeStep(k: string, sentences?: string[]): Extract<Step, { t: 'type' }> {
  const s = (sentences || []).find((x) => x.split(' ').includes(k));
  if (!s) return { t: 'type', sc: [{ k }], q: '_', a: k };
  const w = s.split(' ');
  w[w.lastIndexOf(k)] = '_';
  return { t: 'type', sc: sceneOf(s), q: w.join(' '), a: k };
}

/** Everyday wrong choices for a word's picture question: things for a thing, the other colours for a colour, the other numbers for a number. */
export const everyday = (k: string): string[] => (COLOURS.includes(k) ? COLOURS : NUMBERS.includes(k) ? NUMBERS : k === 'ijo' ? NO_THING_SHOWN : NOUN);

/** Extra spare blocks for a sentence about an ijo, where no thing can be one. */
const notThings = (s: string): string[] => (s.split(' ').includes('ijo') ? NOT_THINGS : []);

/** Never a spare block: "ona", "ni" and "ijo" can stand for what's there, and o, a or taso fits nearly any sentence. */
const NO_SPARE = new Set(['ona', 'ni', 'ijo', 'o', 'a', 'taso']);

/** With these, e is right in some sentences and nearly right in others, so it's no fair spare block. */
const NO_E = ['wile', 'kepeken', 'pilin'];

/** Particles offered as spare blocks, once taught: e showed up a unit before its lesson (review, 2026-12-22). */
const PARTS = ['li', 'e'];

function buildStep(s: string, spare: string[], rng: Rng): Extract<Step, { t: 'build' }> {
  const w = s.split(' ');
  // Never a spare block that makes another true sentence: moku beside "kili li pona" (Joe, 2026-12-23), or loje
  // beside a red apple.
  const ex = shuffle([...new Set(spare)].filter((x) => !NO_SPARE.has(x) && !(x === 'e' && NO_E.some((y) => w.includes(y))) && !w.some((y) => clash(x, y)) && !drawnToo(x, w)), rng).slice(0, 2);
  return { t: 'build', s, tiles: shuffle([...w, ...ex], rng) };
}

/** The path's sentences made only of the given words (particles included), so none from a later lesson. */
export const sentencesFrom = (allowed: Set<string>): string[] =>
  [...new Set(ORDER.flatMap((id) => LESSONS.get(id)?.s ?? []))].filter((s) => s.split(' ').every((w) => allowed.has(w)));

/** The practice round for what was missed: words, and whole sentences (they hold a space). */
export const practiceOf = (missed: Iterable<string>): Lesson => {
  const m = [...new Set(missed)];
  return { ...lesson(PRAC_ID), w: m.filter((x) => PICTURED.has(x)), s: m.filter((x) => x.includes(' ')) };
};

/**
 * Returns the steps for lesson L. Review modes pick their words now, so the returned
 * lesson is a copy with `w` filled in.
 */
/** A learn lesson is filled up to about this many questions with its unit's sentences, */
export const LEARN_FILL = 10;
/** and always asks at least this many of them, if there are any: the test after it does. */
export const LEARN_MIN_S = 2;

/** A test with sentences has at least this many questions, so one miss can still pass in a unit with few new words, */
export const TEST_MIN = 5;
/** and in the placement quiz this many, so two can (at PLACE_PASS). */
export const PLACE_MIN = 7;

/**
 * Particles met: the card was shown, or a sentence with it built. A test passed to skip ahead may have asked none
 * (pitfall 12).
 */
const metParts = (p: Progress): string[] =>
  PARTS.filter((w) => taughtWord(p, w) || [...p.built].some((k) => k.split(' ').includes(w)));

/**
 * Up to n of the unit's sentences for its learn lesson, from lessons done and made of words and particles met: one
 * from each lesson in turn, so every pattern comes up, and those with the weakest words first.
 */
export function learnSentences(L: Lesson, p: Progress, n: number, known: string[], rng: Rng, now: number): string[] {
  const met = new Set([...known, ...metParts(p)]);
  const weak = (s: string) => Math.min(...s.split(' ').filter((w) => PICTURED.has(w)).map((w) => strength(p.words[w], now) ?? 0));
  const per = UNITS[L.unit!].ls
    .filter((id) => p.done.has(id))
    .map((id) =>
      shuffle((LESSONS.get(id)?.s ?? []).filter((s) => s.split(' ').every((w) => met.has(w))), rng)
        .map((s) => ({ s, x: weak(s) }))
        .sort((a, b) => a.x - b.x),
    );
  const out: string[] = [];
  // Weakest first across the lessons too: with room for only two, the last lesson's would never come up.
  for (let i = 0; per.some((l) => i < l.length); i++)
    out.push(...shuffle(per.flatMap((l) => l[i] ?? []), rng).sort((a, b) => a.x - b.x).map((o) => o.s));
  return [...new Set(out)].slice(0, n);
}

/** Below this strength a word counts as very weak. */
export const VERY_WEAK = 0.3;

/** Never answered right, last answered wrong, or nearly forgotten. */
export function veryWeak(o: WordStat | undefined, now: number): boolean {
  if (!o || !o.r) return true;
  if (o.h?.length && o.h[o.h.length - 1] === 0) return true;
  return (strength(o, now) ?? 0) < VERY_WEAK;
}

/**
 * Needs its picture question before it's typed, in a lesson or a review on the path: very weak, or missed and not typed
 * right twice since. (A missed word is asked again in the same lesson, so its last answer alone hides the miss.)
 */
export const needsPicture = (o: WordStat | undefined, now: number): boolean => veryWeak(o, now) || (o!.w > 0 && o!.ty < 2);

/** Known well enough that doing its lesson again needn't teach it again: not shaky, and not faded (Joe, 2026-12-29). */
export const familiar = (o: WordStat | undefined, now: number): boolean => !needsPicture(o, now) && fade(o, now) >= FADE_DUE;

/**
 * The shortest sentence asked by ear, in words, li and e included: hearing words as they're said one after another is
 * the point, and that's too easy in "pona a" (Joe, 2026-12-30). Four would come up no more often.
 */
export const EAR_MIN = 5;
/** The longest to type by ear: more is a test of memory. Picking its picture has no limit. */
export const EAR_TYPE = 6;

/**
 * Typed right this many times in a row, on more than one day, a word is known very well. A sentence of only such words
 * is typed by ear, never picked from pictures (Joe, 2026-12-31: "maybe go straight to typing").
 */
export const EAR_SURE = 4;

/** Listening questions in a review: this many at most. */
export const EAR_MAX = 2;

/** Known well enough to be understood by ear alone: mastered, or for a word with no picture of its own, met. */
const well = (p: Progress, w: string, now: number): boolean =>
  PICTURED.has(w) ? mastered(p.words[w], now) && familiar(p.words[w], now) : taughtWord(p, w) || [...p.built].some((s) => s.split(' ').includes(w));

/**
 * "Pick the picture for this sentence", in writing. While any of its words is new or shaky, or the sentence was missed,
 * the wrong pictures are any others from `from`: an easy win is fair then (Joe, 2026-12-31). Once they're all known
 * well, they're as close as when it's heard.
 */
export function pickSentence(s: string, from: readonly string[], p: Progress, ok: ReadonlySet<string>, rng: Rng, now: number): Extract<Step, { t: 'pickS' }> {
  const close = !p.missedS[s] && s.split(' ').every((w) => well(p, w, now));
  const wrong = close ? closest(s, from, ok, rng) : shuffle(from.filter((x) => !alsoTrue(s, x)), rng).slice(0, 2);
  return { t: 'pickS', s, o: shuffle([s, ...wrong], rng) };
}

/**
 * Turns a few of a lesson's questions into listening ones, in place, so it gets no longer (Joe, 2026-12-29). Only whole
 * sentences of at least EAR_MIN words, and only once every word in them is known well. With none, it has none. So a
 * lesson with new words has few, and the reviews have most: those ask words, so there a sentence takes the place of a
 * word that needs asking least, never one that's shaky or faded. Never in tests, or in practice of missed or faded words.
 */
function listen(L: Lesson, st: Step[], p: Progress, rng: Rng, now: number): Step[] {
  if (L.chk || (L.prac && !L.mix) || L.mix === 2 || L.mix === 3) return st;
  const out = [...st];
  const at = (f: (s: Step) => boolean) => out.flatMap((s, i) => (f(s) ? [i] : []));
  const said = (i: number) => (out[i] as { s: string }).s;
  const known = new Map<string, boolean>();
  const sure = (w: string) => known.get(w) ?? (known.set(w, well(p, w, now)), known.get(w)!);
  const len = (s: string) => s.split(' ').length;
  const can = (s: string) => {
    const ws = s.split(' ');
    return ws.length >= EAR_MIN && !p.missedS[s] && ws.every(sure);
  };
  const types = (s: string) => len(s) <= EAR_TYPE && can(s) && p.built.has(sentenceKind(s));
  /** Every word known very well, so it's typed if it can be. */
  const easy = (s: string) => types(s) && s.split(' ').every((w) => !PICTURED.has(w) || (p.words[w]!.ty >= EAR_SURE && !p.words[w]!.one));
  const upto = wordsUpTo(p, L.id);
  /** Its picture and two wrong ones, each with a different word changed (`nearMisses`). Null if there aren't two. */
  const choices = (s: string): string[] | null => {
    const near = twoNear(s, upto, rng);
    return near && shuffle([s, ...near], rng);
  };
  const picks = (s: string) => new Set(nearMisses(s).filter((x) => upto.has(x.w)).map((x) => x.at)).size > 1;
  /** By ear from its pictures, or typed if it's too easy that way, or has too few close pictures. */
  const byEar = (s: string, type = easy(s) || !picks(s)): Step => (type ? { t: 'typeS', s, ear: true } : { t: 'pickS', s, o: choices(s)!, ear: true });
  const asks = (s: string) => can(s) && (picks(s) || types(s));
  // In random order, longer ones likelier to come first (seven words twice as likely as five). Sorted by length, the last
  // stories' few long lines took nearly every question (code review).
  const longFirst = <T>(xs: T[], of: (x: T) => string): T[] =>
    xs.map((x) => ({ x, n: rng() ** (1 / (len(of(x)) - 3)) })).sort((x, y) => y.n - x.n).map((o) => o.x);
  // The lesson's own sentences first, where another of the same kind of question still shows its words.
  // (Between scenes, it's the scenes that are asked about.)
  const pickS = at((s) => s.t === 'pickS' && !s.vs);
  // One that's built or typed later isn't typed here, as that would show its answer (code review).
  const later = new Set(at((s) => s.t === 'build' || s.t === 'typeS').map(said));
  const a = longFirst(pickS.slice(1).filter((i) => (later.has(said(i)) ? can(said(i)) && picks(said(i)) : asks(said(i)))), said)[0];
  if (a !== undefined) out[a] = byEar(said(a), later.has(said(a)) ? false : undefined);
  const build = at((s) => s.t === 'build');
  const b = build.length > 1 ? longFirst(build.filter((i) => types(said(i)) && !(a !== undefined && said(a) === said(i))), said)[0] : undefined;
  if (b !== undefined) out[b] = { t: 'typeS', s: said(b), ear: true };
  if (!L.mix) return out;

  // A review: the words known best make room.
  let room = EAR_MAX - at((s) => 'ear' in s).length;
  const words = at((s) => s.t === 'pick' || s.t === 'type');
  const word = (i: number) => (out[i] as { k?: string; a?: string }).k ?? (out[i] as { a: string }).a;
  const twice = new Set(words.map(word).filter((w, i, all) => all.indexOf(w) !== i));
  const spare = weakestFirst(p.words, words.map(word).filter((w) => !twice.has(w) && !p.pins.has(w) && familiar(p.words[w], now)), now).reverse();
  const there = new Set(at((s) => 's' in s).map(said));
  const own = L.mix === 6 ? new Set(UNITS[L.unit!].ls.flatMap((id) => lesson(id).s ?? [])) : null;
  const pool = longFirst(sentencesFrom(upto).filter((s) => !there.has(s) && (!own || own.has(s)) && asks(s)), (s) => s);
  let typed = at((s) => s.t === 'typeS' && !!s.ear).length > 0;
  while (room > 0 && spare.length && pool.length && words.length - (EAR_MAX - room) > 2) {
    // One to type, then one to pick, unless that would be too easy. If a sentence has one of the words making room, that word is still heard.
    const fits = (s: string) => typed || types(s) || !pool.some(types);
    // One with close pictures before one that can only be typed.
    const best = (s: string) => fits(s) && (!typed || easy(s) || picks(s));
    const has = (s: string) => s.split(' ').some((w) => spare.includes(w));
    const s = pool.find((x) => best(x) && has(x)) ?? pool.find(best) ?? pool.find(fits)!;
    pool.splice(pool.indexOf(s), 1);
    const k = spare.find((w) => s.split(' ').includes(w)) ?? spare[0];
    spare.splice(spare.indexOf(k), 1);
    out[words.find((i) => word(i) === k)!] = byEar(s, (!typed && types(s)) || undefined);
    typed = true;
    room--;
  }
  return out;
}

/** The steps of lesson L. heard: with sound on, a few of them are listening questions. The rest is for `planSteps`. */
export function buildSteps(L: Lesson, p: Progress, rng: Rng, now: number, place = false, again = false, heard = !p.mute): { lesson: Lesson; steps: Step[] } {
  const b = planSteps(L, p, rng, now, place, again);
  return heard ? { ...b, steps: listen(b.lesson, b.steps, p, rng, now) } : b;
}

/**
 * place: for the placement quiz, whose tests ask about their whole unit, words never met included.
 * again: started again part way (↻ beside ✕), so its cards have just been shown.
 */
function planSteps(L0: Lesson, p: Progress, rng: Rng, now: number, place = false, again = false): { lesson: Lesson; steps: Step[] } {
  let L = L0;
  const st: Step[] = [];
  const sh = <T>(a: readonly T[]) => shuffle(a, rng);
  const mast = (k: string) => mastered(p.words[k], now);
  // The weakest-words round is all shaky words, so only the very weak get a picture there.
  const shaky = (k: string) => (L0.mix === 2 ? veryWeak : needsPicture)(p.words[k], now);
  // Only words from this lesson or earlier on the path, in every kind of round (Joe, 2026-12-18).
  const upto = wordsUpTo(p, L.id);
  const ok = (w: string) => upto.has(w);

  if (L.mix) {
    const kw = knownWords(p).filter(ok);
    let ws: string[];
    // Started again part way: the same words (their answers have changed what would be picked).
    if (L.w?.length) ws = L.w;
    else if (L.mix === 1) ws = sh(kw).slice(0, 10);
    // The most faded words, weakest first. One review reopens the path (see REVIEW_GAP).
    else if (L.mix === 3) ws = dueWords(p, now).filter(ok).slice(0, 12);
    // A review on the path: words met in earlier lessons, weakest first.
    // (Opened with too few met for the path to wait on it: any known words instead.)
    else if (L.mix === 4 || L.mix === 5) {
      const pool = reviewPool(p, L.id).filter(ok);
      ws = weakestFirst(p.words, pool.length >= PATH_REVIEW_MIN ? pool : kw, now).slice(0, 8);
    }
    // A unit's own practice: never other units' words, except those in its stories, after the ones it teaches.
    else if (L.mix === 6) {
      const pool = weakestFirst(p.words, reviewPool(p, L.id).filter(ok), now);
      const own = new Set(UNITS[L.unit!].ls.flatMap((id) => lessonWords(lesson(id))));
      ws = [...pool.filter((w) => own.has(w)), ...pool.filter((w) => !own.has(w))].slice(0, 8);
    }
    else {
      const sc = (k: string) => strength(p.words[k], now) ?? 0;
      const seen = sh(kw.filter((k) => p.words[k] && (p.words[k].w > 0 || !mast(k))))
        .sort((a, b) => sc(a) - sc(b))
        .slice(0, 8);
      const rest = sh(kw.filter((k) => !seen.includes(k)));
      const strong = rest.filter(mast);
      ws = [...seen, ...rest.filter((k) => !mast(k))].slice(0, 8);
      ws = [...ws, ...(strong.length ? strong : rest.filter((k) => !ws.includes(k))).slice(0, 2)];
      const pins = kw.filter((k) => p.pins.has(k));
      ws = [...new Set([...pins, ...ws])].slice(0, Math.max(10, pins.length));
    }
    L = { ...L, w: ws };
    const kp = kw;
    const pool = kp.length >= 4 ? kp : [...new Set([...kp, ...NOUN.filter(ok)])];
    const PK = (k: string): Step => {
      const o = sh(pool.filter((x) => !pickClash(x, k)));
      // Too few left that can't also be right: everyday words the learner has met fill in.
      const more = o.length < 3 ? sh(everyday(k).filter((x) => ok(x) && !pickClash(x, k) && !o.includes(x))) : [];
      return { t: 'pick', k, o: sh([k, ...[...o, ...more].slice(0, 3)]) };
    };
    const TY = (k: string): Step => typeStep(k);
    if (L.mix && L.mix >= 2) {
      // Straight to typing. Only words the learner is really shaky on get a picture question first, as a warm-up,
      // the five weakest at most, in every one of these rounds (Joe, 2026-12-23: no multiple choice for words you know well).
      sh(weakestFirst(p.words, ws.filter(shaky), now).slice(0, 5)).forEach((k) => st.push(PK(k)));
      sh(ws).forEach((k) => st.push(TY(k)));
      // The lesson before a test was very short in a unit with few words, and never asked a sentence, though the test
      // does (Joe, 2026-12-23). The unit's sentences fill it up: some built, then others typed whole.
      // A unit's own practice is filled up the same way.
      if (L.mix === 5 || L.mix === 6) {
        const S = learnSentences(L, p, Math.max(LEARN_MIN_S, LEARN_FILL - st.length), kw, rng, now);
        const ty = sh(S.filter((s) => p.built.has(sentenceKind(s)))).slice(0, Math.ceil(S.length / 2));
        // Spare blocks are words met, too, not just words from earlier on the path (Codex review).
        const spare = [...metParts(p).filter(ok), ...NOUN.filter((w) => kw.includes(w))];
        sh(S.filter((s) => !ty.includes(s))).forEach((s) => st.push(buildStep(s, [...spare, ...notThings(s).filter((w) => kw.includes(w))], rng)));
        ty.forEach((s) => st.push({ t: 'typeS', s }));
      }
      return { lesson: L, steps: st };
    }
    // Alternate pick and type; mastered words are always typed.
    let n = 0;
    sh(ws).forEach((k) => st.push(mast(k) || n++ % 2 ? TY(k) : PK(k)));
    return { lesson: L, steps: st };
  }

  if (L.chk) {
    // The placement quiz asks about all of it. A unit's own test leaves out a lesson added behind the learner, and any
    // sentence with a word they haven't met (Joe, 2026-12-24).
    const covers = testCovers(p, L.unit!);
    const held = place ? new Set<string>() : heldWords(p, covers);
    const asks = new Set(covers.flatMap((id) => lessonWords(lesson(id))));
    const w2 = (L.w2 || []).filter((w) => place || asks.has(w));
    const lines = new Set(covers.flatMap((id) => lesson(id).s ?? []));
    const s2 = (L.s2 || []).filter((s) => (place || lines.has(s)) && !s.split(' ').some((w) => held.has(w)));
    // Sentences are typed whole, never built (Joe, 2026-12-23) and never with only a gap to fill, which gave most of
    // the sentence away (Joe, 2026-12-29). So each word is asked in a sentence with it, one sentence often doing for
    // two, and on its own only if no sentence has it.
    const S = sh(s2);
    const asked = new Set<string>();
    for (const k of sh(w2)) {
      if ([...asked].some((s) => s.split(' ').includes(k))) continue;
      const s = S.find((x) => x.split(' ').includes(k));
      if (s) asked.add(s);
      else st.push(typeStep(k));
    }
    for (const s of S) if (asked.size < 2 || st.length + asked.size < (place ? PLACE_MIN : TEST_MIN)) asked.add(s);
    sh([...asked]).forEach((s) => st.push({ t: 'typeS', s }));
    return { lesson: L, steps: st };
  }

  // The questions come once the character is made (LessonRun.wear).
  if (L.look === 'words') return { lesson: L, steps: [{ t: 'look', words: true }] };

  const W = L.w || L.n || [];
  // Practice of missed sentences (Joe, 2026-12-23): pick each one's picture, type a word of it, build it, then
  // type it whole if that kind of sentence has been built before. If one of its words is asked anyway (the one swapped
  // for another, say), that's the word of it: not another at random (Joe, 2026-12-28).
  // Other choices come from earlier lessons' sentences; with none to offer, there's no picking.
  if (L.prac && L.s?.length) {
    const S = L.s;
    const pool = [...new Set([...S, ...sentencesFrom(upto)])];
    const nouns = NOUN.filter(ok);
    sh(W).forEach((k) => st.push({ t: 'pick', k, o: sh([k, ...sh([...new Set([...W, ...everyday(k).filter(ok)])].filter((x) => !pickClash(x, k))).slice(0, 3)]) }));
    // One asked between scenes comes back that way, with the scenes it's told apart from.
    const between = (s: string) => [...LESSONS.values()].filter((l) => p.taught.has(l.id)).flatMap((l) => l.vs ?? []).find((v) => v.s.includes(s))?.o;
    sh(S).forEach((s) => {
      const o = between(s);
      if (o) st.push({ t: 'pickS', s, o: sh(o), vs: true });
      else if (pool.length > 1) st.push(pickSentence(s, pool, p, upto, rng, now));
    });
    sh(W).forEach((k) => st.push(typeStep(k)));
    sh(S.filter((s) => !s.split(' ').some((x) => W.includes(x)))).forEach((s) => {
      const k = sh(s.split(' ').filter((x) => PICTURED.has(x)))[0];
      if (k) st.push(typeStep(k, [s]));
    });
    sh(S).forEach((s) => st.push(buildStep(s, [...PARTS.filter(ok), ...nouns, ...notThings(s).filter(ok)], rng)));
    sh(S.filter((s) => p.built.has(sentenceKind(s)))).forEach((s) => st.push({ t: 'typeS', s }));
    return { lesson: L, steps: st };
  }
  // Wrong choices come from this lesson and earlier ones only (Joe, 2026-12-18: waso, from a later lesson,
  // showed up as a choice in the first lesson). Early on that means fewer choices.
  const pk = (k: string): Step => ({
    t: 'pick',
    k,
    o: sh([k, ...sh(W.filter((x) => !pickClash(x, k))).slice(0, 2), ...sh(everyday(k).filter((x) => !W.includes(x) && ok(x) && !pickClash(x, k)))].slice(0, 4)),
  });
  // A word's card shows once, in the first lesson the learner does that introduces it (Joe, 2026-12-22: pona came up as
  // a new word again units after the intro). Being asked it in a test isn't seeing its card (pitfall 12), so a word
  // only placed past still gets one. Doing the lesson again: see `skips`. The intro asks nothing, so doing
  // it again shows its cards again.
  const met = (k: string) => (p.words[k]?.r ?? 0) > 0 || taughtWord(p, k);
  // Doing a lesson again, its teaching screens (cards, scenes, rules and example sentences) come back only for what's
  // still shaky or has faded, and for a sentence that was missed (Joe, 2026-12-29). A lesson only covered by
  // a test never showed its cards, so there a word has to be mastered to go without one. A story is always shown: it's what its questions are about.
  const redo = again || p.taught.has(L.id);
  const carded = (k: string) => again || taughtWord(p, k);
  const sure = (k: string): boolean =>
    PICTURED.has(k) ? (carded(k) ? familiar(p.words[k], now) : mast(k)) : carded(k) && [...p.built].some((s) => s.split(' ').includes(k));
  // Stories added to a lesson since it was done, or pairs in place of them, are shown the next time, however well its words are known.
  const untold = (k: string) => !again && !!(L.tales ?? (L.beside && L.pr))?.[k] && !p.told.has(L.id);
  // Missed between its scenes, which `s` doesn't have (code review).
  const mixed = (k: string) => !!(L.pr?.[k] || L.tales?.[k]) && !!L.vs?.some((v) => v.s.some((s) => p.missedS[s] && s.split(' ').includes(k)));
  const skips = (k: string) => (redo || p.done.has(L.id)) && sure(k) && !untold(k) && !mixed(k);
  const skipsAll = (s: string) => !p.missedS[s] && s.split(' ').every(skips);
  // A word from a lesson added behind the learner, used here before they've done that lesson: its card, then a picture
  // question and typing it, like a new word (Joe, 2026-12-24).
  const held = L.prac || !L.s ? [] : [...heldWords(p, [L.id])].filter((k) => PICTURED.has(k));
  const own = [...(L.s ?? []), ...Object.values(L.pr ?? {}).flat(2)];
  // Its scenes too, if a single picture can't show it. Those may hold another word that hasn't been met: that comes too.
  const scenes = (k: string): [string, string][] => newBehind(p).map((id) => lesson(id).pr?.[k]).find(Boolean) ?? [];
  const need = new Set<string>();
  const find = (S: string[]) => S.flatMap((x) => x.split(' ')).filter((k) => held.includes(k) && !need.has(k)).forEach((k) => {
    need.add(k);
    find(scenes(k).flat());
  });
  if (held.length) find(own);
  // In path order, so each is met before the one that builds on it.
  const late = held.filter((k) => need.has(k));
  late.filter((k) => !skips(k)).forEach((k) => {
    for (const a of scenes(k)) st.push({ t: 'pair', k, a, kn: false });
    st.push({ t: 'learn', k, kn: false });
  });
  if (!L.prac) W.filter((k) => L.intro || (L.look && !p.look && k === 'mi') || ((redo || !taughtWord(p, k)) && !skips(k))).forEach((k) => {
    // What people say when: its stories come first of all (Joe, 2026-12-30).
    for (const f of L.tales?.[k] ?? []) st.push({ t: 'tale', k, f, kn: met(k) });
    // A word no single picture shows: its pairs first, then its card.
    for (const a of L.pr?.[k] ?? []) st.push({ t: 'pair', k, a, kn: met(k) });
    st.push({ t: 'learn', k, kn: met(k) });
    // ona was easy to take for sina or jan (Joe, 2026-12-29).
    if (L.among?.[k]) st.push({ t: 'among', k, a: L.among[k] });
  });
  // Straight after the card for mi (always shown for this), once: doing the lesson again keeps the character (the path's
  // button changes it).
  if (L.look && !p.look) st.splice(st.findIndex((x) => x.t === 'learn' && x.k === 'mi') + 1, 0, { t: 'look', words: false });
  if (L.intro) return { lesson: L, steps: st };
  const ex = (L.s || []).slice(0, 2);
  if (L.p && !(skips(L.p) && ex.every(skipsAll) && !L.s?.some((s) => p.missedS[s]))) st.push({ t: 'rule', p: L.p, ex, kn: met(L.p) });
  // (The pairs have just shown these sentences.)
  // Pairs beside stories are about other sentences, so any that neither has said, even as part of a longer one, still comes.
  const told = st.flatMap((x) => (x.t === 'tale' ? x.f.flatMap((y) => y.s ?? []) : x.t === 'pair' ? x.a : [])).map((x) => ` ${x} `);
  if (L.s && (inScenes(L) || !st.some((x) => x.t === 'pair' && !late.includes(x.k))))
    L.s.filter((s) => !inScenes(L) || !told.some((x) => x.includes(` ${s} `))).filter((s) => L.story || !skipsAll(s)).slice(0, L.story ? 4 : 3).forEach((s) => st.push({ t: 'see', s }));
  // Words already known go straight to typing (Joe, 2026-12-23: lukin, learned units before, started from its picture
  // again). New and shaky ones start with the picture, and practice of missed words always does.
  // Up to two words missed earlier and not yet mastered come back as reviews, by the same rule.
  const back = L.ui || L.prac ? [] : sh(Object.keys(p.words).filter((k) => !W.includes(k) && p.words[k].w > 0 && !mast(k) && PICTURED.has(k) && ok(k))).slice(0, 2);
  sh([...late, ...W.filter((k) => L.prac || shaky(k)), ...back.filter(shaky)]).forEach((k) => st.push(pk(k)));
  sh([...late, ...W]).forEach((k) => st.push(typeStep(k, L.s)));
  // A story has no new words: a word from each of its sentences instead.
  if (L.story) sh(L.s ?? []).forEach((s) => {
    const k = sh([...new Set(s.split(' '))].filter((x) => PICTURED.has(x)))[0];
    st.push(typeStep(k, [s]));
  });
  back.forEach((k) => st.push({ ...typeStep(k), rv: true }));
  if (L.s) {
    const S = L.s;
    if (L.vs) L.vs.forEach((v) => st.push({ t: 'pickS', s: sh(v.s)[0], o: sh(v.o), vs: true }));
    else sh(S).slice(0, 2).forEach((s) => st.push(pickSentence(s, S, p, upto, rng, now)));
    // One to type whole, picked before the ones to build so those don't show its answer. Only a kind of sentence
    // already built from blocks in an earlier lesson (Joe, 2026-12-22).
    const ty = sh(S.filter((s) => p.built.has(sentenceKind(s)))).slice(0, 1);
    sh(S.filter((s) => !ty.includes(s)))
      .slice(0, 2)
      .forEach((s) => st.push(buildStep(s, [...PARTS.filter(ok), ...(L.n || []), ...NOUN.filter(ok), ...notThings(s).filter(ok)], rng)));
    ty.forEach((s) => st.push({ t: 'typeS', s }));
  }
  return { lesson: L, steps: st };
}
