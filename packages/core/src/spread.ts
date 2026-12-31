/** Keeps the same word or sentence from being asked twice close together. */
import type { Step } from './lessons';
import { full } from './text';

/** What a step asks or shows: its word, its sentence, or for a gap both. */
const about = (s: Step): string[] => {
  switch (s.t) {
    case 'pick':
    case 'learn':
      return [s.k];
    case 'type':
      return s.q === '_' ? [s.a] : [s.a, full(s)];
    case 'pickS':
    case 'build':
    case 'typeS':
    case 'see':
      return [s.s];
    case 'pair':
      return s.a;
    case 'rule':
      return s.ex;
    case 'me':
      return [full(s)];
    default:
      return [];
  }
};

/** The same question in another form: the same word asked, or the same sentence. */
export const sameThing = (a: Step, b: Step): boolean => {
  const x = about(a);
  return about(b).some((y) => x.includes(y));
};

/** A word to type after a sentence that has it, which has shown the spelling. */
export const givesAway = (a: Step, b: Step): boolean => b.t === 'type' && about(a).some((x) => x.includes(' ') && x.split(' ').includes(b.a));

/** What it costs to have the same thing next to itself, or with one question between. Moving a step one place costs 1. */
const NEXT = 100;
const ONE_BETWEEN = 10;
const GIVEN = 8;

/**
 * Reorders the steps from `from` on, so that the same word or sentence doesn't come twice in a row, and has two other
 * questions between if there's room (Joe, 2026-12-31: "Makes it a bit too easy"). It moves as little as it can, and
 * questions about the same thing keep their order: a word's picture still comes before typing it. No sentence moves
 * ahead of typing a word that's in it, either.
 */
export function spread(steps: readonly Step[], from = 0): Step[] {
  const n = steps.length;
  // The two steps before are fixed, but what's asked first is kept away from them too.
  const lead = Math.max(0, from - 2);
  const all = steps.slice(lead);
  const fixed = from - lead;
  const m = all.length;
  if (n - from < 2) return [...steps];
  const same = all.map((a) => all.map((b) => sameThing(a, b)));
  const given = all.map((a) => all.map((b) => givesAway(a, b)));
  const cost = (o: number[]) => {
    let c = 0;
    for (let i = fixed; i < m; i++) {
      c += Math.abs(o[i] - i);
      if (i > 0) c += same[o[i - 1]][o[i]] ? NEXT : given[o[i - 1]][o[i]] ? GIVEN : 0;
      if (i > 1 && same[o[i - 2]][o[i]]) c += ONE_BETWEEN;
    }
    return c;
  };
  let order = all.map((_, i) => i);
  let best = cost(order);
  // One step moved at a time, whichever helps most, until none does.
  while (best > 0) {
    let next: number[] | null = null;
    for (let i = fixed; i < m; i++) {
      for (const d of [-1, 1]) {
        const o = [...order];
        for (let j = i + d; j >= fixed && j < m; j += d) {
          const [x, y] = d > 0 ? [o[j - 1], o[j]] : [o[j], o[j + 1]];
          if (same[x][y] || given[y][x]) break;
          [o[j], o[j - d]] = [o[j - d], o[j]];
          const c = cost(o);
          if (c < best) {
            best = c;
            next = [...o];
          }
        }
      }
    }
    if (!next) break;
    order = next;
  }
  return [...steps.slice(0, lead), ...order.map((i) => all[i])];
}

/** Whether any step from `from` on asks the same thing as the one just before it. */
export const backToBack = (steps: readonly Step[], from: number): boolean => steps.some((s, i) => i >= from && i > 0 && sameThing(steps[i - 1], s));
