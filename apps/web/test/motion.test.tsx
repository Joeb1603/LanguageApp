// @vitest-environment jsdom
// Movement (Joe, 2026-12-24: "The green box appearing in the tut isn't very smooth").
import { readFileSync } from 'node:fs';
import { act as ract, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { seeded, type Step } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { restBottom } from '../src/ui/motion';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn(), holdAudio: vi.fn() }));

const css = readFileSync('src/styles.css', 'utf8');
const $ = (s: string) => document.querySelector<HTMLElement>(s);

let reduce = false;
let anims: { el: Element; frames: Keyframe[]; onfinish?: () => void; cancel: () => void }[] = [];
beforeEach(() => {
  reduce = false;
  anims = [];
  window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduced-motion'), media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollTo ||= function () {};
  // jsdom has no animations: this keeps them, unfinished, for the test to end.
  Element.prototype.animate = function (this: Element, frames: Keyframe[]) {
    const a = { el: this, frames, cancel() {} };
    anims.push(a);
    return a as never;
  } as never;
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  delete (Element.prototype as { animate?: unknown }).animate;
  vi.restoreAllMocks();
});

const PICK = { t: 'pick', k: 'suno', o: ['kili', 'telo', 'suno', 'soweli'] } as Step;
const NEXT = { t: 'pick', k: 'telo', o: ['kili', 'telo', 'suno', 'soweli'] } as Step;

async function question(steps: Step[]) {
  const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(3));
  render(<App ctl={ctl} />);
  ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
  ctl.run!.steps.splice(1, 0, ...steps);
  ract(() => ctl.act({ type: 'go' }));
  return ctl;
}

describe('movement', () => {
  it('the answer panel slides up, in lessons and docked in the tour', () => {
    expect(css).toMatch(/:is\(#app,\.tour\)>\.sheet\{animation:sheetup /);
    expect(css).toMatch(/@keyframes sheetup\{from\{transform:translateY\(100%\)\}\}/);
  });

  it('an answered question can be moved on from while things move, and its panel slides away', async () => {
    const ctl = await question([PICK, NEXT]);
    ract(() => $('.opt[aria-label=suno]')!.click());
    expect($('#app>.sheet.ok')).toBeTruthy();
    ract(() => ctl.act({ type: 'go' }));
    // The next question is there at once; the old panel is only a picture of itself.
    const ghost = $('.ghost')!;
    expect(ghost.querySelector('.sheet')).toBeTruthy();
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect($('#app>.sheet')).toBeNull();
    expect(css).toMatch(/\.ghost\{pointer-events:none\}/);
    ract(() => $('.opt[aria-label=telo]')!.click());
    expect(ctl.run!.fb?.ok).toBe(true);
    anims.find((a) => ghost.contains(a.el))!.onfinish!();
    expect($('.ghost')).toBeNull();
  });

  it('the panel takes the focus without scrolling the frame (pitfall 24)', async () => {
    await question([PICK]);
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    ract(() => $('.opt[aria-label=suno]')!.click());
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).toBe($('.sheet>.btn'));
  });

  it('a block keeps its number when placed, so it can fly there', async () => {
    const ctl = await question([{ t: 'build', s: 'jan li moku', tiles: ['moku', 'jan', 'li'] } as Step]);
    const fl = $('.tiles .tile:nth-child(2)')!.dataset.fl;
    ract(() => ctl.act({ type: 'tile', i: 1 }));
    expect($('.line .tile')!.dataset.fl).toBe(fl);
  });

  it('nothing moves with reduce motion on', async () => {
    reduce = true;
    const ctl = await question([PICK, NEXT]);
    ract(() => $('.opt[aria-label=suno]')!.click());
    ract(() => ctl.act({ type: 'go' }));
    expect(anims).toEqual([]);
    expect($('.ghost')).toBeNull();
    expect(css).toMatch(/prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important;transition:none!important\}/);
  });

  it('settings slides away, and cannot be tapped while it does', async () => {
    const ctl = await question([PICK]);
    ract(() => ctl.act({ type: 'notes' }));
    ract(() => ctl.act({ type: 'notes' }));
    expect($('#notes')!.className).toBe('open bye');
    expect($('#notes')!.getAttribute('aria-hidden')).toBe('true');
    await ract(() => new Promise((r) => setTimeout(r, 260)));
    expect($('#notes')!.className).toBe('');
  });

  // Code review, 2026-12-24, down to the end.
  it("a word card's example panels aren't answer panels", async () => {
    const ctl = await question([{ t: 'learn', k: 'pona' } as Step, NEXT]);
    document.querySelector('.body')!.insertAdjacentHTML('beforeend', '<div class="uip"><div class="sheet ok"></div></div>');
    ract(() => ctl.act({ type: 'go' }));
    expect($('.ghost')).toBeNull();
  });

  it('only the block that flies lets taps through', async () => {
    const at = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      // Everything under the line shifts by 66px once a block is on it.
      const y = this.closest('.line') ? 100 : document.querySelector('.line .tile') ? 266 : 200;
      return { left: 0, top: y, right: 50, bottom: y + 40, width: 50, height: 40, x: 0, y } as DOMRect;
    });
    const ctl = await question([{ t: 'build', s: 'jan li moku', tiles: ['moku', 'jan', 'li'] } as Step]);
    ract(() => ctl.act({ type: 'tile', i: 1 }));
    expect($('.line .tile')!.style.pointerEvents).toBe('none');
    for (const t of document.querySelectorAll<HTMLElement>('.tiles .tile:not(.u)')) expect(t.style.pointerEvents).toBe('');
    at.mockRestore();
  });

  it('where something rests counts the scroll of what it sits in', () => {
    document.body.innerHTML = '<div id="pg"><div id="in"><p id="el"></p></div></div>';
    Object.defineProperties($('#el')!, { offsetTop: { value: 700 }, offsetHeight: { value: 40 } });
    $('#in')!.scrollTop = 500;
    $('#pg')!.scrollTop = 30;
    expect(restBottom($('#el')!, $('#pg')!)).toBe(700 + 40 - 500 - 30);
    document.body.innerHTML = '';
  });

  it('a hint opened after answering leaves the page where it was', async () => {
    const ctl = await question([PICK]);
    ract(() => $('.opt[aria-label=suno]')!.click());
    $('.body')!.scrollTop = 40;
    ract(() => ctl.act({ type: 'pin', word: 'suno' }));
    expect($('.body')!.scrollTop).toBe(40);
  });

  it('a tap on a picture arrow that slides a little keeps its click', async () => {
    await question([{ t: 'learn', k: 'suno' } as Step]);
    const box = $('.pbr')!;
    const capture = vi.fn();
    box.setPointerCapture = capture;
    const send = (type: string, clientX: number) => ract(() => void box.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, buttons: 1 })));
    send('pointerdown', 100);
    send('pointermove', 112);
    expect(capture).not.toHaveBeenCalled();
    send('pointermove', 140);
    expect(capture).toHaveBeenCalled();
  });

  // Found when the tour's lesson pages were reworked (#92).
  it('the answer line glides, and the blocks on it only go the rest of their own way', async () => {
    let y = 200;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      // The line and what's on it rise by 100 once the question is answered.
      if (this.closest('.line')) y = document.querySelector('.sheet') ? 100 : 200;
      return { left: 0, top: y, right: 50, bottom: y + 40, width: 50, height: 40, x: 0, y } as DOMRect;
    });
    const ctl = await question([{ t: 'build', s: 'jan li moku', tiles: ['jan', 'li', 'moku'] } as Step]);
    for (const i of [0, 1, 2]) ract(() => ctl.act({ type: 'tile', i }));
    anims = [];
    ract(() => $('.act .btn:not(.q)')!.click());
    expect($('#app>.sheet')).toBeTruthy();
    expect(anims.find((a) => a.el.matches('.line'))?.frames[0].transform).toContain('translate(0px,100px)');
    expect(anims.some((a) => a.el.matches('.line .tile'))).toBe(false);
  });

  it("the word above the tour's pictures glides with them", async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => {
      const y = document.querySelector('.tour>.sheet') ? 100 : 200;
      return { left: 0, top: y, right: 50, bottom: y + 40, width: 50, height: 40, x: 0, y } as DOMRect;
    });
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(3));
    sessionStorage.setItem('toki-pona-tour-at', 'Choosing a picture 1');
    render(<App ctl={ctl} />);
    sessionStorage.clear();
    anims = [];
    ract(() => $('.tpick .opt[aria-label=suno]')!.click());
    expect(anims.some((a) => a.el.matches('.tpick>.big'))).toBe(true);
  });

  it("the tour's own blocks fly to the line and back", async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const y = this.closest('.line') ? 100 : 200;
      return { left: 0, top: y, right: 50, bottom: y + 40, width: 50, height: 40, x: 0, y } as DOMRect;
    });
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(3));
    sessionStorage.setItem('toki-pona-tour-at', 'Building a sentence 1');
    render(<App ctl={ctl} />);
    sessionStorage.clear();
    anims = [];
    ract(() => $('.line .tile:not(:disabled)')!.click());
    const back = $('.tiles .tile:not(.u)')!;
    expect(anims.some((a) => a.el === back)).toBe(true);
    anims = [];
    ract(() => back.click());
    expect(anims.some((a) => a.el.matches('.line .tile'))).toBe(true);
  });
});
