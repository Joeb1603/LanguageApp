// @vitest-environment jsdom
// Code review, 2026-12-22: findings 7 to 12 and the small ones that show on screen.
import { readFileSync } from 'node:fs';
import { act as ract, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ORDER, PATH_UNITS, isQuestion, lesson, seeded, testOf, typeStep, type ProgressEvent } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { REVEAL_KEY, SEEN_KEY } from '../src/seen';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn() }));

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollTo ||= function () {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

const T = Date.now();
const upTo = (id: string) => ORDER.slice(0, ORDER.indexOf(id)).map((l): ProgressEvent => ({ type: 'lessonDone', t: T, lesson: l, stars: 3 }));
const answer = (word: string, ok: boolean): ProgressEvent => ({
  type: 'answer', t: T, lesson: 'x', step: 'type', word, ok, typed: true, expected: word, given: word,
});
/** Taps once what's on screen has been up long enough to take it. */
function tapSettled(el: Element) {
  const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
  fireEvent.click(el);
  now.mockRestore();
}
async function app(evs: ProgressEvent[]) {
  const ctl = new Controller(await ProgressStore.open(new MemoryStorage(evs)), seeded(3));
  render(<App ctl={ctl} />);
  return ctl;
}

it("the e lesson's end screen lists the older words it asked, with the practise button", async () => {
  const ctl = await app([...upTo('e'), answer('telo', false)]);
  ract(() => ctl.act({ type: 'les', id: 'e' }));
  for (let g = 0; ctl.scr === 'les' && g < 60; g++)
    ract(() => {
      const st = ctl.run!.step!;
      if (isQuestion(st)) ctl.act(st.t === 'type' && st.re ? { type: 'answer', kind: 'chk', value: st.a } : { type: 'answer', kind: 'idk' });
      ctl.act({ type: 'go' });
    });
  expect(ctl.scr).toBe('done');
  expect(document.querySelector('.grp.b')!.textContent).toContain('telo');
  expect(document.querySelector('.grp.b .btn.prac')).toBeTruthy();
});

it("the e lesson's end screen lists the words of missed sentences too", async () => {
  const ctl = await app(upTo('e'));
  ract(() => ctl.act({ type: 'les', id: 'e' }));
  for (let g = 0; ctl.scr === 'les' && g < 60; g++)
    ract(() => {
      if (isQuestion(ctl.run!.step!)) ctl.act({ type: 'answer', kind: 'idk' });
      ctl.act({ type: 'go' });
    });
  expect(document.querySelector('.grp.b')!.textContent).toContain('moku');
  expect(document.querySelector('.grp.b .btn.prac')).toBeTruthy();
  expect(document.querySelector('.grp.g')).toBeNull();
});

describe('names show only once their words are learned', () => {
  const shown = (el: Element) => [...el.querySelectorAll('.w')].map((x) => x.querySelector('b')!.textContent);
  it('on a lesson overview', async () => {
    const ctl = await app([{ type: 'onboarded', t: T }]);
    ract(() => ctl.act({ type: 'ov', id: 'nimi-open' }));
    expect(shown(document.querySelector('.bar h1')!)).toEqual([]);
    cleanup();
    const c2 = await app([{ type: 'onboarded', t: T }, answer('nimi', true), answer('open', true)]);
    ract(() => c2.act({ type: 'ov', id: 'nimi-open' }));
    expect(shown(document.querySelector('.bar h1')!)).toEqual(['nimi open']);
  });
  it('on the placement results, which still say which unit by number and picture', async () => {
    const ctl = await app([]);
    ract(() => ctl.act({ type: 'test' }));
    for (let g = 0; ctl.scr === 'les' && g < 20; g++)
      ract(() => {
        ctl.act({ type: 'answer', kind: 'idk' });
        ctl.act({ type: 'go' });
      });
    const row = document.querySelector('.urow')!;
    expect(shown(row)).toEqual([]);
    expect(row.querySelector('.un')!.textContent).toBe('1');
    expect(row.querySelectorAll('.pic')).toHaveLength(2);
  });
  it('in the side panel', async () => {
    await app(upTo('o-open'));
    expect(document.querySelector('.side .stl')).toBeTruthy();
    expect(shown(document.querySelector('.side .sh')!)).toEqual([]);
    expect(shown(document.querySelector('.side .stl')!)).toEqual([]);
  });
});

it('settings is hidden until opened at every window width', () => {
  const styles = readFileSync('src/styles.css', 'utf8');
  // The phone rule stopped at 899px and the computer one starts at 1000px, so it was stuck open in between.
  expect(styles).toMatch(/@media\(max-width:999px\)\{aside\{display:none\}/);
  expect(styles).toMatch(/@media\(min-width:1000px\)\{/);
});

it("nasin's example is the path, not a page title that's gone", async () => {
  const ctl = await app(upTo('o-luka'));
  ract(() => ctl.act({ type: 'les', id: lesson('o-luka').id }));
  while (!(ctl.run!.step!.t === 'learn' && (ctl.run!.step as { k: string }).k === 'nasin')) ract(() => ctl.act({ type: 'go' }));
  expect(document.querySelector('.uip h1')).toBeNull();
  expect(document.querySelectorAll('.uip .node')).toHaveLength(3);
});

it('a full reset makes the path opening and the new labels new again', async () => {
  localStorage.setItem(SEEN_KEY, '["tawa"]');
  localStorage.setItem(REVEAL_KEY, '1');
  const ctl = await app([...upTo('e'), answer('tawa', true)]);
  expect(ctl.simpleAtOpen).toBe(false);
  ract(() => ctl.act({ type: 'reset' }));
  expect(localStorage.getItem(REVEAL_KEY)).toBeNull();
  expect(JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')).not.toContain('tawa');
  expect(ctl.simpleAtOpen).toBe(true);
  expect(ctl.knownAtOpen.size).toBe(0);
});

// Joe, 2026-12-23, with a screenshot: a passed test's one miss was a sentence, with no picture and no practise button.
it('a sentence missed in a test shows its picture and can be practised, replay included', async () => {
  const ctl = await app(upTo('test-4'));
  ract(() => ctl.act({ type: 'les', id: 'test-4' }));
  let missed = '';
  for (let g = 0; ctl.scr === 'les' && g < 60; g++)
    ract(() => {
      const st = ctl.run!.step!;
      if (st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
      // A unit's test types its sentences whole (Joe, 2026-12-23).
      else if (st.t === 'typeS') {
        ctl.act(missed ? { type: 'answer', kind: 'chk', value: st.s } : { type: 'answer', kind: 'idk' });
        missed ||= st.s;
      }
      ctl.act({ type: 'go' });
    });
  expect(ctl.run!.pass).toBe(true);
  expect(document.querySelector('.grp.b')!.textContent).toContain(missed.split(' ')[0]);
  for (const box of ['.grp.g', '.grp.b']) expect(document.querySelector(`${box} .chip.st .scene svg`)).toBeTruthy();
  tapSettled(document.querySelector('.grp.b .btn.prac')!);
  expect(ctl.scr).toBe('les');
  expect(ctl.run!.lesson.s).toEqual([missed]);
  for (let g = 0; ctl.scr === 'les' && g < 60; g++)
    ract(() => {
      const st = ctl.run!.step!;
      if (st.t === 'pickS') ctl.act({ type: 'answer', kind: 'opt', value: st.s });
      else if (st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
      // Typed whole at the end (the test's other sentences were typed right), until it's right.
      else if (st.t === 'typeS' && st.re) ctl.act({ type: 'answer', kind: 'chk', value: st.s });
      else ctl.act({ type: 'answer', kind: 'idk' });
      ctl.act({ type: 'go' });
    });
  expect(ctl.scr).toBe('done');
  expect(document.querySelector('.grp.b .chip.st .scene')).toBeTruthy();
  ract(() => ctl.act({ type: 'retake' }));
  expect(ctl.run!.lesson.s).toEqual([missed]);
});

// Joe, 2026-12-25: "After getting something wrong a couple times should it give up rather then keep going", "Maybe 0 stars".
it('a lesson with a word given up on: no ↻ on its last panel, no stars, and the lesson leads with doing it again', async () => {
  const ctl = await app([{ type: 'onboarded', t: T }]);
  ract(() => ctl.act({ type: 'les', id: ORDER[0] }));
  const backs: boolean[] = [];
  let word = '';
  while (ctl.scr === 'les') {
    const st = ctl.run!.step!;
    if (st.t === 'type') word ||= st.a;
    const miss = st.t === 'type' && st.a === word;
    ract(() => {
      if (miss) while (!ctl.run!.fb) ctl.act({ type: 'answer', kind: 'idk' });
      else if (st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
      else if (st.t === 'pick') ctl.act({ type: 'answer', kind: 'opt', value: st.k });
    });
    if (miss) backs.push(!!document.querySelector('#app>.sheet .back'));
    ract(() => ctl.act({ type: 'go' }));
  }
  expect(backs).toEqual([true, true, false]);
  expect(document.querySelectorAll('.strs.big b')).toHaveLength(3);
  expect(document.querySelectorAll('.strs.big b.on')).toHaveLength(0);
  expect(document.querySelector('.need')).toBeTruthy();
  expect(document.querySelector('.grp.b')!.textContent).toContain(word);
});

// Joe, 2026-12-28: "kili li laso" for "kasi li laso" counts against kasi.
it('one word swapped for another in a test: the word is with the missed ones only, and practised', async () => {
  const ctl = await app([{ type: 'onboarded', t: T }, ...ORDER.map((lesson) => ({ type: 'lessonDone' as const, t: T, lesson, stars: 3 }))]);
  ract(() => ctl.act({ type: 'les', id: testOf(PATH_UNITS[4])! }));
  ctl.run!.steps = [typeStep('kasi'), { t: 'typeS', s: 'kasi li laso' }];
  for (const v of ['kasi', 'kili li laso']) {
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: v }));
    ract(() => ctl.act({ type: 'go' }));
  }
  expect(ctl.scr).toBe('done');
  expect(document.querySelector('.grp.g')).toBeNull();
  expect(document.querySelector('.grp.b .chips')!.children).toHaveLength(2);
  tapSettled(document.querySelector('.grpb')!);
  expect(ctl.run!.lesson).toMatchObject({ w: ['kasi'], s: ['kasi li laso'] });
});

// The check on GitHub failed on it, 2026-12-28: the timers that keep a typing question in place ran after the app was gone.
it('a typing question leaves no timers behind when the app closes', async () => {
  const ctl = await app([{ type: 'onboarded', t: T }]);
  ract(() => ctl.act({ type: 'les', id: ORDER[1] }));
  vi.useFakeTimers();
  try {
    const top = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    ctl.run!.steps = [typeStep('kasi')];
    ctl.run!.i = 0;
    ract(() => ctl.refresh());
    const box = document.querySelector<HTMLElement>('#ans')!;
    ract(() => {
      box.blur();
      box.focus();
      vi.advanceTimersByTime(100);
    });
    expect(top).toHaveBeenCalled();
    cleanup();
    top.mockClear();
    vi.stubGlobal('document', undefined);
    expect(() => vi.runAllTimers()).not.toThrow();
    expect(top).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

// Joe, 2026-12-29: "I thought I clicked replay on a lesson but I think it did the next lesson."
it('replay opens the lesson just finished, whichever it is and however many stars it got', () => {
  for (const id of ORDER)
    for (const stars of [1, 2, 3]) {
      const before = upTo(id).filter((e) => e.type !== 'lessonDone' || e.lesson !== id);
      const ctl = new Controller(new ProgressStore(new MemoryStorage(), [...before, { type: 'lessonDone', t: T, lesson: id, stars }]), seeded(3), () => T);
      ctl.act({ type: 'les', id });
      const first = ctl.run;
      expect(first!.id).toBe(id);
      ctl.scr = 'done';
      ctl.act({ type: 'retake' });
      expect(ctl.run).not.toBe(first);
      expect([ctl.scr, ctl.run!.id]).toEqual(['les', id]);
    }
});

// Found checking that: the end screen's buttons sit where the last answer's → was.
describe("a double tap on the last answer's →", () => {
  const finish = async (id: string) => {
    const ctl = await app(upTo(id));
    ract(() => ctl.act({ type: 'les', id }));
    ctl.run!.steps = [typeStep('moku'), typeStep('kili')];
    ctl.run!.i = 0;
    for (const value of ['moku', 'x']) {
      ract(() => ctl.act({ type: 'answer', kind: 'chk', value }));
      // The missed word would come back: this is the last one.
      ctl.run!.steps = ctl.run!.steps.slice(0, 2);
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    return ctl;
  };
  for (const id of ['li', 'test-4'])
    for (const sel of ['.act .btn[aria-label=next]', '.act .retk', '.grpb'])
      it(`leaves the end screen up: ${id} ${sel}`, async () => {
        const ctl = await finish(id);
        const run = ctl.run;
        const b = document.querySelector<HTMLElement>(sel)!;
        fireEvent.click(b);
        expect(ctl.scr).toBe('done');
        expect(ctl.run).toBe(run);
        tapSettled(b);
        expect(ctl.scr).toBe(sel.includes('next') ? 'path' : 'les');
      });
  it("nor does a double tap on replay skip the lesson's first card", async () => {
    const ctl = await app(upTo('li'));
    ract(() => ctl.act({ type: 'les', id: 'li' }));
    expect(ctl.run!.step!.t).toBe('learn');
    const b = () => document.querySelector<HTMLElement>('.act .btn')!;
    fireEvent.click(b());
    expect(ctl.run!.i).toBe(0);
    tapSettled(b());
    expect(ctl.run!.i).toBe(1);
  });
});
