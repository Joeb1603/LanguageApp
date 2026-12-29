import { LESSONS, LOOK_ID, ORDER, PICTURED, STARTER_UNIT, UNITS, lessonWords, unitOf, unitPracticeId, type Lesson } from './content';
import type { Progress } from './progress';
import { fade, weakestFirst } from './strength';
import { clean } from './text';

/**
 * Lessons the path has moved past: cleared (two stars, or a passed checkpoint), or followed by a
 * finished lesson. The second case keeps progress from before the two-star rule where it was.
 */
function passed(p: Progress): Set<string> {
  const out = new Set<string>();
  const starter = new Set(UNITS[STARTER_UNIT].ls);
  let later = false;
  // The starter unit used to come after the interface units. Lessons done there don't pass it,
  // so a learner who hadn't reached it in the old order still gets it; only lessons after it
  // in the old order (its own, and later units) do.
  let laterOld = false;
  for (let i = ORDER.length - 1; i >= 0; i--) {
    const id = ORDER[i];
    if (starter.has(id) ? laterOld : later) out.add(id);
    if (p.done.has(id)) {
      later = true;
      if (starter.has(id) || unitOf(id) > STARTER_UNIT) laterOld = true;
    }
    if (p.cleared.has(id) || reviewWaived(p, i)) out.add(id);
  }
  return out;
}

/** The path shows only the starter unit until it's passed (all its lessons, test included). */
export const isSimplePath = (p: Progress): boolean => {
  const c = currentLesson(p);
  if (c === null || !UNITS[STARTER_UNIT].ls.includes(c)) return false;
  // Learners who reached the interface units before the starter unit moved first keep the
  // full path (with the starter unit as their current lesson).
  return !ORDER.some((id) => !UNITS[STARTER_UNIT].ls.includes(id) && !LESSONS.get(id)?.intro && p.done.has(id));
};

/** When reviews were baked into the path. Learners already past that point keep their place. */
export const PATH_REVIEWS_SINCE = Date.UTC(2026, 11, 18, 9, 45);
/** A baked-in review needs at least this many words to ask; with fewer it's skipped. */
export const PATH_REVIEW_MIN = 3;

/** When learn lessons were baked in before each checkpoint. */
export const PATH_LEARN_SINCE = Date.UTC(2026, 11, 18, 11, 0);

/** A recap (mix 4) or learn lesson (mix 5) baked into the path. */
export const isBakedReview = (L: Lesson | undefined): boolean => L?.mix === 4 || L?.mix === 5;

/** A baked-in review the path doesn't wait for: its lesson was cleared before it existed, or there's too little to ask. */
function reviewWaived(p: Progress, i: number): boolean {
  const L = LESSONS.get(ORDER[i]);
  if (!isBakedReview(L)) return false;
  const since = L!.mix === 5 ? PATH_LEARN_SINCE : PATH_REVIEWS_SINCE;
  const before = ORDER[i - 1];
  if (before && p.cleared.has(before) && (p.clearedAt[before] ?? 0) < since) return true;
  return reviewPool(p, ORDER[i]).length < PATH_REVIEW_MIN;
}

/** A baked-in review has something to ask: met words before it, or failing that any known words. */
export const reviewOpenable = (p: Progress, id: string): boolean =>
  reviewPool(p, id).length >= PATH_REVIEW_MIN || knownWords(p).length > 0;

/**
 * Words a baked-in review can ask, actually met (answered at least once): a recap takes them
 * from every lesson before it, a learn lesson from its own unit's lessons. A unit's own practice (mix 6) takes its
 * unit's too, with words only shown so far, as the other practice rounds do.
 */
export function reviewPool(p: Progress, id: string): string[] {
  const L0 = LESSONS.get(id);
  const own = L0?.mix === 6;
  let before = own ? UNITS[L0.unit!].ls : ORDER.slice(0, Math.max(0, ORDER.indexOf(id)));
  if (L0?.mix === 5 && L0.unit !== undefined) before = before.filter((l) => UNITS[L0.unit!].ls.includes(l));
  const out = new Set<string>();
  for (const l of new Set(before)) {
    if (!p.done.has(l)) continue;
    const L = LESSONS.get(l);
    // A story teaches no new words, but asks the ones in it.
    const asks = L?.story ? (L.s ?? []).flatMap((s) => s.split(' ')) : L && !L.mix && !L.prac ? lessonWords(L) : [];
    asks.forEach((w) => PICTURED.has(w) && (p.words[w] || (own && p.taught.has(l))) && out.add(w));
  }
  return [...out];
}

/** Whether unit j has anything to practise yet: a word met in one of its finished lessons. */
export const canPractiseUnit = (p: Progress, j: number): boolean => reviewPool(p, unitPracticeId(j)).length > 0;

/**
 * The next lesson on the path: the first one not cleared (finished with enough stars, or
 * passed by its checkpoint), or null when everything is done. A lesson finished with one
 * star stays current so the learner redoes it before moving on.
 */
export function currentLesson(p: Progress): string | null {
  const ok = passed(p);
  for (const id of ORDER) if (!ok.has(id)) return id;
  return null;
}

/**
 * Lessons behind the learner that they haven't done: added to the course after they had got further. They keep their
 * place, and the path marks these as new, to do when they like (Joe, 2026-12-24). Recaps and learn lessons only
 * practise, and a test comes after its lessons, so those aren't news.
 */
export function newBehind(p: Progress): string[] {
  // Only a lesson with a finished one after it can be behind. There's hardly ever one, so look for that first.
  let last = ORDER.length - 1;
  while (last > 0 && !p.done.has(ORDER[last])) last--;
  const left = ORDER.slice(0, last).filter((id) => {
    const L = LESSONS.get(id)!;
    return !p.done.has(id) && !L.mix && !L.chk;
  });
  if (!left.length) return left;
  const c = currentLesson(p);
  return c === null ? left : left.filter((id) => ORDER.indexOf(id) < ORDER.indexOf(c));
}

/**
 * Words only taught in those lessons (`newBehind`) and not met since. They stay out of reviews, tests and wrong
 * choices; a later lesson that uses one shows its card first, and then lessons can use it freely. Reviews and its own
 * unit's test still wait for its lesson (`knownWords`, `testCovers`). Lessons in `but` don't count.
 */
export function heldWords(p: Progress, but: readonly string[] = []): Set<string> {
  const out = new Set(newBehind(p).filter((id) => !but.includes(id)).flatMap((id) => lessonWords(LESSONS.get(id)!)));
  if (!out.size) return out;
  for (const id of [...p.done, ...but]) {
    const L = LESSONS.get(id);
    if (L && !L.mix && !L.prac) lessonWords(L).forEach((w) => out.delete(w));
  }
  // Got right, that is: a word missed in a test was never shown (pitfall 12).
  for (const w of [...out]) if (p.words[w]?.r) out.delete(w);
  return out;
}

/**
 * The lessons a unit's test asks about, and covers when it's passed: all of them, but not one added behind the learner
 * that they haven't done. If the test itself is behind them and not done, the whole unit was added there, and its test
 * is a way to skip it, however many of its lessons they've done.
 */
export function testCovers(p: Progress, unit: number): string[] {
  const ls = UNITS[unit].ls;
  const behind = new Set(newBehind(p));
  if (!behind.size) return [...ls];
  const test = ls.find((id) => LESSONS.get(id)!.chk)!;
  const c = currentLesson(p);
  const whole = !p.done.has(test) && (c === null || ORDER.indexOf(test) < ORDER.indexOf(c));
  return whole ? [...ls] : ls.filter((id) => !behind.has(id));
}

/**
 * Every word a lesson may show: those of the path's lessons up to and including `id`, or up to the current
 * lesson (everything once the path is done). Joe's rule (2026-12-18): a word from a later lesson never
 * shows, not even as a wrong choice and not even if placement says it's known. Words of lessons placement
 * skipped are earlier on the path, so they count.
 */
export function wordsUpTo(p: Progress, id?: string | null): Set<string> {
  // A practice or review round (not on the path) stops before the current lesson: it hasn't been taught yet.
  const onPath = !!id && ORDER.includes(id);
  const end = onPath ? id : currentLesson(p);
  const out = new Set<string>();
  for (const l of ORDER) {
    if (l === end && !onPath) break;
    const L = LESSONS.get(l);
    if (L && !L.mix && !L.prac) lessonWords(L).forEach((w) => out.add(w));
    if (l === end) break;
  }
  // Lessons already finished count too (progress from an older path order).
  for (const l of p.done) {
    const L = LESSONS.get(l);
    if (L && !L.mix && !L.prac) lessonWords(L).forEach((w) => out.add(w));
  }
  // Not a word from a lesson added behind the learner, until they've met it.
  heldWords(p, id ? [id] : []).forEach((w) => out.delete(w));
  return out;
}

/** A lesson is locked until the path has moved past every lesson before it. Finished lessons stay open. */
export function isLocked(id: string, p: Progress): boolean {
  if (p.done.has(id)) return false;
  const ok = passed(p);
  for (const j of ORDER) {
    if (j === id) return false;
    if (!ok.has(j)) return true;
  }
  return false;
}

/** The path has reached the end of lesson `id`, by finishing it or by being placed past it. */
const beyond = (p: Progress, id: string): boolean => {
  const c = currentLesson(p);
  return p.done.has(id) || c === null || ORDER.indexOf(c) > ORDER.indexOf(id);
};
/** The lesson that makes the learner's character: the one for mi. */
export const MI_ID = ORDER.find((id) => LESSONS.get(id)!.look === 'pics')!;
/**
 * The path has a button for the learner's character. It's how anyone who was past the mi lesson before the app had
 * characters, or was placed past it, makes theirs (Joe, 2026-12-24: new things earlier than where you are).
 */
export const canLook = (p: Progress): boolean => !!p.look || beyond(p, MI_ID);
/** The creator says each choice in toki pona once every word for it has been taught. */
export const looksInWords = (p: Progress): boolean => beyond(p, LOOK_ID);

/** Grammar particles: they don't hold a label back, since they're never taught on their own. */
export const PARTICLES = new Set(['o', 'e', 'li', 'la', 'pi', 'en']);

/**
 * Whether a label can be shown: every word in it has been learned, i.e. answered right at least
 * once, or (a word with no picture) taught in a lesson the learner actually did (`p.taught`: a lesson
 * covered by passing a test doesn't count, since its words were never shown). Only grammar particles are free.
 * Until then the button shows only its icon, so the interface's words arrive through lessons.
 * (QA, 2026-12-18: words with no picture, like ijo, seme, kule and nanpa, used to count as learned,
 * so unit titles showed before they were taught.)
 */
export function labelLearned(p: Progress, t: string): boolean {
  return t
    .split(' ')
    .map(clean)
    .filter(Boolean)
    .every((w) => PARTICLES.has(w) || (p.words[w]?.r ?? 0) > 0 || (!PICTURED.has(w) && taughtWord(p, w)) || introWord(p, w));
}

/**
 * A word from an intro lesson (`intro`: it shows how the app works and asks nothing) that the learner has
 * finished or been placed past. Its words never get answered there, so placement left their labels hidden
 * for good (Joe, 2026-12-19: "show all the labels after the no learning lesson").
 */
function introWord(p: Progress, w: string): boolean {
  const c = currentLesson(p);
  const at = c === null ? ORDER.length : ORDER.indexOf(c);
  for (const id of ORDER) {
    const l = LESSONS.get(id);
    if (l?.intro && (p.done.has(id) || ORDER.indexOf(id) < at) && lessonWords(l).includes(w)) return true;
  }
  return false;
}

/** Whether a word was taught in a lesson the learner actually did. */
export function taughtWord(p: Progress, w: string): boolean {
  for (const id of p.taught) {
    const l = LESSONS.get(id);
    if (l && !l.mix && !l.prac && lessonWords(l).includes(w)) return true;
  }
  return false;
}

/** A word counts as faded once its memory has dropped below this (1 = just answered). */
export const FADE_DUE = 0.7;
/** How many faded words put a review on the path before the next new lesson. */
export const REVIEW_MIN = 4;

/**
 * Known words whose memory has faded since they were last answered, weakest first. Only
 * time fades a word here (not wrong answers), so answering it again always clears it.
 */
export function dueWords(p: Progress, now: number): string[] {
  const due = knownWords(p).filter((k) => {
    const o = p.words[k];
    return !!o?.t && fade(o, now) < FADE_DUE;
  });
  return weakestFirst(p.words, due, now);
}

/** Enough words have faded that the learner reviews them before the next new lesson. */
/** After a path review, the path doesn't ask for another for this long (a long break can leave many words faded). */
export const REVIEW_GAP = 12 * 60 * 60 * 1000;

export const reviewDue = (p: Progress, now: number): boolean => {
  const c = currentLesson(p);
  // Not when the next thing on the path is already a review. With the path finished (c null) the
  // review still comes: it sits at the end of the path (QA, 2026-12-18: it never came back).
  if (c !== null && isBakedReview(LESSONS.get(c))) return false;
  return now - p.lastReview >= REVIEW_GAP && dueWords(p, now).length >= REVIEW_MIN;
};

/** Pictured words from finished course lessons. Review modes only ever use these. */
export function knownWords(p: Progress): string[] {
  const d = new Set<string>();
  for (const id of p.done) {
    const l = LESSONS.get(id);
    // A lesson covered by passing a test (placement, or skipping ahead) only vouches for the
    // words the test actually asked; the rest were never shown, so reviews mustn't ask them.
    if (l && !l.mix && !l.prac) lessonWords(l).forEach((w) => (p.taught.has(id) || p.words[w]) && d.add(w));
  }
  return [...d].filter((k) => PICTURED.has(k));
}

/** Review modes need the words on their buttons (pali, nimi) to have been taught. */
export const canReview = (p: Progress): boolean => p.known.has('pali') && p.known.has('nimi');
