/**
 * Updates mustn't cost anyone their progress (Joe, 2026-12-24: "do you take into account people moving from previous
 * versions?"). Two checks: what has shipped stays where it is, and progress saved by older versions still loads.
 */
import { describe, expect, it } from 'vitest';
import {
  LessonRun, ORDER, STARTER_UNIT, UNITS, buildSteps, currentLesson, heldWords, isLocked, isQuestion, newBehind, testCovers, wordsUpTo, knownWords, MIX_ID, WEAK_ID, isProgressEvent, lesson, lessonWords, replay, seeded, type Progress, type ProgressEvent, type Step,
} from '../src';
import shipped from './shipped.json';
import old from './old-progress.json';

describe('lessons that have shipped', () => {
  /** Each path lesson as "unit id: words". */
  const now = ORDER.map((id) => `${UNITS.findIndex((u) => u.ls.includes(id))} ${id}: ${lessonWords(lesson(id)).join(' ')}`.trim());
  it('keep their id, unit, words and order', () => {
    // If this fails: a shipped lesson was moved, renamed, removed or given a new word. People part way along would skip
    // lessons they've never seen, or be asked words they were never shown. Teach new words in a new lesson instead,
    // which can go anywhere. If it's really wanted, work out what happens to everyone already past it first.
    expect(now.filter((l) => shipped.includes(l))).toEqual(shipped);
  });
  it('are all on the list, so the check above covers new ones too', () => {
    // If this fails: add the new lesson to shipped.json, in path order.
    expect(now).toEqual(shipped);
  });
});

interface Old {
  from: string;
  /** What that version of the app made of it (but no tick for the character's lesson unless it was done). */
  done: string[];
  stars: Record<string, number>;
  words: Record<string, [number, number]>;
  /** The next lesson now: where that version had it, or the first lesson added since for someone who had finished. */
  next: string | null;
  events: ProgressEvent[];
}
/** Circles taken off the starter unit on 2026-12-18. */
const GONE = ['review-3', 'learn-3'];

describe('progress saved by older versions', () => {
  // Made by playing those versions' own code. Add one when saved events change.
  it.each((old as unknown as Old[]).map((o) => [o.from, o] as const))('%s', (_, o) => {
    expect(o.events.every(isProgressEvent)).toBe(true);
    const p = replay(o.events);
    for (const id of o.done) if (!GONE.includes(id)) expect(p.done, id).toContain(id);
    // Nothing is ticked that wasn't (the character's lesson got a gold tick from a test passed before it existed).
    expect([...p.done].filter((id) => !o.done.includes(id) && lesson(id).mix === undefined)).toEqual([]);
    expect(p.stars).toMatchObject(o.stars);
    for (const [w, [r, m]] of Object.entries(o.words)) expect(p.words[w], w).toMatchObject({ r, w: m });
    expect(currentLesson(p)).toBe(o.next);
    for (const id of p.done) if (ORDER.includes(id)) expect(isLocked(id, p), id).toBe(false);
    // Everything open can be opened.
    for (const id of ORDER) if (!isLocked(id, p)) expect(() => new LessonRun(lesson(id), p, seeded(1), o.events.at(-1)!.t), id).not.toThrow();
  });
});

describe('a lesson added behind the learner', () => {
  // lukin's lesson stands in for the new one: these learners passed unit 5 before it was there.
  const T = Date.UTC(2026, 11, 26);
  const pass = (unit: number, ls = UNITS[unit].ls): ProgressEvent => ({ type: 'unitPassed', t: T, unit, stars: {}, ls });
  const past5 = [pass(STARTER_UNIT), pass(1), pass(2), pass(4), pass(5, UNITS[5].ls.filter((id) => id !== 'lukin'))];
  // The interface lesson about buttons teaches lukin too: here it's met only in its own.
  const at = (more: ProgressEvent[] = []): Progress => {
    const p = replay([...past5, ...more]);
    for (const id of ['o-tawa', 'o-open']) p.done.delete(id);
    return p;
  };
  const says = (s: Step): string[] => ('s' in s ? s.s : 'k' in s ? s.k : 'a' in s && typeof s.a === 'string' ? `${s.a} ${'q' in s ? s.q : ''}` : '').split(' ');
  const shows = (s: Step): string[] => [...says(s), ...('o' in s ? s.o.flatMap((x) => x.split(' ')) : []), ...('tiles' in s ? s.tiles : [])];

  it('is not ticked, and nobody loses their place', () => {
    const p = replay(past5);
    expect(p.done.has('lukin')).toBe(false);
    expect(currentLesson(p)).toBe('loje');
    expect(newBehind(p)).toEqual(['lukin']);
    expect(isLocked('lukin', p)).toBe(false);
    const q = replay([...past5, { type: 'lessonDone', t: T, lesson: 'lukin', stars: 1 }]);
    expect(newBehind(q)).toEqual([]);
    expect(currentLesson(q)).toBe('loje');
    // Everyone else, new or finished, has nothing marked.
    expect(newBehind(replay([]))).toEqual([]);
    expect(newBehind(replay(past5.slice(0, 3)))).toEqual([]);
    expect(newBehind(replay(UNITS.map((_, j) => pass(j)).slice(1)))).toEqual([]);
  });
  it('was covered by a test passed since saved progress says which lessons that was', () => {
    // An event without a list is from before the character's lesson, whatever is in the unit now.
    const p = replay([{ type: 'unitPassed', t: T, unit: 12, stars: {} }]);
    expect(p.done.has('sitelen-mi')).toBe(false);
    expect(p.done.has('lupa')).toBe(true);
    expect(replay([pass(12)]).done.has('sitelen-mi')).toBe(true);
    // A lesson that's gone is left out, and a bad list isn't an event.
    expect(replay([pass(12, ['len', 'gone'])]).done.has('gone')).toBe(false);
    expect(isProgressEvent({ ...pass(12), ls: 'len' })).toBe(false);
  });
  it('keeps its words out of reviews, choices and tests until they are met', () => {
    const p = at([{ type: 'answer', t: T, lesson: 'x', step: 'type', word: 'waso', ok: true, typed: true, expected: 'waso', given: 'waso' }]);
    expect([...heldWords(p)]).toContain('lukin');
    expect(wordsUpTo(p).has('lukin')).toBe(false);
    expect(wordsUpTo(p, 'loje').has('lukin')).toBe(false);
    expect(wordsUpTo(p, 'lukin').has('lukin')).toBe(true);
    expect(knownWords(p)).not.toContain('lukin');
    for (let n = 0; n < 40; n++)
      for (const id of [MIX_ID, WEAK_ID, 'loje', 'review-6', 'test-5', 'test-6'])
        for (const s of buildSteps(lesson(id), p, seeded(n), T).steps) expect(shows(s), id).not.toContain('lukin');
  });
  it("isn't covered by its unit's test, unless the whole unit was added behind them", () => {
    const p = at();
    expect(testCovers(p, 5)).not.toContain('lukin');
    expect(testCovers(p, 5)).toContain('mi-sina');
    const run = new LessonRun(lesson('test-5'), p, seeded(1), T);
    while (!run.finished) {
      const st = run.step!;
      run.answer('chk', st.t === 'typeS' ? st.s : st.t === 'type' ? st.a : '', T);
      run.next();
    }
    const e = run.complete(T).find((x) => x.type === 'unitPassed')!;
    expect(e).toMatchObject({ unit: 5 });
    expect((e as { ls: string[] }).ls).not.toContain('lukin');
    expect(isProgressEvent(e)).toBe(true);
    // A whole unit added behind: its test asks its words, and passing covers it.
    const q = replay([...past5.slice(0, 4), pass(6)]);
    expect(newBehind(q)).toEqual(['e', 'lukin', 'mi-sina']);
    expect(testCovers(q, 5)).toEqual(UNITS[5].ls);
    // Still so after doing one of its lessons (code review).
    const q1 = replay([...past5.slice(0, 4), pass(6), { type: 'lessonDone', t: T, lesson: 'e', stars: 3 }]);
    expect(testCovers(q1, 5)).toEqual(UNITS[5].ls);
    expect(buildSteps(lesson('test-5'), q, seeded(1), T).steps.some((s) => says(s).includes('sina'))).toBe(true);
    // The placement quiz asks about, and covers, everything.
    expect(new LessonRun(lesson('test-5'), p, seeded(1), T, 5).steps.some((s) => says(s).includes('lukin'))).toBe(true);
  });
  it('has its word taught by a later lesson that needs it, once, before any question', () => {
    const p = at();
    // "mi lukin e waso laso".
    const st = buildSteps(lesson('waso-laso'), p, seeded(2), T).steps;
    const card = st.findIndex((s) => s.t === 'learn' && s.k === 'lukin');
    expect(card).toBeGreaterThanOrEqual(0);
    expect(st.findIndex((s) => says(s).includes('lukin'))).toBe(card);
    expect(card).toBeLessThan(st.findIndex(isQuestion));
    expect(st.some((s) => s.t === 'pick' && s.k === 'lukin')).toBe(true);
    expect(st.some((s) => s.t === 'type' && s.a === 'lukin')).toBe(true);
    const q = at([{ type: 'answer', t: T, lesson: 'waso-laso', step: 'pick', word: 'lukin', ok: true, typed: false, expected: 'lukin', given: 'lukin' }]);
    expect(buildSteps(lesson('waso-laso'), q, seeded(2), T).steps.some((s) => s.t === 'learn' && s.k === 'lukin')).toBe(false);
    // Reviews and its own unit's test still wait for its lesson.
    expect(knownWords(q)).not.toContain('lukin');
    expect(buildSteps(lesson('test-5'), q, seeded(2), T).steps.some((s) => s.t === 'type' && s.a === 'lukin')).toBe(false);
    for (let n = 0; n < 30; n++)
      for (const s of buildSteps(lesson('test-5'), q, seeded(n), T).steps) if (s.t === 'typeS') expect(lesson('lukin').s).not.toContain(s.s);
    // Only missed, as in a test, isn't met.
    const r = at([{ type: 'answer', t: T, lesson: 'test-5', step: 'type', word: 'lukin', ok: null, typed: true, expected: 'lukin', given: '' }]);
    expect(buildSteps(lesson('waso-laso'), r, seeded(2), T).steps.some((s) => s.t === 'learn' && s.k === 'lukin')).toBe(true);
    // Still new, and its own lesson still shows the card.
    expect(newBehind(q)).toContain('lukin');
    expect(buildSteps(lesson('lukin'), q, seeded(2), T).steps.some((s) => s.t === 'learn' && s.k === 'lukin')).toBe(true);
  });
  it('has its pairs of scenes shown by a later lesson, if one picture cannot show it', () => {
    // Code review: "mi wile e pan", for someone whose wile lesson was added behind them.
    const p = replay([...past5.slice(0, 4), ...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((u) => pass(u, UNITS[u].ls.filter((id) => id !== 'wile')))]);
    const st = buildSteps(lesson('pan'), p, seeded(1), T).steps;
    expect(st.slice(0, 4).map((s) => `${s.t} ${'k' in s ? s.k : ''}`)).toEqual(['pair wile', 'pair wile', 'pair wile', 'learn wile']);
    // The lesson's own examples still come (second code review).
    expect(st.filter((s) => s.t === 'see').map((s) => ('s' in s ? s.s : ''))).toEqual(lesson('pan').s!.slice(0, 3));
  });
  it('has any other unmet word in those scenes taught too, first', () => {
    // Second code review: moku and lape stand in for a word taught by another lesson added behind.
    const p = replay([...past5.slice(0, 4), ...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((u) => pass(u, UNITS[u].ls.filter((id) => id !== 'wile')))]);
    for (const id of ['li', 'nimi-open']) p.done.delete(id);
    const st = buildSteps(lesson('pan'), p, seeded(1), T).steps;
    const card = (k: string) => st.findIndex((s) => s.t === 'learn' && s.k === k);
    expect(card('lape')).toBeGreaterThanOrEqual(0);
    expect(card('lape')).toBeLessThan(st.findIndex((s) => s.t === 'pair'));
  });
});
