// @vitest-environment jsdom
// Listening questions (Joe, 2026-12-29): a word or sentence is only heard, and you pick its picture or type it.
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ORDER, seeded, type Step } from '@toki/core';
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
const open = async (opts = {}) => {
  const store = await ProgressStore.open(new MemoryStorage([{ type: 'onboarded', t: 1 }]));
  const ctl = new Controller(store, seeded(1), () => at, opts);
  render(<App ctl={ctl} />);
  return ctl;
};
/** The lesson on screen, at this question. */
const ask = async (st: Step, opts = {}) => {
  const ctl = await open(opts);
  act(() => ctl.act({ type: 'les', id: ORDER[1] }));
  act(() => {
    ctl.run!.steps = [st, { t: 'pick', k: 'moku', o: ['moku', 'telo'], ear: true }];
    ctl.run!.i = 0;
    ctl.refresh();
  });
  return ctl;
};
const q = (s: string) => document.querySelector<HTMLElement>(s)!;
/** What's said in words on screen, buttons' names for screen readers aside. */
const shown = () => q('#app .body').textContent;
const heardLast = () => vi.mocked(say).mock.calls.at(-1)?.[0];
const ears = (ctl: Controller) => ctl.run!.steps.filter((s) => 'ear' in s).length;

describe('listening questions', () => {
  it('a word to pick is read out, never written, until it is answered', async () => {
    const ctl = await ask({ t: 'pick', k: 'kili', o: ['kili', 'telo', 'tomo'], ear: true });
    expect(heardLast()).toBe('kili');
    expect(shown()).not.toMatch(/kili|KEE/);
    vi.mocked(say).mockClear();
    fireEvent.click(q('.earq .spk'));
    expect(heardLast()).toBe('kili');
    act(() => ctl.act({ type: 'answer', kind: 'opt', value: 'kili' }));
    expect(q('.earq')).toBeNull();
    expect(q('.body .big').textContent).toContain('kili');
  });
  it('a sentence to pick, and ones to type, are heard too, and typing shows no picture until the answer', async () => {
    await ask({ t: 'pickS', s: 'jan li moku', o: ['jan li moku', 'kili li pona'], ear: true });
    expect(heardLast()).toBe('jan li moku');
    expect(shown()).not.toMatch(/moku/);
    for (const st of [{ t: 'type', sc: [{ k: 'kili' }], q: '_', a: 'kili', ear: true }, { t: 'typeS', s: 'jan li moku', ear: true }] as Step[]) {
      cleanup();
      vi.mocked(say).mockClear();
      const ctl = await ask(st);
      const a = st.t === 'type' ? 'kili' : 'jan li moku';
      expect(heardLast()).toBe(a);
      expect(q('.body > .earc .spk')).toBeTruthy();
      expect(q('.body > .card .pic, .body > .card .vg, .body > .card .scene, .swp')).toBeNull();
      expect(document.activeElement?.id).toBe('ans');
      act(() => ctl.act({ type: 'answer', kind: 'chk', value: a }));
      expect(q('.sheet.ok')).toBeTruthy();
      expect(q('.body > .card .pic, .body > .card .vg, .body > .card .scene')).toBeTruthy();
    }
  });
  it("can't listen now: the question shows its word, nothing is marked, and lessons ask none for an hour", async () => {
    const ctl = await ask({ t: 'pick', k: 'kili', o: ['kili', 'telo', 'tomo'], ear: true });
    const said = vi.mocked(say).mock.calls.length;
    fireEvent.click(q('.noear'));
    expect(q('.earq')).toBeNull();
    expect(q('.body .big').textContent).toContain('kili');
    expect([ctl.run!.fb, ctl.run!.i, ctl.run!.nmiss, ears(ctl)]).toEqual([null, 0, 0, 0]);
    // It isn't read out again.
    expect(vi.mocked(say).mock.calls.length).toBe(said);
    // Not even after the page is reloaded.
    const again = await open();
    act(() => again.act({ type: 'les', id: ORDER[1] }));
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
    const ctl = await ask({ t: 'pick', k: 'kili', o: ['kili', 'telo', 'tomo'], ear: true });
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
    const ctl = await ask({ t: 'pick', k: 'kili', o: ['kili', 'telo', 'tomo'], ear: true });
    act(() => ctl.act({ type: 'path' }));
    act(() => ctl.act({ type: 'mute' }));
    act(() => ctl.act({ type: 'les', id: ORDER[1] }));
    expect(q('.body .big').textContent).toContain('kili');
  });
  it('a device that plays no sound is never asked one', async () => {
    const ctl = await open({ canHear: false });
    act(() => ctl.act({ type: 'les', id: ORDER[1] }));
    expect(ears(ctl)).toBe(0);
  });
  it("the tour's page plays its word, and the crossed-out ear shows it", async () => {
    const ctl = await open();
    cleanup();
    vi.useFakeTimers();
    vi.mocked(say).mockClear();
    render(<AppContext.Provider value={ctl}><ListenStep done={() => undefined} ok={false} /></AppContext.Provider>);
    vi.runAllTimers();
    vi.useRealTimers();
    expect(heardLast()).toBe('telo');
    expect(q('.tpick .big').textContent).toBe('');
    fireEvent.click(q('.noear'));
    expect(q('.tpick .big').textContent).toContain('telo');
  });
});
