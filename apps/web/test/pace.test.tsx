// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ORDER, seeded, type ProgressEvent, type Step } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

vi.mock('../src/speech', () => ({
  say: vi.fn(), stopSpeaking: vi.fn(), canSpeak: () => true, holdAudio: vi.fn(), readyAudio: vi.fn(), restAudio: vi.fn(), wakeAudio: vi.fn(),
}));

let at = 0;
const wait = (ms: number) => (at += ms);
const TYPE = (re?: true): Step => ({ t: 'type', sc: [{ k: 'kili' }], q: '_', a: 'kili', ...(re ? { re } : {}) });
const PICK: Step = { t: 'pick', k: 'kili', o: ['kili', 'telo', 'suno'] };
const END: Step = { t: 'pick', k: 'telo', o: ['kili', 'telo', 'suno'] };

/** A lesson that asks these, with the first just gone on screen. */
const ask = async (...steps: Step[]) => {
  const ctl = new Controller(await ProgressStore.open(new MemoryStorage([{ type: 'onboarded', t: 1 }])), seeded(1), () => at);
  render(<App ctl={ctl} />);
  act(() => ctl.act({ type: 'les', id: ORDER[0] }));
  act(() => {
    ctl.run!.steps = [...steps, END];
    ctl.run!.i = 0;
    ctl.refresh();
  });
  return ctl;
};
const box = () => document.querySelector<HTMLInputElement>('#ans')!;
const type = (v: string) => fireEvent.change(box(), { target: { value: v } });
const check = () => fireEvent.submit(box().closest('form')!);
const last = (ctl: Controller) => ctl.store.events.at(-1) as Extract<ProgressEvent, { type: 'answer' }>;

Element.prototype.scrollTo = () => {};
beforeEach(() => {
  at = Date.UTC(2026, 11, 29);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('thinking time', () => {
  it('is up to the first letter, so slow typing does not count', async () => {
    const ctl = await ask(TYPE());
    wait(1500);
    type('k');
    wait(8000);
    type('kili');
    check();
    expect(last(ctl)).toMatchObject({ ok: true, ms: 1500 });
  });
  it('goes on when the first letters are all taken back', async () => {
    const ctl = await ask(TYPE());
    wait(1000);
    type('t');
    type('');
    wait(4000);
    type('kili');
    check();
    expect(last(ctl).ms).toBe(5000);
  });
  it('is up to the tap for a picture, and up to the first block for a sentence', async () => {
    const ctl = await ask(PICK, { t: 'build', s: 'kili li pona', tiles: ['pona', 'kili', 'li'] });
    wait(1200);
    act(() => ctl.act({ type: 'answer', kind: 'opt', value: 'kili' }));
    expect(last(ctl).ms).toBe(1200);
    // Reading the answer isn't thinking about the next question.
    wait(9000);
    act(() => ctl.act({ type: 'go' }));
    wait(700);
    for (const i of [1, 2, 0]) {
      act(() => ctl.act({ type: 'tile', i }));
      wait(2000);
    }
    act(() => ctl.act({ type: 'answer', kind: 'chk' }));
    expect(last(ctl)).toMatchObject({ step: 'build', ok: true, ms: 700 });
  });
  it.each([
    ['the app was left', () => fireEvent(document, new Event('visibilitychange'))],
    ['another window was used', () => fireEvent(window, new Event('blur'))],
  ])('is not kept when %s before answering', async (_, leave) => {
    const ctl = await ask(TYPE());
    wait(1000);
    leave();
    wait(5000);
    type('kili');
    check();
    expect(last(ctl)).toMatchObject({ ok: true });
    expect(last(ctl)).not.toHaveProperty('ms');
  });
  it('is not kept when the lesson was left, settings were opened, or ↻ was tapped', async () => {
    for (const [out, back] of [['path', 'les'], ['notes', 'notes'], ['ask', 'carryOn']] as const) {
      const ctl = await ask(TYPE());
      ctl.run!.asked = true;
      wait(1000);
      act(() => ctl.act({ type: out }));
      wait(5000);
      act(() => ctl.act(back === 'les' ? { type: 'les', id: ORDER[0] } : { type: back }));
      wait(1000);
      type('kili');
      check();
      expect(last(ctl), out).toMatchObject({ type: 'answer', ok: true });
      expect(last(ctl), out).not.toHaveProperty('ms');
      cleanup();
    }
  });
  it('is not kept for a question that came up with settings open beside it (code review)', async () => {
    const ctl = await ask(PICK, TYPE());
    act(() => ctl.act({ type: 'answer', kind: 'opt', value: 'kili' }));
    act(() => ctl.act({ type: 'notes' }));
    act(() => ctl.act({ type: 'go' }));
    wait(9000);
    act(() => ctl.act({ type: 'notes' }));
    wait(1000);
    type('kili');
    check();
    expect(last(ctl)).toMatchObject({ step: 'type', ok: true });
    expect(last(ctl)).not.toHaveProperty('ms');
  });
  it('is not kept for a question asked again after a miss, nor one only heard', async () => {
    const ctl = await ask(TYPE(true), { t: 'pickS', s: 'kili li pona', o: ['kili li pona', 'jan li moku'], ear: true });
    wait(1000);
    type('kili');
    check();
    expect(last(ctl)).not.toHaveProperty('ms');
    act(() => ctl.act({ type: 'go' }));
    wait(1000);
    act(() => ctl.act({ type: 'answer', kind: 'opt', value: 'kili li pona' }));
    expect(last(ctl)).toMatchObject({ ear: true });
    expect(last(ctl)).not.toHaveProperty('ms');
  });
});
