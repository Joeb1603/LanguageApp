// @vitest-environment jsdom
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ORDER, PLACED, currentLesson, isProgressEvent, replay, seeded } from '@toki/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollTo = vi.fn() as never;
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as never;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Storage that says it keeps things, as a phone's does. */
class Saved extends MemoryStorage {
  override readonly kind = 'indexeddb' as never;
}
const start = async (storage: MemoryStorage = new Saved()) => {
  const store = await ProgressStore.open(storage);
  const ctl = new Controller(store, seeded(3));
  ctl.act({ type: 'tourDone', then: 'test' });
  return { store, ctl };
};
/** Opens the app again on what was saved. */
const reopen = (store: ProgressStore) => new Controller(new ProgressStore(new MemoryStorage(), [...store.events]), seeded(4));

const right = (ctl: Controller) => {
  const st = ctl.run!.step!;
  if (st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
  else if (st.t === 'typeS') ctl.act({ type: 'answer', kind: 'chk', value: st.s });
  else if (st.t === 'pick' || st.t === 'pickS') ctl.act({ type: 'answer', kind: 'opt', value: st.t === 'pick' ? st.k : st.s });
  else if (st.t === 'build') {
    const used = new Set<number>();
    for (const w of st.s.split(' ')) {
      const i = st.tiles.findIndex((x, n) => x === w && !used.has(n));
      used.add(i);
      ctl.act({ type: 'tile', i });
    }
    ctl.act({ type: 'answer', kind: 'chk' });
  }
  ctl.act({ type: 'go' });
};
/** Gets every question of the unit on screen right. */
const pass = (ctl: Controller) => {
  if (ctl.scr === 'mile') ctl.act({ type: 'placeOn' });
  const run = ctl.run;
  for (let g = 0; ctl.scr === 'les' && ctl.run === run && g < 100; g++) right(ctl);
};

// Joe, 2026-12-24: "save progress in placement quiz", which could be 148 questions long and kept nothing if closed.
describe('the placement quiz saves each unit passed', () => {
  it('closing the app part way picks up at the next unit', async () => {
    const { store, ctl } = await start();
    pass(ctl);
    pass(ctl);
    expect(ctl.scr).toBe('mile');
    // Part way into the third unit, then the app is closed.
    ctl.act({ type: 'placeOn' });
    right(ctl);
    expect(store.events.every(isProgressEvent)).toBe(true);
    const again = reopen(store);
    expect(again.scr).toBe('mile');
    expect(again.justPassed).toBeNull();
    expect(again.placeRes).toEqual({ [PLACED[0]]: true, [PLACED[1]]: true });
    again.act({ type: 'placeOn' });
    expect(again.run!.place).toBe(PLACED[2]);
  });

  // Joe, 2026-12-24: "the cross works, I was just worried clicking it would make me lose my progress".
  const tap = (name: string) => {
    vi.setSystemTime(Date.now() + 1000);
    fireEvent.click(screen.getByText(name));
  };
  const FINISH = 'Finish placement quiz here';
  const ON = 'Carry on with the quiz';
  it("✕ says what's saved, and carrying on goes back to the same question", async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { ctl } = await start();
    render(<App ctl={ctl} />);
    // On the first unit too, with nothing passed yet.
    ract(() => right(ctl));
    const at = ctl.run!.step;
    fireEvent.click(screen.getByLabelText('weka'));
    expect(ctl.scr).toBe('mile');
    expect(document.querySelector('.msaved')!.textContent).toMatch(/Nothing is saved until you pass a unit.*first lesson/);
    expect(document.querySelector('.conf')).toBeNull();
    // A stray second tap where ✕ was does nothing: there's no ✕ here.
    expect(screen.queryByLabelText('weka')).toBeNull();
    tap(ON);
    expect(ctl.run!.step).toBe(at);
    ract(() => pass(ctl));
    expect(document.querySelector('.msaved')!.textContent).toBe("The unit you've passed is saved.");
    ract(() => pass(ctl));
    tap(ON);
    ract(() => right(ctl));
    const later = ctl.run!.step;
    fireEvent.click(screen.getByLabelText('weka'));
    expect(document.querySelector('.msaved')!.textContent).toBe("The 2 units you've passed are saved. If you close the app, you'll start this unit again.");
    tap(ON);
    expect(ctl.run!.step).toBe(later);
  });
  it('finishing there keeps the units passed and starts the path at the next', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { store, ctl } = await start();
    render(<App ctl={ctl} />);
    ract(() => pass(ctl));
    // It comes up where the last answer's → was: not until it's been seen.
    fireEvent.click(screen.getByText(FINISH));
    expect(ctl.scr).toBe('mile');
    tap(ON);
    ract(() => right(ctl));
    fireEvent.click(screen.getByLabelText('weka'));
    tap(FINISH);
    expect(ctl.scr).toBe('res');
    expect(ctl.placeRes).toEqual({ [PLACED[0]]: true });
    ract(() => ctl.act({ type: 'path' }));
    expect(ctl.scr).toBe('path');
    expect(currentLesson(replay(store.events))).toBe('o-open');
    expect(reopen(store).scr).toBe('path');
  });
  it('finishing on the first unit starts the path from its first lesson', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { store, ctl } = await start();
    render(<App ctl={ctl} />);
    fireEvent.click(screen.getByLabelText('weka'));
    tap(FINISH);
    expect(ctl.scr).toBe('path');
    expect(currentLesson(replay(store.events))).toBe(ORDER[0]);
    expect(reopen(store).scr).toBe('path');
  });
  // Review, 2026-12-24, both.
  it('✕ on the last answer of a passed unit still counts the unit', async () => {
    const { store, ctl } = await start();
    while (ctl.run!.i < ctl.run!.steps.length - 1) right(ctl);
    const st = ctl.run!.step!;
    ctl.act({ type: 'answer', kind: 'chk', value: st.t === 'type' ? st.a : st.t === 'typeS' ? st.s : '' });
    ctl.act({ type: 'path' });
    expect(ctl.scr).toBe('mile');
    ctl.act({ type: 'placeEnd' });
    expect(ctl.placeRes[PLACED[0]]).toBe(true);
    expect(store.events.some((e) => e.type === 'unitPassed')).toBe(true);
  });
  it("never says units are saved when they aren't", async () => {
    const { ctl } = await start(new MemoryStorage());
    pass(ctl);
    render(<App ctl={ctl} />);
    expect(document.querySelector('.msaved')!.textContent).toMatch(/isn't being saved/);
  });
  it('a second tap on Finish never skips the results', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { ctl } = await start();
    pass(ctl);
    render(<App ctl={ctl} />);
    tap(FINISH);
    const go = document.querySelector('.act .btn')!;
    fireEvent.click(go);
    expect(ctl.scr).toBe('res');
    vi.setSystemTime(Date.now() + 1000);
    fireEvent.click(go);
    expect(ctl.scr).toBe('path');
  });
  it('one word of a sentence shows places for the rest, until more is typed', async () => {
    const { ctl } = await start();
    while (ctl.run!.step!.t !== 'typeS') {
      right(ctl);
      if (ctl.scr === 'mile') ctl.act({ type: 'placeOn' });
    }
    render(<App ctl={ctl} />);
    const box = () => document.querySelector('input')!;
    const word = (ctl.run!.step as { s: string }).s.split(' ')[0];
    fireEvent.change(box(), { target: { value: word } });
    expect(document.querySelector('.togo')).toBeNull();
    box().blur();
    fireEvent.submit(document.querySelector('form.tf')!);
    expect(ctl.run!.fb).toBeNull();
    expect(document.querySelectorAll('.inw .togo i')).toHaveLength(2);
    expect(box().value).toBe(word);
    // The keyboard stays up.
    expect(document.activeElement).toBe(box());
    fireEvent.change(box(), { target: { value: `${word} l` } });
    expect(document.querySelector('.togo')).toBeNull();
  });
  it('✕ and carrying on keeps what was typed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { ctl } = await start();
    render(<App ctl={ctl} />);
    fireEvent.change(document.querySelector('input')!, { target: { value: 'so' } });
    fireEvent.click(screen.getByLabelText('weka'));
    tap(ON);
    expect(document.querySelector('input')!.value).toBe('so');
    // ✓ is where Carry on was: a second tap there doesn't check a half-typed answer (pitfall 75).
    fireEvent.submit(document.querySelector('form.tf')!);
    expect(ctl.run!.fb).toBeNull();
    vi.setSystemTime(Date.now() + 1000);
    fireEvent.submit(document.querySelector('form.tf')!);
    expect(ctl.run!.fb).not.toBeNull();
    ract(() => ctl.act({ type: 'go' }));
    ract(() => right(ctl));
    expect(document.querySelector('input')!.value).toBe('');
  });
  it('the unit you stop at is where you start, not a failed one', async () => {
    const { ctl } = await start();
    pass(ctl);
    ctl.act({ type: 'placeEnd' });
    render(<App ctl={ctl} />);
    expect(document.querySelector('.urow.rd')).toBeNull();
    expect(document.querySelectorAll('.urow.nx')).toHaveLength(1);
  });
  it('starting again part way through starts from the first unit', async () => {
    const { ctl } = await start();
    pass(ctl);
    pass(ctl);
    ctl.act({ type: 'test' });
    const run = ctl.run;
    ctl.act({ type: 'path' });
    expect(ctl.placeNext).toBe(PLACED[0]);
    ctl.act({ type: 'placeOn' });
    expect(ctl.run).toBe(run);
  });
  it("a unit with no test that's already done isn't shown as where you start", async () => {
    const { store, ctl } = await start();
    pass(ctl);
    ctl.act({ type: 'placeEnd' });
    store.append(ORDER.slice(0, 12).map((id) => ({ type: 'lessonDone', t: 1, lesson: id }) as const));
    render(<App ctl={ctl} />);
    // Shown as done, so the numbers don't jump from 1 to 3, and the first unit not done yet is where you start.
    const rows = [...document.querySelectorAll('.urow')];
    expect(rows.map((x) => x.querySelector('.un')!.textContent)).toEqual(rows.map((_, i) => String(i + 1)));
    expect(rows.length).toBeGreaterThan(2);
    expect(rows.map((x) => x.classList.contains('nx'))).toEqual(rows.map((_, i) => i === rows.length - 1));
  });
  it('taken again from Settings, it says the rest of the progress is safe', async () => {
    const { ctl } = await start();
    ctl.act({ type: 'path' });
    ctl.act({ type: 'placeEnd' });
    ctl.act({ type: 'test' });
    ctl.act({ type: 'path' });
    render(<App ctl={ctl} />);
    expect(document.querySelector('.msaved')!.textContent).toMatch(/rest of your progress is safe/);
  });
  // Review, 2026-12-24: finishing a retake showed a unit passed long ago with a red cross and a lock.
  it('finishing a quiz taken again never shows a unit passed before as failed', async () => {
    const { ctl } = await start();
    pass(ctl);
    pass(ctl);
    ctl.act({ type: 'placeEnd' });
    expect(ctl.placeRes).toEqual({ [PLACED[0]]: true, [PLACED[1]]: true });
    ctl.act({ type: 'path' });
    ctl.act({ type: 'test' });
    pass(ctl);
    ctl.act({ type: 'placeEnd' });
    expect(ctl.scr).toBe('res');
    expect(ctl.placeRes).toEqual({ [PLACED[0]]: true });
  });

  it('failing a unit, or passing them all, ends it', async () => {
    const a = await start();
    pass(a.ctl);
    a.ctl.act({ type: 'placeOn' });
    for (let g = 0; a.ctl.scr === 'les' && g < 100; g++) {
      a.ctl.act({ type: 'answer', kind: 'idk' });
      a.ctl.act({ type: 'go' });
    }
    expect(a.ctl.scr).toBe('res');
    expect(reopen(a.store).scr).toBe('path');

    const b = await start();
    for (const j of PLACED) {
      pass(b.ctl);
      expect(b.ctl.placeRes[j]).toBe(true);
    }
    expect(b.ctl.scr).toBe('res');
    expect(b.ctl.p.placing).toBeNull();
    expect(reopen(b.store).scr).toBe('path');
  });
});

// Joe, 2026-12-24: "make it more obvious to the user that they are going through each unit", with a celebration.
describe('which unit the placement quiz is on', () => {
  it('has a part of the bar per unit, and celebrates each one passed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { store, ctl } = await start();
    render(<App ctl={ctl} />);
    const segs = () => [...document.querySelectorAll('.segs>span')].map((x) => x.className);
    expect(segs()).toEqual(['cu', ...PLACED.slice(1).map(() => '')]);
    expect(document.querySelector('.plu .pic')).toBeTruthy();

    ract(() => pass(ctl));
    expect(document.querySelector('.mcount')!.textContent).toBe(`1 / ${PLACED.length}`);
    expect(document.querySelectorAll('.mgrid>span')).toHaveLength(PLACED.length);
    expect(document.querySelector('.conf')).toBeTruthy();
    // Words the quiz showed you know aren't news.
    expect(document.querySelector('.nbdg')).toBeNull();

    // It comes up where the last answer's → was: a double tap mustn't skip it.
    const next = () => screen.getByText('Carry on with the quiz');
    fireEvent.click(next());
    expect(ctl.scr).toBe('mile');
    vi.setSystemTime(Date.now() + 1000);
    fireEvent.click(next());
    expect(segs().slice(0, 3)).toEqual(['dn', 'cu', '']);
    cleanup();

    // Picking it up again isn't a pass: no confetti.
    render(<App ctl={reopen(store)} />);
    expect(document.querySelector('.mgrid .cu')).toBeTruthy();
    expect(document.querySelector('.conf')).toBeNull();
  });

  // Review, 2026-12-24: the badge squashed the unit's name over the counter.
  it('has no ✨ sin! badge during the quiz', async () => {
    const { ctl } = await start();
    render(<App ctl={ctl} />);
    for (let g = 0; ctl.scr !== 'res' && g < 60; g++) {
      if (ctl.scr === 'mile') ract(() => ctl.act({ type: 'placeOn' }));
      ract(() => right(ctl));
      expect(document.querySelector('.nbdg')).toBeNull();
    }
  });
});

// Review, 2026-12-24: back on the screen between units ended the quiz, which couldn't be picked up again.
it("Android's back button never ends the quiz", async () => {
  vi.resetModules();
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Android');
  const { App: AndroidApp } = await import('../src/App');
  const { ctl } = await start();
  pass(ctl);
  ctl.act({ type: 'placeOn' });
  const push = vi.spyOn(history, 'pushState');
  render(<AndroidApp ctl={ctl} />);
  expect(push).toHaveBeenCalledOnce();
  ract(() => void window.dispatchEvent(new PopStateEvent('popstate')));
  expect(ctl.scr).toBe('mile');
  // No entry of ours is left, so the next press leaves the app.
  expect(push).toHaveBeenCalledOnce();
  expect(ctl.p.placing).toBe(PLACED[1]);
  vi.restoreAllMocks();
});
