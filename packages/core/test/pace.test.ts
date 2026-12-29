import { describe, expect, it } from 'vitest';
import { DAY, FADE_DUE, PACE_KEEP, PACE_MIN, TOO_LONG, emptyProgress, fade, isProgressEvent, isSlow, mastered, replay, strength, type ProgressEvent } from '../src';

const T0 = 1_700_000_000_000;
type Ans = Extract<ProgressEvent, { type: 'answer' }>;
const ans = (word: string, ms?: number, more: Partial<Ans> = {}): Ans => ({
  type: 'answer', t: T0, lesson: 'x', step: 'type', word, ok: true, typed: true, expected: word, given: word, ...(ms === undefined ? {} : { ms }), ...more,
});
/** Enough quick answers to know how long this learner usually takes: 2 seconds. */
const usual = Array.from({ length: PACE_MIN }, () => ans('jan', 2000));

// Joe, 2026-12-29: "Can time taken to answer a question give an indication to how hard the user found it?"
describe('a slow right answer', () => {
  it('is twice the usual time, and two seconds more', () => {
    const two = Array(PACE_MIN).fill(2000);
    expect(isSlow(3900, two)).toBe(false);
    expect(isSlow(4000, two)).toBe(true);
    // Someone very quick isn't slow at a second and a half.
    expect(isSlow(1500, Array(PACE_MIN).fill(500))).toBe(false);
    // Someone who always takes their time isn't slow at five.
    expect(isSlow(5000, Array(PACE_MIN).fill(4000))).toBe(false);
  });
  it('brings the word back a bit sooner, and changes nothing else about it', () => {
    const p = replay([...usual, ans('telo', 2000), ans('kili', 9000)]);
    expect(p.words.kili).toEqual({ ...p.words.telo, sl: 1 });
    expect(strength(p.words.kili, T0)).toBe(strength(p.words.telo, T0));
    const due = (w: string) => {
      let d = 0;
      while (fade(p.words[w], T0 + d * DAY) >= FADE_DUE) d += 0.01;
      return d;
    };
    expect(due('telo')).toBeGreaterThan(3);
    expect(due('kili') / due('telo')).toBeCloseTo(0.8, 1);
  });
  it('counts towards mastering a word like any other', () => {
    const p = replay([...usual, ans('kili', 9000), ans('kili', 9000)]);
    expect(mastered(p.words.kili, T0)).toBe(true);
  });
  it('wears off with quick answers, and slow every time is a third sooner at most', () => {
    const one = replay([...usual, ans('kili', 9000)]).words.kili;
    const after = replay([...usual, ans('kili', 9000), ans('kili', 2000)]).words.kili;
    expect(after.sl).toBeLessThan(one.sl!);
    expect(replay([...usual, ...Array.from({ length: 9 }, () => ans('kili', 9000))]).words.kili.sl).toBeLessThan(2);
    expect(fade({ ...one, sl: 2 }, T0 + DAY)).toBeLessThan(fade(one, T0 + DAY));
  });
  it('needs enough answers of the same kind first', () => {
    expect(replay([...usual.slice(1), ans('kili', 9000)]).words.kili.sl).toBeUndefined();
    // Twenty typed words say nothing about picking a picture, or about a word in a sentence.
    expect(replay([...usual, ans('kili', 9000, { step: 'pick', typed: false })]).words.kili.sl).toBeUndefined();
    expect(replay([...usual, ans('kili', 9000, { expected: 'kili li pona' })]).words.kili.sl).toBeUndefined();
  });
  it('ignores very long times, wrong answers and answers with no time', () => {
    const p = replay([...usual, ans('kili', TOO_LONG + 1), ans('telo', 9000, { ok: false }), ans('suno', 9000, { ok: null }), ans('waso')]);
    for (const w of ['kili', 'telo', 'suno', 'waso']) expect(p.words[w].sl, w).toBeUndefined();
    expect(p.pace.type).toEqual(Array(PACE_MIN).fill(2000));
  });
  it('goes by the latest answers', () => {
    const p = replay([...usual, ...Array.from({ length: PACE_KEEP }, () => ans('jan', 5000))]);
    expect(p.pace.type).toEqual(Array(PACE_KEEP).fill(5000));
  });
  it('leaves progress from before times were saved as it was', () => {
    const p = replay([ans('kili'), ans('kili')]);
    expect(p.words.kili).not.toHaveProperty('sl');
    expect(p.pace).toEqual(emptyProgress().pace);
  });
  it('loads from a backup only as a real time', () => {
    expect(isProgressEvent(ans('kili', 1200))).toBe(true);
    for (const ms of [-1, NaN, '5']) expect(isProgressEvent({ ...ans('kili'), ms })).toBe(false);
  });
});
