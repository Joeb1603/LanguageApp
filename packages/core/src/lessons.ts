/** Builds the list of steps (questions and teaching screens) for a lesson. */
import { NOUN, PICTURED, sceneOf, type Lesson, type SceneItem } from './content';
import { PATH_REVIEW_MIN, dueWords, knownWords, reviewPool } from './path';
import type { Progress } from './progress';
import { shuffle, type Rng } from './rng';
import { mastered, strength, weakestFirst, type WordStat } from './strength';

export type Step =
  /** Show a new word with its picture. kn: already known (no "new word" tag). */
  | { t: 'learn'; k: string; kn: boolean }
  /** Show a grammar pattern with two examples. */
  | { t: 'rule'; p: 'li' | 'e'; ex: string[]; kn: boolean }
  /** Show a sentence with its picture and word glosses. */
  | { t: 'see'; s: string }
  /** Tap the picture for a word. */
  | { t: 'pick'; k: string; o: string[]; re?: boolean }
  /** Tap the picture for a sentence. */
  | { t: 'pickS'; s: string; o: string[]; re?: boolean }
  /** Type the missing word. rv: a review of a word missed in an earlier lesson. */
  | { t: 'type'; sc: SceneItem[]; q: string; a: string; rv?: boolean; re?: boolean }
  /** Build the sentence from tiles. */
  | { t: 'build'; s: string; tiles: string[]; re?: boolean };

export type Question = Extract<Step, { t: 'pick' | 'pickS' | 'type' | 'build' }>;

export const isQuestion = (s: Step): s is Question =>
  s.t === 'pick' || s.t === 'pickS' || s.t === 'type' || s.t === 'build';

/** A typing question for word k: a lesson sentence with k blanked out, or else the picture and a blank. */
export function typeStep(k: string, sentences?: string[]): Extract<Step, { t: 'type' }> {
  const s = (sentences || []).find((x) => x.split(' ').includes(k));
  if (!s) return { t: 'type', sc: [{ k }], q: '_', a: k };
  const w = s.split(' ');
  w[w.lastIndexOf(k)] = '_';
  return { t: 'type', sc: sceneOf(s), q: w.join(' '), a: k };
}

function buildStep(s: string, spare: string[], rng: Rng): Extract<Step, { t: 'build' }> {
  const w = s.split(' ');
  const ex = shuffle(spare.filter((x) => !w.includes(x)), rng).slice(0, 2);
  return { t: 'build', s, tiles: shuffle([...w, ...ex], rng) };
}

/**
 * Returns the steps for lesson L. Review modes pick their words now, so the returned
 * lesson is a copy with `w` filled in.
 */
/** Below this strength a word counts as very weak. */
export const VERY_WEAK = 0.3;

/** Never answered right, last answered wrong, or nearly forgotten. */
export function veryWeak(o: WordStat | undefined, now: number): boolean {
  if (!o || !o.r) return true;
  if (o.h?.length && o.h[o.h.length - 1] === 0) return true;
  return (strength(o, now) ?? 0) < VERY_WEAK;
}

export function buildSteps(L0: Lesson, p: Progress, rng: Rng, now: number): { lesson: Lesson; steps: Step[] } {
  let L = L0;
  const st: Step[] = [];
  const sh = <T>(a: readonly T[]) => shuffle(a, rng);
  const mast = (k: string) => mastered(p.words[k], now);

  if (L.mix) {
    const kw = knownWords(p);
    let ws: string[];
    if (L.mix === 1) ws = sh(kw).slice(0, 10);
    // The most faded words, weakest first. One review reopens the path (see REVIEW_GAP).
    else if (L.mix === 3) ws = dueWords(p, now).slice(0, 12);
    // A review on the path: words met in earlier lessons, weakest first.
    // (Opened with too few met for the path to wait on it: any known words instead.)
    else if (L.mix === 4 || L.mix === 5) {
      const pool = reviewPool(p, L.id);
      ws = weakestFirst(p.words, pool.length >= PATH_REVIEW_MIN ? pool : kw, now).slice(0, 8);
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
    const kp = knownWords(p);
    const pool = kp.length >= 4 ? kp : [...new Set([...kp, ...NOUN])];
    const PK = (k: string): Step => ({ t: 'pick', k, o: sh([k, ...sh(pool.filter((x) => x !== k)).slice(0, 3)]) });
    const TY = (k: string): Step => typeStep(k);
    if (L.mix && L.mix >= 2) {
      // Straight to typing, like shuffle. Only words the learner is really shaky on get a
      // picture question first, as a warm-up.
      // (The path's reviews, recaps and learn rounds give a picture warm-up to every word not mastered.)
      // Recaps and learn rounds (4, 5) too: all typing felt like a test (QA, 2026-12-18).
      const warm = L.mix >= 3 ? (k: string) => !mast(k) : (k: string) => veryWeak(p.words[k], now);
      sh(ws.filter(warm)).slice(0, 5).forEach((k) => st.push(PK(k)));
      sh(ws).forEach((k) => st.push(TY(k)));
      return { lesson: L, steps: st };
    }
    // Alternate pick and type; mastered words are always typed.
    let n = 0;
    sh(ws).forEach((k) => st.push(mast(k) || n++ % 2 ? TY(k) : PK(k)));
    return { lesson: L, steps: st };
  }

  if (L.chk) {
    const w2 = L.w2 || [];
    const s2 = L.s2 || [];
    sh(w2).forEach((k) => st.push(typeStep(k, s2)));
    if (s2.length) sh(s2).slice(0, 2).forEach((s) => st.push(buildStep(s, ['li', 'e', ...w2, ...NOUN], rng)));
    return { lesson: L, steps: st };
  }

  const W = L.w || L.n || [];
  // Wrong choices are words the learner has met, never new ones (Joe, 2026-12-18: an unlearned waso showed up
  // as a choice in the first lesson, then wasn't on its end screen). With few words met, there are fewer choices.
  const met = new Set(knownWords(p));
  const pk = (k: string): Step => ({
    t: 'pick',
    k,
    o: sh(
      [
        k,
        ...sh(W.filter((x) => x !== k)).slice(0, 2),
        ...sh(NOUN.filter((x) => !W.includes(x) && met.has(x))),
        // Never fewer than three choices: only then a word not met yet.
        ...sh(NOUN.filter((x) => !W.includes(x) && !met.has(x))),
      ].slice(0, Math.max(3, Math.min(4, 1 + Math.min(2, W.length - 1) + NOUN.filter((x) => !W.includes(x) && met.has(x)).length))),
    ),
  });
  const redo = !L.intro && p.done.has(L.id);
  // Words are shown first, except on a redo, in practice, or for unit 0 lessons after the intro.
  if (!L.prac && !redo && !(L.ui === 1 && !L.intro && p.intro)) W.forEach((k) => st.push({ t: 'learn', k, kn: p.known.has(k) }));
  if (L.intro) return { lesson: L, steps: st };
  if (L.p) st.push({ t: 'rule', p: L.p, ex: (L.s || []).slice(0, 2), kn: p.known.has(L.p) });
  if (L.s) L.s.slice(0, 3).forEach((s) => st.push({ t: 'see', s }));
  sh(W).forEach((k) => st.push(pk(k)));
  sh(W).forEach((k) => st.push(typeStep(k, L.s)));
  // Up to two words missed earlier and not yet mastered come back as reviews.
  if (!L.ui && !L.prac)
    sh(Object.keys(p.words).filter((k) => !W.includes(k) && p.words[k].w > 0 && !mast(k) && PICTURED.has(k)))
      .slice(0, 2)
      .forEach((k) => st.push({ ...typeStep(k), rv: true }));
  if (L.s) {
    const S = L.s;
    sh(S).slice(0, 2).forEach((s) => st.push({ t: 'pickS', s, o: sh([s, ...sh(S.filter((x) => x !== s)).slice(0, 2)]) }));
    sh(S).slice(0, 2).forEach((s) => st.push(buildStep(s, ['li', 'e', ...(L.n || []), ...NOUN], rng)));
  }
  return { lesson: L, steps: st };
}
