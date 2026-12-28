// @vitest-environment jsdom
// Swiping through pictures with a thumb (Joe, 2026-12-27: "you don't get high enough for a 'clean' swipe").
import { readFileSync } from 'node:fs';
import { act as ract, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { seeded, type Step } from '@toki/core';
import { App } from '../src/App';
import { altCount } from '../src/art/Art';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn(), holdAudio: vi.fn() }));

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const at = (s = '.pbr') => Number($(s).dataset.v);
const LEARN = { t: 'learn', k: 'suno' } as Step;
const TYPE = { t: 'type', q: '_', a: 'suno', sc: [{ k: 'suno' }] } as Step;

async function question(step: Step) {
  const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(3));
  render(<App ctl={ctl} />);
  ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
  ctl.run!.steps.splice(1, 0, step);
  ract(() => ctl.act({ type: 'go' }));
  return ctl;
}

/** A finger down on `el`, through each point [x, y, ms], and up. Says whether the browser was told to leave it alone at the end. */
function swipe(el: Element, points: [number, number, number][], last: 'touchend' | 'touchcancel' = 'touchend') {
  const send = (type: string, [x, y, t]: [number, number, number]) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    const touch = { identifier: 1, clientX: x, clientY: y, target: el };
    Object.defineProperties(e, { timeStamp: { value: t }, changedTouches: { value: [touch] }, touches: { value: type === 'touchend' ? [] : [touch] } });
    ract(() => void el.dispatchEvent(e));
    return e.defaultPrevented;
  };
  send('touchstart', points[0]);
  for (const p of points.slice(1)) send('touchmove', p);
  return send(last, points[points.length - 1]);
}
const LEFT: [number, number, number][] = [[200, 500, 0], [180, 500, 60], [150, 500, 120], [120, 500, 180]];

beforeEach(() => {
  Element.prototype.scrollTo ||= function () {};
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('swiping through pictures', () => {
  it('starts anywhere on the screen, not only on the pictures', async () => {
    await question(LEARN);
    const n = altCount('suno');
    for (const [i, s] of ['.pbr', '.big', '.body', '.act', '.bar'].entries()) {
      swipe($(s), LEFT);
      expect(at(), s).toBe((i + 1) % n);
    }
  });

  it('goes both ways', async () => {
    await question(LEARN);
    swipe($('.big'), LEFT.map(([x, y, t]) => [400 - x, y, t]));
    expect(at()).toBe(altCount('suno') - 1);
  });

  it("counts a slanted one, a thumb's arc and a short flick", async () => {
    await question(LEARN);
    const n = altCount('suno');
    swipe($('.body'), [[200, 500, 0], [185, 525, 100], [165, 560, 200]]);
    expect(at()).toBe(1 % n);
    swipe($('.body'), [[200, 500, 0], [198, 485, 50], [185, 470, 100], [150, 460, 200]]);
    expect(at()).toBe(2 % n);
    swipe($('.body'), [[200, 500, 0], [194, 500, 16], [186, 501, 40]]);
    expect(at()).toBe(3 % n);
  });

  it('leaves the pictures for an up or down swipe, a slow nudge, one taken back or one the phone ended', async () => {
    await question(LEARN);
    swipe($('.body'), [[200, 500, 0], [195, 450, 60], [190, 380, 120]]);
    swipe($('.body'), [[200, 500, 0], [188, 500, 300], [185, 500, 600], [185, 500, 900]]);
    swipe($('.body'), [[200, 500, 0], [120, 500, 200], [150, 500, 240], [170, 500, 260]]);
    // Back to where it started, or a little past it.
    swipe($('.body'), [[200, 500, 0], [140, 500, 100], [170, 500, 160], [200, 500, 200]]);
    swipe($('.body'), [[200, 500, 0], [140, 500, 100], [170, 500, 160], [203, 500, 200]]);
    swipe($('.body'), LEFT, 'touchcancel');
    expect(at()).toBe(0);
    expect($('.pbr').firstElementChild!.getAttribute('style') ?? '').not.toContain('translate');
  });

  it('a page that can scroll still scrolls', async () => {
    await question(LEARN);
    const body = $('.body');
    body.style.overflowY = 'auto';
    Object.defineProperties(body, { scrollHeight: { value: 900 }, clientHeight: { value: 500 } });
    // Mostly up, then wandering sideways.
    expect(swipe(body, [[200, 500, 0], [190, 480, 50], [120, 440, 150]])).toBe(false);
    expect(at()).toBe(0);
    // Not held back while it's still too short to tell.
    const e = (y: number, x: number, type: string) => {
      const ev = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperties(ev, { changedTouches: { value: [{ identifier: 1, clientX: x, clientY: y }] }, touches: { value: [1] } });
      body.dispatchEvent(ev);
      return ev.defaultPrevented;
    };
    e(500, 200, 'touchstart');
    expect(e(491, 192, 'touchmove')).toBe(false);
    e(491, 192, 'touchcancel');
    swipe(body, LEFT);
    expect(at()).toBe(1);
  });

  it('a tap that slides on a button is still a tap, and a swipe over it never presses it', async () => {
    await question(LEARN);
    const b = $('.act .btn');
    // A word's hint opens with a tap too.
    for (const el of [b, $('.big [data-h]')]) expect(swipe(el, [[200, 500, 0], [185, 503, 60], [180, 503, 90]])).toBe(false);
    expect(at()).toBe(0);
    expect(swipe(b, LEFT)).toBe(true);
    expect(at()).toBe(1);
  });

  it('works from the answer box while it is empty, and leaves the cursor alone once something is typed', async () => {
    await question(TYPE);
    const box = $('#ans') as HTMLInputElement;
    const was = at();
    swipe(box, LEFT);
    const now = at();
    expect(now).not.toBe(was);
    box.value = 'su';
    swipe(box, LEFT);
    expect(at()).toBe(now);
    swipe($('.card.tc'), LEFT);
    expect(at()).not.toBe(now);
  });

  it("on an open hint card moves only the card's pictures", async () => {
    await question(LEARN);
    ract(() => $('.big [data-h]').click());
    swipe($('#pop b'), LEFT);
    expect(at('#pop .pbr')).toBe(1);
    expect(at('.body .pbr')).toBe(0);
    swipe($('.body'), LEFT);
    expect(at('#pop .pbr')).toBe(1);
    expect(at('.body .pbr')).toBe(1);
  });

  it('does nothing through "start again?"', async () => {
    const ctl = await question(LEARN);
    // ↻ is there once something has been answered.
    vi.spyOn(ctl, 'canRestart', 'get').mockReturnValue(true);
    ract(() => ctl.act({ type: 'ask' }));
    swipe($('.askw'), LEFT);
    swipe($('.ask h3'), LEFT);
    expect(at()).toBe(0);
  });

  it('a pen drags the pictures once, whether or not its browser sends touches too', async () => {
    await question(LEARN);
    const pen = (type: string, clientX: number) => {
      const e = new MouseEvent(type, { bubbles: true, clientX, buttons: 1 });
      Object.defineProperty(e, 'pointerType', { value: 'pen' });
      ract(() => void $('.pbr').dispatchEvent(e));
    };
    pen('pointerdown', 200);
    pen('pointermove', 140);
    pen('pointerup', 140);
    expect(at()).toBe(1);
    pen('pointerdown', 200);
    pen('pointermove', 180);
    swipe($('.pbr'), LEFT);
    pen('pointerup', 120);
    expect(at()).toBe(2 % altCount('suno'));
  });

  // Joe, 2026-12-28, with a screenshot: suli's pictures hung out of the card's side, and the rest of the card was empty.
  it('what the finger is on may go away part way, and the picture still comes to rest', async () => {
    Element.prototype.animate = function () {
      return { cancel() {} } as never;
    } as never;
    const ctl = await question(TYPE);
    const was = at();
    const box = $('#ans');
    const send = (type: string, x: number, t: number) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      const touch = { identifier: 1, clientX: x, clientY: 500 };
      Object.defineProperties(e, { timeStamp: { value: t }, changedTouches: { value: [touch] }, touches: { value: type === 'touchend' ? [] : [touch] } });
      ract(() => void box.dispatchEvent(e));
    };
    send('touchstart', 200, 0);
    send('touchmove', 160, 50);
    send('touchmove', 120, 100);
    expect($('.pbr').firstElementChild!.getAttribute('style')).toContain('translateX(-40px)');
    // The one coming in is right behind it.
    expect($('.pbr>.near').style.transform).toBe('translateX(-40px)');
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: 'suno' }));
    expect(box.isConnected).toBe(false);
    send('touchend', 120, 110);
    expect(at()).toBe((was + 1) % altCount('suno'));
    expect($('.pbr').firstElementChild!.getAttribute('style') ?? '').not.toContain('translate');
    expect(document.querySelector('.pbr>.near')).toBeNull();
    delete (Element.prototype as { animate?: unknown }).animate;
  });

  it('a mouse drag taken up while the last one is still sliding ends that first', async () => {
    let stopped = 0;
    Element.prototype.animate = function () {
      return { cancel: () => stopped++ } as never;
    } as never;
    await question(LEARN);
    const send = (type: string, clientX: number) => ract(() => void $('.pbr').dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, buttons: 1 })));
    send('pointerdown', 200);
    send('pointermove', 140);
    send('pointerup', 140);
    expect(at()).toBe(1);
    stopped = 0;
    send('pointerdown', 200);
    send('pointermove', 195);
    expect(stopped).toBeGreaterThan(0);
    expect($('.pbr>.near').dataset.by).toBe('1');
    delete (Element.prototype as { animate?: unknown }).animate;
  });

  it("pictures on their way are cut off at the card's edge", () => {
    expect(readFileSync('src/styles.css', 'utf8')).toMatch(/:is\(\.card,\.hv\):has\(>\.pbr\)\{overflow:clip\}/);
  });

  it('holding a button for its hint ends when the swipe starts', async () => {
    await question(LEARN);
    const h = document.createElement('i');
    h.dataset.h = 'suno';
    $('.act .btn').append(h);
    vi.useFakeTimers();
    h.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    swipe(h, LEFT);
    ract(() => void vi.advanceTimersByTime(1000));
    vi.useRealTimers();
    expect(document.querySelector('#pop')).toBeNull();
  });
});
