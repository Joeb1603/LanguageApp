// @vitest-environment jsdom
import { act as ract, cleanup, fireEvent, render } from '@testing-library/react';
import { PLACED, currentLesson, isProgressEvent, replay, seeded } from '@toki/core';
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

const start = async () => {
  const store = await ProgressStore.open(new MemoryStorage());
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

  it('✕ shows how far it got, with the way on; ✕ again ends the quiz and keeps the units', async () => {
    const { store, ctl } = await start();
    pass(ctl);
    ctl.act({ type: 'placeOn' });
    ctl.act({ type: 'path' });
    expect(ctl.scr).toBe('mile');
    ctl.act({ type: 'placeOn' });
    expect(ctl.run!.place).toBe(PLACED[1]);
    ctl.act({ type: 'path' });
    ctl.act({ type: 'path' });
    expect(ctl.scr).toBe('path');
    expect(currentLesson(replay(store.events))).toBe('o-open');
    expect(reopen(store).scr).toBe('path');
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
    const next = () => document.querySelector<HTMLElement>('.act .btn')!;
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
