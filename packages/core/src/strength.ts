/**
 * Word strength. Every pick and typed answer updates a word's stats; each word keeps
 * its own memory rate (stability, in days) that grows with spaced correct answers and
 * halves on a miss. Strength fades over time relative to that stability.
 */

export const DAY = 864e5;

export interface WordStat {
  /** Right answers. */
  r: number;
  /** Wrong answers. */
  w: number;
  /** Correct typed answers in a row. */
  ty: number;
  /** Stability in days (the word's memory rate). */
  s?: number;
  /** Time of the last answer (ms). */
  t?: number;
  /** Last five results, oldest first: 1 right, 0 wrong. */
  h?: number[];
  /** Time of the first answer (ms). */
  f?: number;
  /** Only got right in the sitting it was first asked in, so far (see `SITTING`). */
  one?: boolean;
}

/** Answers this long (in days) after the first one are a new sitting: a night's sleep, not a later round the same day. */
export const SITTING = 8 / 24;
/**
 * The memory rate, in days, of a word only got right in one sitting: it fades in about four days (Joe, 2026-12-23; it
 * was two weeks). Getting it right on another day brings in its own rate.
 */
export const ONE_SITTING = 1;

const stab0 = (o: WordStat): number => 1 + 2 * (o.r + o.w ? o.r / (o.r + o.w) : 0);

/**
 * Days since the last answer. Never negative: a clock set ahead and then corrected made the memory rate go
 * negative, and the word counted as mastered for good (review, 2026-12-22).
 */
const days = (o: WordStat, now: number): number => (o.t ? Math.max(0, now - o.t) / DAY : 0);

/** Returns the stats after one answer at time `now`. Does not modify `prev`. */
export function recordAnswer(prev: WordStat | undefined, ok: boolean, typed: boolean, now: number): WordStat {
  const o: WordStat = prev ? { ...prev, h: prev.h ? [...prev.h] : undefined } : { r: 0, w: 0, ty: 0, f: now, one: true };
  if (ok) o.r++;
  else o.w++;
  const d = days(o, now);
  const e = o.r / (o.r + o.w);
  const st = o.s || stab0(o);
  o.s = ok ? Math.min(365, st * (1 + 1.5 * e * Math.min(1, d / st + 0.1))) : Math.max(0.3, st * 0.5);
  // A clock set ahead and then corrected must not keep it a one-sitting word (pitfall 84).
  if (o.f! > now) o.f = now;
  if (o.one && ok && (now - o.f!) / DAY >= SITTING) o.one = false;
  o.t = now;
  o.h = (o.h || []).concat(ok ? 1 : 0).slice(-5);
  if (typed) o.ty = ok ? o.ty + 1 : 0;
  else if (!ok) o.ty = 0;
  return o;
}

/** How much of the word is still remembered, 1 just after answering, falling over time. */
export function fade(o: WordStat | undefined, now: number): number {
  if (!o || !o.t) return 1;
  const d = days(o, now);
  const s = o.s || stab0(o);
  return 1 / (1 + d / (9 * (o.one ? Math.min(s, ONE_SITTING) : s)));
}

/** Strength from 0 to 1 (recent answers weigh more), or null for a word never answered. */
export function strength(o: WordStat | undefined, now: number): number | null {
  if (!o) return null;
  let v: number;
  if (o.h && o.h.length) {
    let a = 0;
    let b = 0;
    o.h.forEach((x, i) => {
      a += x * (i + 1);
      b += i + 1;
    });
    v = a / b;
  } else v = o.r + o.w ? o.r / (o.r + o.w) : 0;
  return v * fade(o, now);
}

/** Mastered: two correct typed answers in a row and still strong. */
export const mastered = (o: WordStat | undefined, now: number): boolean =>
  (o?.ty || 0) >= 2 && (strength(o, now) ?? 0) >= 0.7;

/** Bar width for the stats screens, 0–100. */
export function barPercent(o: WordStat | undefined, now: number): number {
  if (mastered(o, now)) return 100;
  if (!o) return 0;
  return Math.round(Math.max(0.05, Math.min(0.85, strength(o, now) ?? 0)) * 100);
}

/**
 * Words ordered weakest first, by the bar the learner sees (mastered words, at 100%, come
 * last), then by strength so words on the same bar keep a stable, meaningful order.
 */
export function weakestFirst(words: Record<string, WordStat | undefined>, keys: string[], now: number): string[] {
  // Work out each word's bar and strength once, then sort (Array.sort is stable, so ties keep input order).
  return keys
    .map((k) => ({ k, bar: barPercent(words[k], now), st: strength(words[k], now) ?? 0 }))
    .sort((a, b) => a.bar - b.bar || a.st - b.st)
    .map((x) => x.k);
}
