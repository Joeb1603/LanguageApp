// @vitest-environment jsdom
// Listening questions (Joe, 2026-12-29): a sentence is only heard, and you pick its picture or type it.
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { EAR_MIN, LESSONS, MIX_ID, ORDER, UNITS, lesson, lessonWords, nearMisses, sceneOf, seeded, type ProgressEvent, type Step } from '@toki/core';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '../src/art/Art';
import { App } from '../src/App';
import { Controller, QUIET_MS } from '../src/controller';
import { say } from '../src/speech';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { AppContext } from '../src/ui/context';
import { ListenStep } from '../src/ui/Tour';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn(), holdAudio: vi.fn() }));

beforeAll(() => {
  Element.prototype.scrollTo ??= () => undefined;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener: () => undefined, removeEventListener: () => undefined })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.mocked(say).mockClear();
});

let at = Date.UTC(2026, 11, 29);
/** Someone past the first units, who knows their words well: shuffle asks them sentences by ear. */
const knows = (): ProgressEvent[] => [
  ...[0, 1, 2, 3, 4, 5].map((unit): ProgressEvent => ({ type: 'unitPassed', t: at, unit, stars: {}, ls: UNITS[unit].ls })),
  ...[0, 1, 2, 3, 4, 5].flatMap((u) => UNITS[u].ls.flatMap((id) => lessonWords(lesson(id)))).flatMap((w) => [1, 2].map((): ProgressEvent => ({ type: 'answer', t: at, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w }))),
  ...['jan li moku', 'jan li pona', 'jan li moku e kili'].map((s): ProgressEvent => ({ type: 'answer', t: at, lesson: 'x', step: 'build', word: null, ok: true, typed: false, expected: s, given: s })),
];
const open = async (opts = {}) => {
  const store = await ProgressStore.open(new MemoryStorage([{ type: 'onboarded', t: 1 }, ...knows()]));
  const ctl = new Controller(store, seeded(1), () => at, opts);
  render(<App ctl={ctl} />);
  return ctl;
};
/** The lesson on screen, at this question. */
const ask = async (st: Step, id = MIX_ID) => {
  const ctl = await open();
  act(() => ctl.act({ type: 'les', id }));
  act(() => {
    ctl.run!.steps = [st, { t: 'pickS', s: 'jan li lape', o: ['jan li lape', 'jan li moku'], ear: true }];
    ctl.run!.i = 0;
    ctl.refresh();
  });
  return ctl;
};
const q = (s: string) => document.querySelector<HTMLElement>(s)!;
const PICK: Step = { t: 'pickS', s: 'kili li pona', o: ['kili li pona', 'jan li moku', 'jan li lape'], ear: true };
/** What's said in words on screen, buttons' names for screen readers aside. */
const shown = () => q('#app .body').textContent;
const heardLast = () => vi.mocked(say).mock.calls.at(-1)?.[0];
const ears = (ctl: Controller) => ctl.run!.steps.filter((s) => 'ear' in s).length;

describe('listening questions', () => {
  it('a sentence to pick is read out, never written, until it is answered; the tortoise says it slowly', async () => {
    const ctl = await ask({ ...PICK });
    expect(heardLast()).toBe('kili li pona');
    expect(shown()).not.toMatch(/kili|KEE/);
    vi.mocked(say).mockClear();
    fireEvent.click(q('.earq .spk'));
    expect(heardLast()).toBe('kili li pona');
    expect(vi.mocked(say).mock.calls.at(-1)?.[3]).toBeFalsy();
    fireEvent.click(q('.earq .slow'));
    expect(vi.mocked(say).mock.calls.at(-1)).toEqual(['kili li pona', false, undefined, true]);
    act(() => ctl.act({ type: 'answer', kind: 'opt', value: 'kili li pona' }));
    expect(q('.earq')).toBeNull();
    expect(q('.body .big').textContent).toContain('kili');
  });
  it('a sentence to type is heard too, and shows no picture until the answer', async () => {
    await ask({ t: 'pickS', s: 'jan li moku', o: ['jan li moku', 'kili li pona'], ear: true });
    expect(heardLast()).toBe('jan li moku');
    expect(shown()).not.toMatch(/moku/);
    cleanup();
    const ctl = await ask({ t: 'typeS', s: 'jan li moku', ear: true });
    expect(heardLast()).toBe('jan li moku');
    expect(q('.body > .earc .spk')).toBeTruthy();
    expect(q('.body > .earc .slow')).toBeTruthy();
    expect(q('.body > .card .pic, .body > .card .vg, .body > .card .scene, .swp')).toBeNull();
    expect(document.activeElement?.id).toBe('ans');
    // Back to the answer box, so the keyboard stays up.
    act(() => (document.activeElement as HTMLElement).blur());
    fireEvent.click(q('.earq .slow'));
    expect(document.activeElement?.id).toBe('ans');
    act(() => ctl.act({ type: 'answer', kind: 'chk', value: 'jan li moku' }));
    expect(q('.sheet.ok')).toBeTruthy();
    expect(q('.body > .card .pic, .body > .card .vg, .body > .card .scene')).toBeTruthy();
  });
  it("can't listen now: the question shows its word, nothing is marked, and lessons ask none for an hour", async () => {
    const ctl = await ask({ ...PICK });
    const said = vi.mocked(say).mock.calls.length;
    fireEvent.click(q('.noear'));
    expect(q('.earq')).toBeNull();
    expect(q('.body .big').textContent).toContain('kili');
    expect([ctl.run!.fb, ctl.run!.i, ctl.run!.nmiss, ears(ctl)]).toEqual([null, 0, 0, 0]);
    // It isn't read out again.
    expect(vi.mocked(say).mock.calls.length).toBe(said);
    // Not even after the page is reloaded.
    const again = await open();
    act(() => again.act({ type: 'les', id: MIX_ID }));
    expect(ears(again)).toBe(0);
    at += QUIET_MS - 1000;
    act(() => ctl.act({ type: 'retake' }));
    expect(ears(ctl)).toBe(0);
    at += 2000;
    act(() => ctl.act({ type: 'retake' }));
    expect(ears(ctl)).toBeGreaterThan(0);
  });
  it('typed by ear, what was typed stays, and so does the keyboard, when the picture is shown instead', async () => {
    await ask({ t: 'typeS', s: 'jan li moku', ear: true });
    fireEvent.change(q('#ans'), { target: { value: 'jan li' } });
    fireEvent.click(q('.noear'));
    expect(q('.earc')).toBeNull();
    expect(q('.body > .card .scene, .body > .card .pic')).toBeTruthy();
    expect((q('#ans') as HTMLInputElement).value).toBe('jan li');
    expect(document.activeElement?.id).toBe('ans');
  });
  it('muting part way shows the words too, and turning sound back on lets the next lesson ask them again', async () => {
    const ctl = await ask({ ...PICK });
    act(() => ctl.act({ type: 'mute' }));
    expect(q('.earq')).toBeNull();
    act(() => ctl.act({ type: 'retake' }));
    expect(ears(ctl)).toBe(0);
    act(() => ctl.act({ type: 'quiet' }));
    act(() => ctl.act({ type: 'mute' }));
    act(() => ctl.act({ type: 'retake' }));
    expect(ears(ctl)).toBeGreaterThan(0);
  });
  it('a lesson left part way and opened again with the sound off shows its words', async () => {
    const ctl = await ask({ ...PICK }, ORDER[1]);
    act(() => ctl.act({ type: 'path' }));
    act(() => ctl.act({ type: 'mute' }));
    act(() => ctl.act({ type: 'les', id: ORDER[1] }));
    expect(q('.body .big').textContent).toContain('kili');
  });
  it('a device that plays no sound is never asked one', async () => {
    const ctl = await open({ canHear: false });
    act(() => ctl.act({ type: 'les', id: MIX_ID }));
    expect(ears(ctl)).toBe(0);
  });
  it("the tour's page plays its sentence, and the crossed-out ear shows it", async () => {
    const ctl = await open();
    cleanup();
    vi.useFakeTimers();
    vi.mocked(say).mockClear();
    render(<AppContext.Provider value={ctl}><ListenStep done={() => undefined} ok={false} /></AppContext.Provider>);
    vi.runAllTimers();
    vi.useRealTimers();
    expect(heardLast()).toBe('jan li moku e kili');
    expect(q('.tpick .big').textContent).toBe('');
    fireEvent.click(q('.noear'));
    expect(q('.tpick .big').textContent).toContain('moku');
  });
});

describe('the wrong pictures of a sentence that is only heard', () => {
  // They're sentences no lesson has, so nothing else checks that they can be drawn.
  it('can all be drawn, whatever their pictures, and none looks like the right one', () => {
    const all = [...new Set([...LESSONS.values()].flatMap((l) => l.s ?? []))].filter((s) => s.split(' ').length >= EAR_MIN);
    const draw = (s: string, v: number) => renderToStaticMarkup(<Scene items={sceneOf(s)} v={v} />);
    let n = 0;
    for (const s of all)
      for (const v of [0, 1]) {
        const right = draw(s, v);
        for (const x of nearMisses(s)) {
          const wrong = draw(x.s, v);
          expect(wrong, x.s).not.toBe(right);
          expect(wrong, x.s).not.toMatch(/undefined|NaN|<svg[^>]*><\/svg>/);
          n++;
        }
      }
    expect(n).toBeGreaterThan(1000);
  });
});
