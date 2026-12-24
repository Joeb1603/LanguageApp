import { describe, expect, it } from 'vitest';
import {
  EYES_SAID, FACES, HATS, LESSONS, LOOK_ID, LessonRun, MI_ID, ORDER, PICTURED, START_LOOK, STYLES, TOP_SAID, TRIM_BLUE, UNITS, UNLOCK_STARS, canLook, currentLesson, isLocked,
  isLook, isProgressEvent, lesson, lookQuestions, lookSays, looksInWords, randomLook, replay, reviewOpenable, seeded, testOf, unitOf, wordsUpTo,
  type Look, type ProgressEvent,
} from '../src';

const T0 = Date.UTC(2026, 11, 26);
const did = (id: string, t = T0): ProgressEvent => ({ type: 'lessonDone', t, lesson: id, stars: 3 });
const upTo = (id: string) => ORDER.slice(0, ORDER.indexOf(id)).map((x, i) => did(x, T0 + i));
const J = unitOf(LOOK_ID);
const many = Array.from({ length: 300 }, (_, i) => randomLook(seeded(i + 1)));

describe("the learner's character", () => {
  it('is saved with progress, and only a full reset forgets it', () => {
    const e: ProgressEvent = { type: 'look', t: T0, look: { ...START_LOOK, style: 'manBun' } };
    expect(isProgressEvent(e)).toBe(true);
    expect(replay([e]).look!.style).toBe('manBun');
    expect(replay([e, { type: 'reset', t: T0, scope: 'progress' }]).look!.style).toBe('manBun');
    expect(replay([e, { type: 'reset', t: T0, scope: 'all' }]).look).toBeNull();
    expect(isProgressEvent({ type: 'look', t: T0, look: { ...START_LOOK, hair: 'red' } })).toBe(false);
    expect(isProgressEvent({ type: 'look', t: T0 })).toBe(false);
  });
  it("keeps the rest of a look when one choice isn't in this version", () => {
    const l = { ...START_LOOK, style: 'from-the-future', hair: 99, top: 6 };
    expect(isLook(l)).toBe(true);
    expect(replay([{ type: 'look', t: T0, look: l }]).look).toEqual({ ...START_LOOK, top: 6 });
  });
  it('starts valid, and so is every random one', () => {
    for (const l of [START_LOOK, ...many]) expect(replay([{ type: 'look', t: T0, look: l }]).look).toEqual(l);
    expect(new Set(STYLES).size).toBe(55);
    expect(new Set(FACES).size).toBe(15);
  });
});

describe('making it in the mi lesson', () => {
  const steps = (ev: ProgressEvent[]) => new LessonRun(lesson(MI_ID), replay(ev), seeded(3), T0).steps;
  it('comes straight after the card for mi, with no words, once', () => {
    const st = steps(upTo(MI_ID));
    const i = st.findIndex((s) => s.t === 'look');
    expect(st[i]).toEqual({ t: 'look', words: false });
    expect(st[i - 1]).toMatchObject({ t: 'learn', k: 'mi' });
    expect(steps([...upTo(MI_ID), { type: 'look', t: T0, look: START_LOOK }]).some((s) => s.t === 'look')).toBe(false);
  });
  it('is only in the lesson for mi', () => {
    expect([...LESSONS.values()].filter((l) => l.look === 'pics').map((l) => l.id)).toEqual(['mi-sina']);
  });
});

describe('the lesson about how you look', () => {
  const run = (look: Look) => {
    const r = new LessonRun(lesson(LOOK_ID), replay(upTo(LOOK_ID)), seeded(3), T0);
    r.wear(look);
    r.next();
    return r;
  };
  it('uses only words taught by then', () => {
    const met = wordsUpTo(replay(upTo(LOOK_ID)), LOOK_ID);
    const free = new Set(['li', 'e']);
    for (const l of [START_LOOK, ...many]) {
      const said = (Object.keys(START_LOOK) as (keyof Look)[]).map((k) => lookSays(k, l)).concat(lookQuestions(l, seeded(1)).flatMap((q) => [q.q, ...q.o]));
      for (const w of said.join(' ').split(' ')) if (w !== '_' && !free.has(w)) expect(met.has(w), `${w} is taught later`).toBe(true);
    }
  });
  it('asks three questions, whose wrong choices are never partly right', () => {
    for (const l of many) {
      const q = lookQuestions(l, seeded(2));
      expect(q).toHaveLength(3);
      for (const x of q) {
        expect(new Set(x.o).size).toBe(3);
        expect(x.o).toContain(x.a);
        if (!x.a.startsWith('l') || TOP_SAID.includes(x.a) || EYES_SAID.includes(x.a))
          for (const o of x.o) if (o !== x.a) expect(x.a.split(' ')).not.toContain(o);
      }
    }
  });
  // Code review, 2026-12-24: laso was a wrong choice for a yellow top with blue stripes.
  it('never offers another colour that is drawn on the thing', () => {
    for (let i = 0; i < 40; i++)
      for (const l of many.slice(0, 60)) {
        const [top, head, eyes] = lookQuestions(l, seeded(i + 1));
        if (l.cut !== 'plain') expect(top.o.filter((x) => x !== top.a)).not.toContain(TRIM_BLUE.includes(l.top) ? 'laso' : 'walo');
        if (l.style === 'beanie') expect(head.o.filter((x) => x !== head.a)).not.toContain('walo');
        if (l.spec !== 'sun') for (const x of ['walo', 'pimeja']) expect(eyes.o.filter((o) => o !== eyes.a)).not.toContain(x);
        for (const q of [top, head, eyes]) expect(q.o).toHaveLength(3);
      }
  });
  it('never names or asks about skin', () => {
    for (let skin = 0; skin < 6; skin++) expect(lookSays('skin', { ...START_LOOK, skin })).toBe('ni li selo mi');
    for (const l of many) for (const x of lookQuestions(l, seeded(2))) expect(x.q).not.toContain('selo');
  });
  it('asks about the character just made, and asks a miss again until right', () => {
    const r = run({ ...START_LOOK, top: 0, hair: 1 });
    expect(r.steps.map((s) => ('q' in s ? s.q : s.t))).toEqual(['look', 'len mi li _', 'linja lawa mi li _', 'lukin mi li _']);
    const [ev] = r.answer('opt', 'loje', T0);
    expect(ev).toMatchObject({ type: 'answer', step: 'me', word: 'loje', ok: true, expected: 'len mi li loje', typed: false });
    expect(isProgressEvent(ev)).toBe(true);
    r.next();
    // Two words: no single word gets the credit, and both are there to practise.
    expect(r.answer('opt', 'laso', T0)[0]).toMatchObject({ word: null, ok: false });
    expect([...r.badOwn]).toEqual(['loje', 'pimeja']);
    for (const w of r.badOwn) expect(PICTURED.has(w)).toBe(true);
    r.next();
    let n = 0;
    while (!r.finished && n++ < 20) {
      const st = r.step!;
      if (st.t === 'me') r.answer('opt', st.a, T0);
      r.next();
    }
    expect(r.finished).toBe(true);
    expect(r.complete(T0)).toEqual([{ type: 'lessonDone', t: T0, lesson: LOOK_ID, stars: 2 }]);
  });
  it('fits hats, a bald head and dark glasses', () => {
    const qs = (l: Partial<Look>) => lookQuestions({ ...START_LOOK, ...l }, seeded(1)).map((x) => `${x.q} ${x.a}`);
    expect(qs({ style: HATS[2], scarf: 4 })[1]).toBe('len lawa mi li _ laso');
    expect(qs({ style: 'bald' })[1]).toBe('mi jo ala e _ linja lawa');
    expect(qs({ spec: 'sun' })[2]).toBe('mi jo e _ ilo lukin');
  });
});

// Joe, 2026-12-24: "do you take into account people moving from previous versions? Like how to handle new content,
// possible that is earlier on than your current progression".
describe('learners from before characters', () => {
  const old = ORDER.filter((id) => id !== LOOK_ID);
  it('keep their place, wherever they were', () => {
    for (let i = 0; i <= old.length; i++) {
      const p = replay(old.slice(0, i).map((id, n) => did(id, T0 + n)));
      const c = currentLesson(p);
      // (With no answers logged there's nothing for a recap to ask, so the path goes past those.)
      const was = old.slice(i).find((id) => !lesson(id).mix) ?? null;
      // The one place the new lesson is next: they had just finished the lesson before it.
      expect(c, `after ${old[i - 1]}`).toBe(old[i - 1] === ORDER[ORDER.indexOf(LOOK_ID) - 1] ? LOOK_ID : was);
      // Past it, it's there to open, never locked.
      if (i > 0 && old.indexOf(old[i - 1]) >= ORDER.indexOf(LOOK_ID)) expect(isLocked(LOOK_ID, p)).toBe(false);
    }
  });
  it("don't have the recap in a different place", () => {
    const ls = UNITS[J].ls;
    expect(ls).toEqual(['len', 'poki', `review-${J}`, 'sike', 'lupa', LOOK_ID, `learn-${J}`, `test-${J}`]);
    expect(reviewOpenable(replay(upTo(LOOK_ID)), `review-${J}`)).toBe(true);
  });
  it('get a button to make theirs once past mi, however they got there', () => {
    expect(canLook(replay(upTo(MI_ID)))).toBe(false);
    expect(canLook(replay([...upTo(MI_ID), did(MI_ID)]))).toBe(true);
    expect(canLook(replay(ORDER.map((id) => did(id))))).toBe(true);
    // Placed past it by tests, with no lesson done.
    const placed = [3, 1, 2].map((unit): ProgressEvent => ({ type: 'unitPassed', t: T0, unit, stars: {} }));
    expect(canLook(replay(placed.slice(0, 2)))).toBe(false);
    expect(canLook(replay(placed.concat({ type: 'unitPassed', t: T0, unit: unitOf(MI_ID), stars: {} })))).toBe(true);
  });
  it('get it in words only once past unit 13', () => {
    expect(looksInWords(replay(upTo(LOOK_ID)))).toBe(false);
    expect(looksInWords(replay([...upTo(LOOK_ID), did(LOOK_ID)]))).toBe(true);
    expect(looksInWords(replay(old.map((id) => did(id))))).toBe(true);
    expect(looksInWords(replay([{ type: 'unitPassed', t: T0, unit: J, stars: { [testOf(J)!]: UNLOCK_STARS } }]))).toBe(true);
  });
});
