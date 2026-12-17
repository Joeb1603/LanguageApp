import { LESSONS, ORDER, PICTURED, lesson, lessonWords } from './content';
import type { Progress } from './progress';

/** The next lesson on the path (first one not finished), or null when everything is done. */
export function currentLesson(p: Progress): string | null {
  for (const id of ORDER) if (!p.done.has(id)) return id;
  return null;
}

/** A lesson is locked when an unpassed checkpoint comes before it. */
export function isLocked(id: string, p: Progress): boolean {
  for (const j of ORDER) {
    if (j === id) return false;
    if (lesson(j).chk && !p.done.has(j)) return true;
  }
  return false;
}

/** Pictured words from finished course lessons. Review modes only ever use these. */
export function knownWords(p: Progress): string[] {
  const d = new Set<string>();
  for (const id of p.done) {
    const l = LESSONS.get(id);
    if (l && !l.mix && !l.prac) lessonWords(l).forEach((w) => d.add(w));
  }
  return [...d].filter((k) => PICTURED.has(k));
}

/** Review modes need the words on their buttons (pali, nimi) to have been taught. */
export const canReview = (p: Progress): boolean => p.known.has('pali') && p.known.has('nimi');
