// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import appSrc from '../src/App.tsx?raw';
import tourSrc from '../src/ui/Tour.tsx?raw';
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { START_LOOK, ALL_WORDS, LESSONS, MIX_ID, PATH_UNITS, LOCKED_UNIT, ORDER, SCENED, SHOWN_AS, STARTER_UNIT, UNITS, coloursIn, countsIn, doingIn, currentLesson, emptyProgress, sceneOf, seeded, typeStep, wordsOf, type Step } from '@toki/core';
import { App } from '../src/App';
import { KB_KEY } from '../src/keyboard';
import { Gl, IDK_SETTLE_MS, canSwap } from '../src/ui/Lesson';
import { UCOL, UnitBanner, uink } from '../src/ui/Path';
import { STEPS, wrongHint, BrowseStep, LetterStep, PinStep, SwapStep, TilesStep } from '../src/ui/Tour';
import { ALT } from '../src/art/alts';
import { hasTogether, AltCtx, Scene, Svg100, Together, altCount, altPic, hasAlts, sentPic, shownAt } from '../src/art/Art';
import { TOGETHER, fourOf, nounsOf, together } from '../src/art/together';
import { mine, wear } from '../src/art/me';
import { eatingAct, loudAct } from '../src/art/acts';
import { D, HP, HPAT, KILI, VAR } from '../src/art/pictures';
import { SCENES } from '../src/art/scenes';
import { inColour } from '../src/art/colours';
import { noSh } from '../src/art/pen';
import { holdAudio, say, stopSpeaking } from '../src/speech';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn(), holdAudio: vi.fn() }));
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { AppContext } from '../src/ui/context';
import { HideContext, Lbl, hasHint } from '../src/ui/common';
import { TOUR_AT_KEY } from '../src/seen';

/** With a touch screen, so typing brings up a keyboard on it. */
const aPhone = () => Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });
const notAPhone = () => Reflect.deleteProperty(navigator, 'maxTouchPoints');

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollIntoView ||= function () {};
  Element.prototype.scrollTo ||= function () {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

/** A tap made once the screen has settled: the path and new questions ignore taps for a moment (Joe, 2026-12-21/25). */
function tapSettled(el: Element) {
  const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
  try {
    fireEvent.click(el);
  } finally {
    now.mockRestore();
  }
}

async function setup() {
  const store = await ProgressStore.open(new MemoryStorage());
  const ctl = new Controller(store, seeded(3));
  render(<App ctl={ctl} />);
  return ctl;
}

describe('app screens render', () => {
  // Joe, 2026-12-18: no English after the tour, so the "learned any toki pona?" question is the tour's last step.
  // QA, 2026-12-18: Yes then asked the same thing again in toki pona. Yes goes straight to the placement quiz.
  it('a first-run tour ends by asking in English; yes starts the placement quiz', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'tour' }));
    expect(ctl.tourFirstRun).toBe(true);
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.place).toBeGreaterThanOrEqual(0);
  });

  it('a first-run tour answered no goes straight to the first lesson', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'tour' }));
    ract(() => ctl.act({ type: 'tourDone', then: 'new' }));
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.id).toBe('nimi-open');
  });

  it('explains how to move Safari progress to the iPhone Home Screen app', async () => {
    const storage = Object.getOwnPropertyDescriptor(navigator, 'storage');
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: { persisted: async () => false },
    });
    try {
      const ctl = await setup();
      ract(() => ctl.act({ type: 'notes' }));
      await screen.findByText(/so export a backup now and then\./);
      const notes = document.querySelector('#notes.open')!;
      const copy = notes.textContent!.replace(/\s+/g, ' ');
      expect(copy).not.toContain('or add the app to your Home Screen');
      expect(copy).toContain('Tap Export in Safari, then open the Home Screen app and tap Import in Settings.');
      expect(copy).toContain('Import replaces any progress already in the Home Screen app.');
    } finally {
      if (storage) Object.defineProperty(navigator, 'storage', storage);
      else Reflect.deleteProperty(navigator, 'storage');
    }
  });

  it('the placement test can be taken later from settings', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'notes' }));
    fireEvent.click(screen.getByText('Take the placement test'));
    expect(ctl.notes).toBe(false);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.place).toBe(STARTER_UNIT);
  });

  it('walks from welcome into the starter unit and through a lesson', async () => {
    const ctl = await setup();
    // A new learner opens on the tour; Skip goes to its start question.
    expect(document.querySelector('[data-scr="tour"]')).toBeTruthy();
    fireEvent.click(document.querySelector('.tskip')!);
    // No English outside the tour: someone who hasn't started gets the tour's start question.
    expect(ctl.scr).toBe('tour');
    expect(document.body.textContent).toContain('Have you learned any toki pona before?');
    fireEvent.click(screen.getByRole('button', { name: /^No/ }));
    expect(ctl.scr).toBe('les');
    // The first lesson is the starter unit's, with easy picture words.
    expect(ctl.run!.id).toBe('nimi-open');
    // Pronunciation line is shown under words.
    expect(document.querySelector('.big .w i')!.textContent).toBe('SOO-noh');
    let guard = 0;
    while (ctl.scr === 'les' && guard++ < 100) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    tapSettled(document.querySelector('.act .btn[aria-label=next]')!);
    expect(ctl.scr).toBe('path');
    // Only the starter unit, and a locked card for what comes after.
    expect(document.querySelectorAll('section.unit').length).toBe(2);
    // The next lesson is marked current.
    expect(document.querySelector('.node.cu')).toBeTruthy();
  });

  it('the side panel lists known words even when most are mastered or not yet answered', async () => {
    const ctl = await setup();
    const right = (word: string, t: number) =>
      ({ type: 'answer', t, lesson: 'o-open', step: 'type', word, ok: true, typed: true, expected: word, given: word }) as const;
    ract(() => {
      ctl.store.append([
        { type: 'unitPassed', t: 1, unit: STARTER_UNIT, stars: {} },
        { type: 'lessonDone', t: 1, lesson: 'o-open', stars: 3 },
        // Master two words; the rest of the intro's words are known but never answered.
        right('pona', 2), right('pona', 3), right('ala', 4), right('ala', 5),
      ]);
      ctl.act({ type: 'path' });
    });
    const rows = [...document.querySelectorAll('.side .srow')];
    expect(rows.length).toBe(5);
    // Unanswered (empty bar) words come before the mastered ones.
    const widths = rows.map((r) => (r.querySelector('.sb i') as HTMLElement).style.width);
    expect(widths[0]).toBe('0%');
  });

  it('a one-star lesson stays current, and faded words put a review node before the next lesson', async () => {
    const ctl = await setup();
    const longAgo = Date.now() - 200 * 864e5;
    const right = (word: string) =>
      ({ type: 'answer', t: longAgo, lesson: 'o-tawa', step: 'type', word, ok: true, typed: true, expected: word, given: word }) as const;
    ract(() => {
      ctl.store.append([
        { type: 'unitPassed', t: longAgo, unit: STARTER_UNIT, stars: {} },
        { type: 'lessonDone', t: longAgo, lesson: 'o-open' },
        { type: 'lessonDone', t: longAgo, lesson: 'o-tawa', stars: 1 },
      ]);
      ctl.act({ type: 'path' });
    });
    // One star: o tawa is still the lesson to do, and nothing after it is open.
    expect(document.querySelector('.node.cu')!.textContent).toContain('o tawa');
    expect(document.querySelector('.node.rv')).toBeNull();
    ract(() => {
      ctl.store.append([
        { type: 'lessonDone', t: longAgo, lesson: 'o-tawa', stars: 3 },
        { type: 'lessonDone', t: longAgo, lesson: 'review-1', stars: 3 },
        ...['sona', 'tawa', 'lukin', 'pona', 'ala'].map(right),
      ]);
      ctl.act({ type: 'path' });
    });
    // Those answers are months old, so a review comes before the next lesson, which waits.
    const rv = document.querySelector('.node.rv')!;
    expect(rv).toBeTruthy();
    expect(document.querySelector('.node.cu')).toBeNull();
    // No skipping ahead past a due review.
    expect(document.querySelector('.node.sk')).toBeNull();
    tapSettled(rv);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.lesson.mix).toBe(3);
    // Finishing the review opens the path again, even if some words are still faded.
    let guard = 0;
    while (ctl.scr === 'les' && guard++ < 200) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelector('.node.rv')).toBeNull();
    expect(document.querySelector('.node.cu')).toBeTruthy();
  });

  it("the current unit's checkpoint node is the skip-ahead button", async () => {
    const ctl = await setup();
    // Past the intro (which has no checkpoint), into unit 1.
    ract(() => {
      ctl.store.append([{ type: 'lessonDone', t: 1, lesson: 'o-open', stars: 3 }]);
      ctl.act({ type: 'path' });
    });
    const cur = document.querySelector('.node.cu')!.closest('section.unit')!;
    const skips = document.querySelectorAll('.node.sk');
    // Exactly one, the checkpoint at the end of the unit holding the current lesson.
    expect(skips.length).toBe(1);
    expect(cur.contains(skips[0])).toBe(true);
    expect(skips[0].querySelector('.go.sk')).toBeTruthy();
    tapSettled(skips[0]);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.lesson.chk).toBeTruthy();
  });

  it('typing questions hide the answer word and fill the blank as you type', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    const a = (ctl.run!.step as { a: string }).a;
    const input = screen.getByLabelText('sitelen') as HTMLInputElement;
    fireEvent.change(input, { target: { value: a } });
    expect(document.getElementById('blank')!.textContent).toBe(a);
    fireEvent.submit(input.form!);
    expect(document.querySelector('.sheet.ok')).toBeTruthy();
  });

  it('a one-star lesson ends with a go-again button and the two-star cue', async () => {
    const ctl = await setup();
    ract(() => {
      ctl.store.append([
        { type: 'unitPassed', t: Date.now(), unit: STARTER_UNIT, stars: {} },
        { type: 'lessonDone', t: Date.now(), lesson: 'o-open' },
      ]);
      ctl.act({ type: 'les', id: 'o-tawa' });
    });
    let guard = 0;
    let misses = 0;
    while (ctl.scr === 'les' && guard++ < 300) {
      const st = ctl.run!.step!;
      // Miss the first several questions, then get the rest right.
      const miss = misses++ < 6;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: miss ? 'idk' : 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: miss ? 'idk' : 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: miss ? 'idk' : 'chk', value: st.s }));
      else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: miss ? 'idk' : 'opt', value: st.s }));
      else if (st.t === 'build') {
        if (miss) ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
        else {
          const used = new Set<number>();
          for (const w of st.s.split(' ')) {
            const i = st.tiles.findIndex((t, j) => t === w && !used.has(j));
            used.add(i);
            ract(() => ctl.act({ type: 'tile', i }));
          }
          ract(() => ctl.act({ type: 'answer', kind: 'chk' }));
        }
      }
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    expect(ctl.run!.stars).toBe(1);
    expect(document.querySelector('.need')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('again'));
    expect(ctl.run!.lesson.id).toBe('o-tawa');
  });


  // Joe, 2026-12-18: alternative pictures. A word is met with its main picture, later questions
  // rotate the others in, and the purple swap button changes every picture in a question.
  describe('alternative pictures', () => {
    /** Answers until a step matches, returning whether it was found. */
    const until = (ctl: Controller, ok: (st: NonNullable<Controller['run']>['step']) => boolean) => {
      let g = 0;
      while (g++ < 80 && ctl.run?.step && !ok(ctl.run.step)) {
        const st = ctl.run.step!;
        if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
        else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
        else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
        else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
        else if (st.t === 'build') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
        ract(() => ctl.act({ type: 'go' }));
      }
      return !!ctl.run?.step && ok(ctl.run.step);
    };
    /** Picture k's markup as the DOM serialises it. */
    const body = (k: string) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      e.innerHTML = D[k];
      return e.innerHTML;
    };

    /** Each picture of a word's collage, version v, as the DOM has it. */
    const grid = (k: string, v: number) => shownAt(k, v).map(body);

    it('the intro card starts on the main pictures and browses the others', async () => {
      const ctl = await setup();
      ract(() => ctl.act({ type: 'les', id: 'ma' }));
      expect(until(ctl, (st) => st?.t === 'learn' && st.k === 'waso')).toBe(true);
      const pics = () => [...document.querySelectorAll('.pbr > .vg .pic')].map((e) => e.innerHTML);
      expect(pics()).toEqual(grid('waso', 0));
      expect(document.querySelectorAll('.pbd i')).toHaveLength(altCount('waso'));
      fireEvent.click(screen.getByLabelText('sitelen kama'));
      expect(pics()).toEqual(grid('waso', 1));
      fireEvent.click(screen.getByLabelText('sitelen pini'));
      fireEvent.click(screen.getByLabelText('sitelen pini'));
      expect(pics()).toEqual(grid('waso', altCount('waso') - 1));
    });

    it('a word new in this lesson keeps its main picture; the swap button still changes it', async () => {
      const ctl = await setup();
      ract(() => ctl.act({ type: 'les', id: 'ma' }));
      expect(until(ctl, (st) => st?.t === 'pick' && st.k === 'waso')).toBe(true);
      const opt = () => screen.getByLabelText('waso').querySelector('svg')!.innerHTML;
      expect(opt()).toBe(body('waso'));
      fireEvent.click(screen.getByLabelText('sitelen ante'));
      expect(opt()).toBe(body(ALT.waso[1]));
    });

    it('in later lessons pictures of met words rotate, and swapping moves them all on', async () => {
      const store = await ProgressStore.open(new MemoryStorage());
      const t = Date.now();
      const ws = ['tomo', 'waso', 'kasi'];
      // Met, but missed last time: words answered right would skip their picture questions.
      store.append([
        { type: 'lessonDone', t, lesson: 'ma' },
        ...ws.map((w) => ({ type: 'answer' as const, t, lesson: 'ma', step: 'type' as const, word: w, ok: false, typed: true, expected: w, given: '' })),
      ]);
      const ctl = new Controller(store, seeded(5));
      render(<App ctl={ctl} />);
      // A redo of the lesson: no intro cards, straight to questions.
      ract(() => ctl.act({ type: 'les', id: 'ma' }));
      const seen = new Set<string>();
      for (let n = 0; n < 12 && until(ctl, (st) => st?.t === 'pick'); n++) {
        const st = ctl.run!.step as Extract<NonNullable<Controller['run']>['step'], { t: 'pick' }>;
        const pics = () => st.o.map((k) => screen.getByLabelText(k).innerHTML);
        const before = pics();
        if (ws.includes(st.k)) seen.add(screen.getByLabelText(st.k).innerHTML.includes(body(st.k)) ? 'main' : 'other');
        fireEvent.click(screen.getByLabelText('sitelen ante'));
        // Every option with alternatives changed.
        pics().forEach((p, i) => expect(p, st.o[i]).not.toBe(before[i]));
        ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
        ract(() => ctl.act({ type: 'go' }));
      }
      // Across questions a met word doesn't always show its main picture.
      expect(seen.has('other')).toBe(true);
    });

    // Joe, 2026-12-18: the tour mentioned swiping between pictures without letting you try it.
    it("the tour's browse step uses the real picture browser, and moving it completes the step", () => {
      let done = 0;
      render(<BrowseStep done={() => done++} ok={false} />);
      const pic = () => document.querySelector('.pbr .pic')!.innerHTML;
      const before = pic();
      expect(document.querySelectorAll('.pbr .pbd i').length).toBeGreaterThan(1);
      fireEvent.click(screen.getByLabelText('sitelen kama'));
      expect(done).toBe(1);
      expect(pic()).not.toBe(before);
    });

    it("the tour's swap step: the purple button changes the pictures, then the bird completes it", async () => {
      let done = 0;
      const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
      render(
        <AppContext.Provider value={ctl}>
          <SwapStep done={() => done++} ok={false} />
        </AppContext.Provider>,
      );
      const pics = () => [...document.querySelectorAll('.opts .opt')].map((e) => e.innerHTML);
      const before = pics();
      expect(document.querySelector('.opts .opt .pic')!.innerHTML).toBe(body('waso'));
      fireEvent.click(screen.getByLabelText('swap pictures'));
      pics().forEach((p, i) => expect(p).not.toBe(before[i]));
      expect(done).toBe(0);
      fireEvent.click(document.querySelector('.opt[aria-label=waso]')!);
      expect(done).toBe(1);
    });

    it('a hint on a word with a narrower meaning browses only that meaning', async () => {
      const ctl = await setup();
      const pop = { k: 'open', s: 'start' };
      // The hint for open in "o open" (start): the start set, not door or first.
      ract(() => ctl.act({ type: 'path' }));
      const el = document.createElement('span');
      el.dataset.h = pop.k;
      el.dataset.s = pop.s;
      el.textContent = 'open';
      document.querySelector('#app')!.appendChild(el);
      fireEvent.click(el);
      const pic = () => document.querySelector('#pop .pbr .pic')!.innerHTML;
      expect(pic()).toBe(body('start'));
      expect(document.querySelectorAll('#pop .pbd i')).toHaveLength(ALT.start.length);
      fireEvent.click(screen.getByLabelText('sitelen kama'));
      expect(pic()).toBe(body(ALT.start[1]));
      expect(document.querySelector('#pop')).toBeTruthy();
      // Tapping another word while it's open starts that word on its main picture (code review).
      const el2 = document.createElement('span');
      el2.dataset.h = 'waso';
      el2.textContent = 'waso';
      document.querySelector('#app')!.appendChild(el2);
      fireEvent.click(el2);
      expect(pic()).toBe(body('waso'));
      expect(document.querySelectorAll('#pop .pbd i.on')).toHaveLength(1);
    });

    // Joe's picture review, 2026-12-21: hint-only words got alternatives (kama's door).
    it('a hint-only word starts on its hint picture and browses its alternatives', async () => {
      const ctl = await setup();
      ract(() => ctl.act({ type: 'path' }));
      const el = document.createElement('span');
      el.dataset.h = 'kama';
      el.textContent = 'kama';
      document.querySelector('#app')!.appendChild(el);
      fireEvent.click(el);
      // kama is a collage now (Joe, 2026-12-23): its hint picture is the first of it.
      const pic = () => document.querySelector('#pop .pbr .vg .pic')!.innerHTML;
      const hint = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      hint.innerHTML = HP.kama;
      expect(pic()).toBe(hint.innerHTML);
      expect(document.querySelectorAll('#pop .pbd i')).toHaveLength(ALT.kama.length);
      fireEvent.click(screen.getByLabelText('sitelen kama'));
      expect(pic()).toBe(body('kamaDoor'));
    });
  });

  it('new learners get the hands-on tour: Next waits for each task, and finishing goes home', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    let seen = 0;
    const ctl = new Controller(store, seeded(3), Date.now, { onTourDone: () => seen++ });
    render(<App ctl={ctl} />);
    expect(ctl.scr).toBe('tour');
    const next = () => screen.getByRole('button', { name: /Next|Try it first|Start learning|Continue in the browser/ });
    // Joe, 2026-12-18: in a browser the Home Screen step comes first, so nobody does the tour twice.
    expect(document.querySelector('.tour h2')!.textContent).toMatch(/Home Screen/);
    expect(next().textContent).toBe('Continue in the browser');
    fireEvent.click(next()); // home screen
    fireEvent.click(next()); // welcome
    fireEvent.click(next()); // what toki pona is
    // Joe, 2026-12-18: then how the app works: pictures, no translations, with suno as the example.
    expect(document.body.textContent).toContain('no translations');
    fireEvent.click(next()); // how this app works
    expect((next() as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByTestId('tour-hint')).toBeNull();
    fireEvent.click(screen.getByLabelText('hint word'));
    // Joe, 2026-12-18: tapping shows the real hint card (picture above the word), not just text.
    expect(screen.getByTestId('tour-hint').querySelector('.hv svg')).toBeTruthy();
    // It's the real hint card (code review): suno's pictures can be browsed, and it has a pin.
    expect(screen.getByTestId('tour-hint').querySelector('.pbr')).toBeTruthy();
    expect(screen.getByTestId('tour-hint').querySelector('.pin')).toBeTruthy();
    expect((next() as HTMLButtonElement).disabled).toBe(false);
    // Skipping on a first run still asks where to start (code review): it jumps to the last step.
    fireEvent.click(screen.getByText('Skip tour'));
    expect(ctl.scr).toBe('tour');
    expect(document.body.textContent).toContain('Have you learned any toki pona before?');
    expect(screen.queryByText('Skip tour')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: /Next|Start learning/ }));
    // Joe, 2026-12-18: one Yes and one No, not icons plus buttons.
    expect(screen.getAllByRole('button', { name: /^Yes/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /^No/ })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /^Yes/ }));
    expect(ctl.scr).toBe('les');
    expect(seen).toBe(1);
    ract(() => ctl.act({ type: 'path' }));
    // Buttons are icon-only for a new learner, but still named for screen readers.
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    const st = ctl.run!.step!;
    if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
    expect(document.querySelector('.sheet .btn .sr')!.textContent).toBe('tawa');
    // The settings panel can show it again.
    ract(() => ctl.act({ type: 'tour' }));
    expect(ctl.scr).toBe('tour');
  });

  // Bug (Joe, 2026-12-18): the sin! badge came up seemingly at random, on old labels seen for the first time.
  it('the sin! badge shows only for a label learned since the app opened, once', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now();
    // Learned long ago: no badge, even the first time this label is shown.
    store.append([
      // (o-open not done: finishing it now shows its labels at once, without a badge.)
      { type: 'answer', t, lesson: 'o-tawa', step: 'pick', word: 'tawa', ok: true, typed: false, expected: 'tawa', given: 'tawa' },
    ]);
    const ctl = new Controller(store, seeded(1)); // A seed where o lukin's first right answer comes before a typing question.
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'o-tawa' }));
    let g = 0;
    while (!document.querySelector('.sheet') && g++ < 30) ract(() => ctl.act({ type: 'go' }));
    expect(document.querySelector('.nbdg')).toBeNull();
    // Learned now: o lukin shows its badge the first time, and not again.
    let lukinBadge = false;
    for (g = 0; g < 200 && ctl.scr === 'les'; g++) {
      const st = ctl.run!.step!;
      if ([...document.querySelectorAll('.nbdg')].some((b) => b.parentElement!.textContent!.includes('o lukin'))) lukinBadge = true;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(lukinBadge).toBe(true);
    // Shown once: a fresh screen with the same label has no badge.
    cleanup();
    render(<App ctl={ctl} />);
    expect(document.querySelector('.nbdg')).toBeNull();
  });

  // Bug (Joe, 2026-12-23): on the path the badge sat under the lesson's name, right above its stars, and read as "new stars".
  it("on a path circle the sin! badge is on the lesson name's own line, not by the stars", async () => {
    const ctl = await setup();
    const t = Date.now();
    ract(() => {
      ctl.store.append([
        { type: 'onboarded', t },
        ...['suno', 'telo', 'jan', 'nimi', 'open'].map((w) => ({ type: 'answer' as const, t, lesson: 'nimi-open', step: 'pick' as const, word: w, ok: true, typed: false, expected: w, given: w })),
        { type: 'lessonDone', t, lesson: 'nimi-open', stars: 3 },
      ]);
      ctl.act({ type: 'path' });
    });
    const node = document.querySelector('[data-id="nimi-open"] .node')!;
    expect(node.querySelector('.strs')).toBeTruthy();
    const badge = node.querySelector('.nbdg')!;
    expect(badge.parentElement!.matches('.w > b')).toBe(true);
    expect(badge.parentElement!.textContent).toBe('nimi open✨ sin!');
    // Out of the flow, so the name stays centred under its circle.
    expect(badge.classList.contains('by')).toBe(true);
    expect(readFileSync('src/styles.css', 'utf8')).toMatch(/\.nbdg\.by\{position:absolute;left:100%/);
  });

  it('a shuffle round ends with a button for another round', async () => {
    const ctl = await setup();
    ract(() => {
      ctl.store.append([{ type: 'lessonDone', t: Date.now(), lesson: 'o-open' }, { type: 'lessonDone', t: Date.now(), lesson: 'o-tawa', stars: 3 }]);
      ctl.act({ type: 'mix' });
    });
    let guard = 0;
    while (ctl.scr === 'les' && guard++ < 200) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    tapSettled(screen.getByLabelText('again'));
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.lesson.mix).toBe(1);
  });

  it('reads the word aloud when a typed answer is checked, right or wrong', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    const a = (ctl.run!.step as { a: string }).a;
    vi.mocked(say).mockClear();
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: 'xx' }));
    expect(vi.mocked(say)).toHaveBeenLastCalledWith(a, false, undefined);
    ract(() => ctl.act({ type: 'go' }));
    // Another word is typed before the missed one's picture (Joe, 2026-12-31).
    expect(ctl.run!.step!.t).toBe('type');
    expect((ctl.run!.step as { a: string }).a).not.toBe(a);
    const b = (ctl.run!.step as { a: string }).a;
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: b }));
    expect(vi.mocked(say)).toHaveBeenLastCalledWith(b, false, 'bell');
  });

  // Joe, 2026-12-22: "a da ding when you get an answer right".
  it('a right answer gets the da-ding, a wrong or helped one never', async () => {
    const ctl = await setup();
    const rang = () => vi.mocked(say).mock.calls.some((c) => c[2]);
    const pick = () => {
      if (ctl.run?.fb) ract(() => ctl.act({ type: 'go' }));
      while (ctl.run!.step!.t !== 'pick') ract(() => ctl.act({ type: 'go' }));
      vi.mocked(say).mockClear();
      return ctl.run!.step as { k: string; o: string[] };
    };
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    let st = pick();
    ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
    // The word follows the da-ding, so a quick tap that cut the question's reading short still lets it be heard (review).
    expect(vi.mocked(say).mock.calls).toEqual([[st.k, false, 'bell']]);
    // Leaving on the answer panel and coming back doesn't ring again (review).
    vi.mocked(say).mockClear();
    const run = ctl.run;
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(ctl.run).toBe(run);
    expect(ctl.run!.fb!.ok).toBe(true);
    expect(say).not.toHaveBeenCalled();
    st = pick();
    ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.o.find((x) => x !== st.k)! }));
    expect(ctl.run!.fb!.ok).toBe(false);
    expect(rang()).toBe(false);
    pick();
    ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
    expect(ctl.run!.fb!.ok).toBeNull();
    expect(rang()).toBe(false);
  });

  // Joe, 2026-12-23: the da-ding should come "as soon as you click the button to submit answer".
  it('the da-ding starts before the answer panel is drawn', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'pick') ract(() => ctl.act({ type: 'go' }));
    const k = (ctl.run!.step as { k: string }).k;
    const drawn: boolean[] = [];
    vi.mocked(say).mockClear();
    vi.mocked(say).mockImplementation(() => void drawn.push(!!document.querySelector('.sheet')));
    fireEvent.click(document.querySelector(`.opt[aria-label=${k}]`)!);
    vi.mocked(say).mockReset();
    expect(document.querySelector('.sheet.ok')).toBeTruthy();
    expect(drawn).toEqual([false]); // once, and first
  });

  it('sound is kept ready in lessons and the tour, but not when muted', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'tourDone', then: 'new' })); // started: leaving a lesson goes to the path, not the tour
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(vi.mocked(holdAudio)).toHaveBeenLastCalledWith(true);
    ract(() => ctl.act({ type: 'mute' }));
    expect(vi.mocked(holdAudio)).toHaveBeenLastCalledWith(false);
    ract(() => ctl.act({ type: 'mute' }));
    expect(vi.mocked(holdAudio)).toHaveBeenLastCalledWith(true);
    ract(() => ctl.act({ type: 'path' }));
    expect(ctl.scr).toBe('path');
    expect(vi.mocked(holdAudio)).toHaveBeenLastCalledWith(false);
  });

  // Joe, 2026-12-22: "add the soft wood sound for when you learn a new word, like when you click the sona button".
  it("a new word's sona! button gets the soft wood sound, before what the next step reads", async () => {
    const ctl = await setup();
    const go = () => {
      vi.mocked(say).mockClear();
      tapSettled(document.querySelector('.act .btn')!);
      return vi.mocked(say).mock.calls;
    };
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(vi.mocked(say).mock.calls.every((c) => !c[2])).toBe(true); // opening the lesson is silent but for the word
    while (ctl.run!.step!.t === 'learn') {
      const calls = go();
      const next = ctl.run!.step as { k: string };
      expect(calls).toEqual([[next.k, false, 'wood']]);
    }
    // An example sentence, and a word already known, have the same button but aren't new words.
    const cards = [
      { t: 'see', s: 'jan li moku' },
      { t: 'learn', k: 'moku', kn: true },
      { t: 'learn', k: 'telo', kn: false },
      { t: 'type', sc: [{ k: 'telo' }], a: 'telo', q: '_' },
    ] as never[];
    ract(() => {
      ctl.run!.steps.splice(ctl.run!.i, 0, ...cards);
      ctl.act({ type: 'mute' });
      ctl.act({ type: 'mute' });
    });
    expect(go()).toEqual([['moku', false, undefined]]);
    expect(go()).toEqual([['telo', false, undefined]]);
    // Nothing to read next: the sound plays alone.
    expect(go()).toEqual([['', false, 'wood']]);
  });

  it("the last new word's sona! button sounds as the lesson ends", async () => {
    const ctl = await setup();
    const intro = [...LESSONS.values()].find((l) => l.intro)!;
    ract(() => ctl.act({ type: 'les', id: intro.id }));
    while (ctl.run!.i < ctl.run!.steps.length - 1) ract(() => ctl.act({ type: 'go' }));
    vi.mocked(say).mockClear();
    ract(() => ctl.act({ type: 'go' }));
    expect(ctl.scr).toBe('done');
    expect(vi.mocked(say).mock.calls).toEqual([['', false, 'wood']]);
  });

  // Joe, 2026-12-21: audio sometimes went on playing after the app had moved on to the next page.
  it('moving on stops audio from the step before', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: 'xx' }));
    // The answer is read out on its own panel...
    vi.mocked(stopSpeaking).mockClear();
    vi.mocked(say).mockClear();
    // ...and stops as the next step opens, before anything that step reads out itself.
    ract(() => ctl.act({ type: 'go' }));
    expect(vi.mocked(stopSpeaking)).toHaveBeenCalled();
    const said = vi.mocked(say).mock.invocationCallOrder[0];
    if (said) expect(vi.mocked(stopSpeaking).mock.invocationCallOrder[0]).toBeLessThan(said);
    // Leaving the lesson stops it too.
    vi.mocked(stopSpeaking).mockClear();
    ract(() => ctl.act({ type: 'path' }));
    expect(vi.mocked(stopSpeaking)).toHaveBeenCalled();
  });

  it('a tour step stops audio from the one before', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'tour' }));
    vi.mocked(stopSpeaking).mockClear();
    fireEvent.click(screen.getByRole('button', { name: /^(Next|Continue in the browser)/ }));
    expect(vi.mocked(stopSpeaking)).toHaveBeenCalled();
  });

  it('leaves keyboard layout as soon as the answer is checked, so the sheet does not jump', async () => {
    aPhone();
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    const input = screen.getByLabelText('sitelen') as HTMLInputElement;
    ract(() => input.focus());
    expect(document.getElementById('app')!.classList.contains('kb')).toBe(true);
    fireEvent.change(input, { target: { value: (ctl.run!.step as { a: string }).a } });
    fireEvent.submit(input.form!);
    // Same render as the sheet: no waiting for the keyboard's focusout timer.
    expect(document.querySelector('.sheet.ok')).toBeTruthy();
    expect(document.getElementById('app')!.classList.contains('kb')).toBe(false);
    notAPhone();
  });

  // Joe, 2026-12-18: the path should stay simple until the first, simple unit is done.
  it('the path shows only the starter unit until it is passed, then opens up once with a reveal', async () => {
    localStorage.clear();
    const store = await ProgressStore.open(new MemoryStorage());
    store.append([{ type: 'onboarded', t: Date.now() }]);
    const ctl = new Controller(store, seeded(3));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelectorAll('section.unit:not(.more)').length).toBe(1);
    expect(document.querySelector(`[data-u="${STARTER_UNIT}"]`)).toBeTruthy();
    expect(document.querySelector('section.unit.more')).toBeTruthy();
    expect(screen.queryAllByLabelText('sona')).toHaveLength(0);
    expect(document.querySelector('.mixrow')).toBeNull();
    ract(() => store.append([{ type: 'unitPassed', t: Date.now(), unit: STARTER_UNIT, stars: {} }]));
    cleanup();
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelectorAll('section.unit').length).toBe(PATH_UNITS.length + (LOCKED_UNIT ? 1 : 0));
    // The reveal animates the new units in (no banner: QA found its '✨ ✨' read like a dead button).
    expect(document.querySelector('.pcol.reveal')).toBeTruthy();
    expect(document.querySelector('.rvl')).toBeNull();
    // Only once.
    cleanup();
    render(<App ctl={ctl} />);
    expect(document.querySelector('.pcol.reveal')).toBeNull();
  });
  it('opens stats and the settings panel', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    store.append([{ type: 'unitPassed', t: Date.now(), unit: STARTER_UNIT, stars: {} }]);
    const ctl = new Controller(store, seeded(3));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    fireEvent.click(screen.getAllByLabelText('sona')[0]);
    expect(ctl.scr).toBe('stats');
    ract(() => ctl.act({ type: 'notes' }));
    expect(document.querySelector('aside.open')).toBeTruthy();
  });
});

// QA play-through, 2026-12-18.
describe('play-through fixes', () => {
  it('a finished path ends with something to do, not a locked unit', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now();
    store.append([{ type: 'onboarded', t }, ...PATH_UNITS.map((unit) => ({ type: 'unitPassed' as const, t, unit, stars: {} }))]);
    const ctl = new Controller(store, seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    expect(screen.getByTestId('path-end').querySelector('.btn')).toBeTruthy();
    // Not counted as a unit by the sticky banner (Codex, PR 24).
    expect(screen.getByTestId('path-end').classList.contains('unit')).toBe(false);
    // White on the yellow unit colour was 1.6:1: light unit colours get dark ink.
    for (const b of document.querySelectorAll<HTMLElement>('[data-testid=unit-banner]'))
      if (b.style.background.includes('255, 200, 0')) expect(b.style.color).not.toBe('rgb(255, 255, 255)');
  });
  it('unit numbers and titles read clearly on every unit colour', () => {
    const lum = (h: string) => {
      const L = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
    };
    for (let k = 0; k < 7; k++) {
      const [bg, fg] = [lum(UCOL[k]), lum(uink(k) === '#fff' ? '#ffffff' : uink(k))].sort((a, b) => b - a);
      expect((bg + 0.05) / (fg + 0.05)).toBeGreaterThanOrEqual(3);
    }
  });
  it('a label holding the hidden answer masks it for screen readers too', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(
      <AppContext.Provider value={ctl}>
        <HideContext.Provider value={new Set(['pana'])}>
          <Lbl t="o pana e nimi" />
        </HideContext.Provider>
      </AppContext.Provider>,
    );
    expect(document.body.textContent).toBe('o ??? e nimi');
  });
  it("a lesson's overview has a start button", async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    store.append([{ type: 'onboarded', t: Date.now() }]);
    const ctl = new Controller(store, seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'ov', id: currentLesson(emptyProgress())! }));
    fireEvent.click(screen.getByLabelText('open'));
    expect(ctl.scr).toBe('les');
  });
  // Joe, 2026-12-26: "Have a button to make words a target here".
  it("a lesson's overview has a 🎯 beside each word, but not beside a particle", async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'ov', id: 'loje' }));
    const pins = () => [...document.querySelectorAll<HTMLElement>('.ovw .srow > .pin')];
    expect(pins().map((x) => x.dataset.pin)).toEqual(['loje', 'jelo', 'laso']);
    fireEvent.click(pins()[1]);
    expect(ctl.p.pins).toEqual(new Set(['jelo']));
    expect(pins().map((x) => x.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
    fireEvent.click(pins()[1]);
    expect(ctl.p.pins.size).toBe(0);
    ract(() => ctl.act({ type: 'ov', id: 'li' }));
    expect(pins().map((x) => x.dataset.pin)).toEqual(['lape']);
  });
});

// QA, 2026-12-18: stats listed words in course order with a full green bar at 0 / 29.
describe('stats', () => {
  it('lists met words weakest first, then the rest, under a bar that fills with mastery', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now();
    const ans = (word: string, ok: boolean, i: number) =>
      ({ type: 'answer', t: t + i, lesson: 'x', step: 'type', word, ok, typed: true, expected: word, given: ok ? word : '' }) as const;
    store.append([
      { type: 'onboarded', t },
      ans('telo', true, 1),
      ans('telo', true, 2),
      ans('telo', true, 3),
      ans('suno', false, 4),
    ]);
    const ctl = new Controller(store, seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'stats' }));
    const rows = [...document.querySelectorAll('.srow .sw .w b, .srow .sw b.nd')].map((e) => e.textContent);
    expect(rows.indexOf('suno')).toBeLessThan(rows.indexOf('telo'));
    expect(document.querySelectorAll('.srow')[2].className).toContain('nv');
    expect(parseFloat((document.querySelector('.mbar b') as HTMLElement).style.width)).toBeLessThan(10);
  });
});

// Joe, 2026-12-29: "the touch targets in the word list are a bit small. maybe clicking the image could also show the
// alternative images, the same as clicking the underlined word".
describe('tapping a word in a list', () => {
  const open = async (a: Parameters<Controller['act']>[0]) => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act(a));
    return ctl;
  };
  const pop = () => document.querySelector('#pop');
  const row = (k: string) => document.querySelector<HTMLElement>(`.srow[data-row="${k}"]`)!;

  it("its picture, its word and the rest of its row all show the word's pictures", async () => {
    await open({ type: 'stats' });
    const r = row('telo');
    for (const el of [r.querySelector('.pic')!, r.querySelector('[data-h]')!, r.querySelector('.sb')!, r]) {
      fireEvent.click(el);
      expect(pop()!.querySelector('.w b')!.textContent).toBe('telo');
      expect(pop()!.querySelector('.pbr')).toBeTruthy();
      fireEvent.click(el);
      expect(pop()).toBeNull();
    }
    fireEvent.click(r);
    fireEvent.click(row('suno'));
    expect(pop()!.querySelector('.w b')!.textContent).toBe('suno');
  });

  it('a card for the same word opened from the title is not taken for the row\'s', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now();
    store.append([{ type: 'onboarded', t }, { type: 'answer', t, lesson: 'x', step: 'type', word: 'sona', ok: true, typed: true, expected: 'sona', given: 'sona' }]);
    const ctl = new Controller(store, seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'stats' }));
    fireEvent.click(document.querySelector('.bar h1 [data-h=sona]')!);
    expect(pop()).toBeTruthy();
    fireEvent.click(row('sona').querySelector('.pic')!);
    expect(pop()).toBeTruthy();
  });

  // Code review, 2026-12-29: on a phone on its side the card covered the picture, so a second tap landed on the card.
  it('with no room over or under the picture, the card goes beside it', async () => {
    await open({ type: 'stats' });
    const box = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.id === 'app' ? new DOMRect(0, 0, 812, 355) : new DOMRect(34, 150, 50, 50);
    });
    const size = (k: 'offsetHeight' | 'offsetWidth', n: number) => vi.spyOn(HTMLElement.prototype, k, 'get').mockReturnValue(n);
    const spies = [box, size('offsetHeight', 240), size('offsetWidth', 170)];
    try {
      fireEvent.click(row('telo').querySelector('.pic')!);
      expect((pop() as HTMLElement).style.left).toBe('94px');
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });

  it('its 🎯 and speaker still do only their own job', async () => {
    const ctl = await open({ type: 'ov', id: 'loje' });
    fireEvent.click(row('jelo').querySelector('.pin')!);
    expect(ctl.p.pins).toEqual(new Set(['jelo']));
    fireEvent.click(row('jelo').querySelector('.spk')!);
    expect(pop()).toBeNull();
    fireEvent.click(row('jelo').querySelector('.vg .pic, .pic')!);
    expect(pop()).toBeTruthy();
  });

  it("works for a particle's pattern, and every word in the list has something to show", async () => {
    await open({ type: 'ov', id: 'li' });
    fireEvent.click(row('li').querySelector('.ppat')!);
    expect(pop()!.querySelector('.hv.pt')).toBeTruthy();
    for (const k of ALL_WORDS) expect(hasHint(k), k).toBe(true);
  });

  it('the 🎯 in a row is 44px or more', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).toMatch(/\.srow>\.pin\{width:44px;height:44px/);
  });
});

// Joe, 2026-12-18: the unit banner's bar wasn't clear on its own, and the path didn't need its title.
describe('path header', () => {
  it('shows a lesson count on the unit banner and no nasin title', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    store.append([{ type: 'onboarded', t: Date.now() }]);
    const ctl = new Controller(store, seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    expect(screen.getByTestId('unit-banner').querySelector('.ucnt')!.textContent).toMatch(/^0\/\d+$/);
    expect(document.querySelector('.bar h1')).toBeNull();
  });
});

// Joe, 2026-12-18: "tap the tick" meant nothing with no tick on screen, and two hints overlapped.
describe('tour sentence step', () => {
  it('shows the real lesson check button, which checks the sentence, with one hint at a time', async () => {
    let done = 0;
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const wrap = (ok: boolean) => (
      <AppContext.Provider value={ctl}>
        <TilesStep done={() => done++} ok={ok} />
      </AppContext.Provider>
    );
    const { rerender } = render(wrap(false));
    const tile = (w: string) => [...document.querySelectorAll('.tiles .tile')].find((b) => b.textContent === w) as HTMLButtonElement;
    const placed = (w: string) => [...document.querySelectorAll('.line .tile')].find((b) => b.textContent === w) as HTMLButtonElement;
    // The bubble sits right under the block to tap (inside its wrapper).
    const tipUnder = (b: HTMLElement) => b.parentElement!.matches('.tgw') && b.nextElementSibling!.matches('.tcall');
    // The same ? + check row as under a lesson question (Joe: no lookalike tick).
    const tick = () => document.querySelector('.act.tact .row .btn:not(.q)') as HTMLButtonElement;
    expect(document.querySelector('.act.tact .row .btn.q')).toBeTruthy();
    expect(tick().disabled).toBe(true);
    const line = () => [...document.querySelectorAll('.line .tile')].map((b) => b.textContent).join(' ');
    const open = () => [...document.querySelectorAll<HTMLButtonElement>('.tile:not(.u)')].filter((b) => !b.disabled);
    // Joe, 2026-12-24: it starts with moku in the wrong place, to take back from the middle and put at the end.
    // Joe, 2026-12-18: one block at a time, tip under it; the others wait.
    expect(line()).toBe('jan moku li');
    expect(document.querySelectorAll('.tcall')).toHaveLength(1);
    expect(tipUnder(placed('moku'))).toBe(true);
    expect(open()).toEqual([placed('moku')]);
    fireEvent.click(placed('moku'));
    expect(line()).toBe('jan li');
    expect(document.querySelectorAll('.tcall')).toHaveLength(1);
    expect(tipUnder(tile('moku'))).toBe(true);
    expect(open()).toEqual([tile('moku')]);
    fireEvent.click(tile('moku'));
    expect(line()).toBe('jan li moku');
    expect(done).toBe(0); // placing blocks doesn't finish it
    expect(tick().disabled).toBe(false);
    expect(document.querySelectorAll('.tcall')).toHaveLength(1);
    fireEvent.click(tick());
    expect(done).toBe(1);
    rerender(wrap(true));
    expect(document.querySelectorAll('.tcall')).toHaveLength(1);
    // Back on a finished step: the built sentence, not an empty line (Codex, PR 27).
    cleanup();
    render(wrap(true));
    expect([...document.querySelectorAll('.line .tile')].map((b) => b.textContent).join(' ')).toBe('jan li moku');
  });
});

// Joe, 2026-12-24: the panel's → and the yellow Next both turned the page, which was confusing. The tour now goes
// through a lesson with the lesson's own buttons, from the path and back to it.
describe('the tour goes through a lesson with its own buttons', () => {
  const h = () => document.querySelector('.tour h2')!.textContent;
  const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
  const tap = (sel: string) => fireEvent.click(q(sel));
  const type = (v: string) => {
    fireEvent.change(q('.tact .in'), { target: { value: v } });
    fireEvent.submit(q('form.tact'));
  };
  let later = 0;
  const tapLater = (sel: string) => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + (later += 5000));
    tap(sel);
    now.mockRestore();
  };
  /** Taps the docked panel's own button once it's been up long enough to take a tap. */
  const on = () => {
    // One way on: the tour's Back and Next have made way, and Back is at the top.
    expect(q('.tfoot')).toBeNull();
    expect(q('.tback')).toBeTruthy();
    tapLater('.tour > .sheet > .btn, .tour > .act > .btn');
  };
  it('from the path to its end and back', async () => {
    sessionStorage.setItem(TOUR_AT_KEY, 'The path 2');
    await setup();
    tap('.nw.spot .node');
    const pages: [string, () => void][] = [
      ['A new word', () => tap('.pbr [aria-label="sitelen kama"]')],
      ['Choosing a picture', () => tap('.opt[aria-label=suno]')],
      ['Different pictures', () => (tap('.swp'), tap('.opt[aria-label=waso]'))],
      ['Only hearing a sentence', () => tap('.opt[aria-label="jan li moku e kili"]')],
      ["When you don't know", () => tap('.tact .q')],
      ['Typing an answer', () => type('suno')],
      ['One letter at a time', () => (tap('.tact .q'), type('kili'))],
      ['Marking a hard word', () => tap('.sheet .pin')],
      ['Building a sentence', () => (tap('.line .tpulse'), tap('.tiles .tpulse'), tap('.tact .btn:not(.q)'))],
    ];
    for (const [name, solve] of pages) {
      expect(h()).toBe(name);
      solve();
      expect(h()).toBe(name);
      on();
    }
    expect(h()).toBe('The end of a lesson');
    for (let k = 0; k < 3; k++) tapLater('.tscr .tpulse');
    expect(h()).toBe('The path');
    expect(q('.tcall').dataset.spot).toBe('o-tawa');
    expect(q('.nw.spot .node.dn')).toBeTruthy();
  });
  // Code review: this page opens with its panel up, and its → skipped the task.
  it('the target page waits for the target', async () => {
    sessionStorage.setItem(TOUR_AT_KEY, 'Marking a hard word 1');
    await setup();
    on();
    expect(h()).toBe('Marking a hard word');
    tap('.sheet .pin');
    on();
    expect(h()).not.toBe('Marking a hard word');
  });
  // Code review: the lit unit banner's name opened the real hint card, whose 🎯 saved a pin before getting started.
  it('words in the demo path and end screen open no hint card', async () => {
    for (const at of ['The path 1', 'The path 2', 'The end of a lesson 1']) {
      sessionStorage.setItem(TOUR_AT_KEY, at);
      await setup();
      const words = [...document.querySelectorAll('.tpath [data-h]')];
      expect(words.length).toBeGreaterThan(0);
      expect(words.filter((x) => !x.closest('[inert]'))).toEqual([]);
      cleanup();
    }
  });
  it('a wrong answer has its → too, to try again', async () => {
    sessionStorage.setItem(TOUR_AT_KEY, 'Typing an answer 1');
    await setup();
    type('moku');
    expect(q('.tour > .sheet.no')).toBeTruthy();
    on();
    expect(h()).toBe('Typing an answer');
    expect(q('.tour > .sheet')).toBeNull();
    type('suno');
    on();
    expect(h()).not.toBe('Typing an answer');
  });
  it('going back to an answered page shows its panel, with the way on', async () => {
    sessionStorage.setItem(TOUR_AT_KEY, 'Typing an answer 1');
    await setup();
    type('suno');
    on();
    // The second tap of a double tap on → lands on Back, and is ignored.
    const page = h();
    tap('.tfoot .btn.gh');
    expect(h()).toBe(page);
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + (later += 5000));
    tap('.tfoot .btn.gh');
    now.mockRestore();
    expect(h()).toBe('Typing an answer');
    expect(q('.tour > .sheet.ok')).toBeTruthy();
    on();
  });
});

// Joe, 2026-12-18: the green panel should say the right word again, with its hint and sound line.
describe('right-answer panel', () => {
  it('shows the answer word', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    const st = ctl.run!.step!;
    if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
    else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
    else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
    expect(document.querySelector('.sheet.ok .ans.okw')!.textContent).toContain(ctl.run!.fb!.txt);
  });
});

// Joe, 2026-12-18: the pinned unit banner belongs under the two practice buttons, not above them.
describe('path pinning order', () => {
  it('puts the practice buttons before the unit banner', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => {
      ctl.store.append([
        { type: 'unitPassed', t: 1, unit: STARTER_UNIT, stars: {} },
        { type: 'lessonDone', t: 1, lesson: 'o-open', stars: 3 },
      ]);
      ctl.act({ type: 'path' });
    });
    const mix = document.querySelector('.pcol > .mixrow')!;
    const banner = screen.getByTestId('unit-banner');
    expect(mix).toBeTruthy();
    expect(mix.compareDocumentPosition(banner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

// Joe, 2026-12-29: "could there be a per module practice where you just practice words from that module?"
describe("a unit's own practice", () => {
  it('starts from the button on its bar, once a word of it has been met', async () => {
    const ctl = await setup();
    const btn = () => screen.getByTestId('unit-banner').querySelector('button');
    const done = (id: string) => [
      ...(LESSONS.get(id)!.w ?? []).map((w) => ({ type: 'answer', t: 1, lesson: id, step: 'type', word: w, ok: true, typed: true, expected: w, given: w }) as const),
      { type: 'lessonDone', t: 1, lesson: id, stars: 3 } as const,
    ];
    ract(() => {
      ctl.store.append([{ type: 'onboarded', t: 1 }, ...done('nimi-open')]);
      ctl.act({ type: 'path' });
    });
    // The starter unit stays simple.
    expect(btn()).toBeNull();
    ract(() => {
      ctl.store.append([...done('moku'), ...done('ma'), { type: 'unitPassed', t: 1, unit: STARTER_UNIT, stars: {} }]);
      ctl.act({ type: 'path' });
    });
    tapSettled(btn()!);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.id).toBe(`practice-${STARTER_UNIT}`);
    const own = UNITS[STARTER_UNIT].ls.flatMap((l) => LESSONS.get(l)!.w ?? []);
    ctl.run!.lesson.w!.forEach((w) => expect(own).toContain(w));
  });

  it('has no button in a unit with nothing met', async () => {
    const ctl = await setup();
    render(
      <AppContext.Provider value={ctl}>
        <UnitBanner k={PATH_UNITS.length - 1} />
      </AppContext.Provider>,
    );
    expect(screen.getAllByTestId('unit-banner').at(-1)!.querySelector('button')).toBeNull();
  });

  it('is shown in the tour', () => {
    expect(tourSrc).toMatch(/<div className="tubar" inert>\s*<UnitBanner/);
  });
});

// Joe, 2026-12-18: the tour should show how to mark a hard word with the target button.
describe('tour pin step', () => {
  it("uses the answer panel's real pin button, without changing real progress", async () => {
    let done = 0;
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(
      <AppContext.Provider value={ctl}>
        <PinStep done={() => done++} ok={false} />
      </AppContext.Provider>,
    );
    const pin = document.querySelector('.sheet .pinr .pin') as HTMLButtonElement;
    expect(pin.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(pin);
    expect(done).toBe(1);
    expect(pin.getAttribute('aria-pressed')).toBe('true');
    expect(ctl.p.pins.size).toBe(0);
  });
});

// Joe, 2026-12-18: a one-picture question should be swiped like a card, not randomly swapped.
describe('one-picture typing question', () => {
  it('shows the picture browser, not the swap button', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now() - 864e5;
    store.append([{ type: 'answer', t, lesson: 'nimi-open', step: 'pick', word: 'waso', ok: true, typed: false, expected: 'waso', given: 'waso' }]);
    const ctl = new Controller(store, seeded(2));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    // Answer through the lesson until a one-picture typing question comes up.
    let g = 0;
    const one = () => {
      const st = ctl.run?.step;
      return st?.t === 'type' && st.sc.length === 1 && hasAlts(st.sc[0].k);
    };
    while (!one() && ctl.scr === 'les' && g++ < 80) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
      else if (st.t === 'build') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(one()).toBe(true);
    expect(document.querySelector('.card.tc .pbr')).toBeTruthy();
    expect(document.querySelector('.card.tc .swp')).toBeNull();
  });
});

// Joe, 2026-12-21: the sentence-picture question scrolled on a phone, its third choice under the ?.
// Its three choices share the room left on screen, and each scene is sized by its row's height too.
describe('sentence-picture choices fit on one screen', () => {
  it('scenes in the choices scale by --su, with their widest item in --mw', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'suli-lili' }));
    let g = 0;
    while (ctl.run?.step?.t !== 'pickS' && ctl.scr === 'les' && g++ < 80) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      else if (st.t === 'build') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.run!.step!.t).toBe('pickS');
    const opts = document.querySelectorAll('.opts.one > .opt');
    expect(opts.length).toBe(3);
    for (const o of opts) {
      const sc = o.querySelector<HTMLElement>('.scene')!;
      expect(Number(sc.style.getPropertyValue('--mw'))).toBeGreaterThan(0);
      for (const it of sc.querySelectorAll<HTMLElement>('.it')) expect(it.getAttribute('style')).toMatch(/var\(--su, 1cqw\)/);
    }
  });
});

// Joe, 2026-12-18: in the starter unit the only toki pona should be the words being learned.
describe('icon-first lesson text', () => {
  it("a new learner's instructions, feedback and path badges are icons only", async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    const visible = () => [...document.querySelectorAll('#app *')].filter((e) => !e.closest('.sr')).map((e) => e.childNodes).flatMap((n) => [...n]).filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join(' ');
    expect(visible()).not.toContain('o open!');
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    expect(visible()).not.toMatch(/o luka e sitelen|o pana e nimi/);
    expect(document.querySelector('.prompt')!.querySelector('[data-h]')).toBeNull();
    expect(document.querySelector('.prompt .sr')).toBeTruthy();
    const st = ctl.run!.step!;
    if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
    else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
    else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
    expect(visible()).not.toContain('pona!');
    expect(document.querySelector('.sheet h3')!.querySelector('[data-h]')).toBeNull();
  });
});

// Joe, 2026-12-18: the starter unit's typing box said "o sitelen..." before those words were learned.
// Placeholders and other text a learner reads count as interface words too.
describe('no interface words before they are learned, placeholders included', () => {
  it("a new learner's typing box shows only …", async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: `test-${STARTER_UNIT}` }));
    for (let n = 0; n < 40 && ctl.run?.step && ctl.run.step.t !== 'type'; n++) {
      const st = ctl.run.step;
      ract(() => (st.t === 'learn' || ctl.run!.fb ? ctl.act({ type: 'go' }) : ctl.act({ type: 'answer', kind: 'idk' })));
    }
    expect(ctl.run?.step?.t).toBe('type');
    const ph = [...document.querySelectorAll('input[placeholder]')].map((e) => e.getAttribute('placeholder'));
    expect(ph).toEqual(['…']);
  });
});

// Joe, 2026-12-18: after letter hints the purple "ni li:" panel didn't say whether it counted.
// ? and hints are misses, so they get the coral panel, with the answer.
describe('a hinted or ? answer looks like a miss', () => {
  it('purple helped panel (Joe, 2026-12-18: not red), no "ni li:"', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: `test-${STARTER_UNIT}` }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
    expect(document.querySelector('.sheet.hp')).toBeTruthy();
    expect(document.querySelector('.sheet.hp .back')).toBeTruthy(); // ↻: it comes back
    expect(document.body.textContent).not.toContain('ni li:');
  });
});

// Joe, 2026-12-27: "if you just get one letter wrong it counts as a purple".
describe('one letter wrong', () => {
  it('gets the purple panel with both spellings, and no da-ding', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: `test-${STARTER_UNIT}` }));
    let st = ctl.run!.step!;
    while (!(st.t === 'type' && st.a.length > 3)) {
      if (st.t !== 'learn') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
      st = ctl.run!.step!;
    }
    vi.mocked(say).mockClear();
    const a = st.a;
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: `${a}x` }));
    const panel = document.querySelector('.sheet.hp')!;
    expect(panel.querySelector('.qbdg')!.textContent).toBe('≈');
    expect(panel.querySelector('.cm.y')!.textContent).toContain(a);
    expect(panel.querySelector('.cm.n s')!.textContent).toBe(`${a}x`);
    expect(panel.querySelector('.ans')).toBeNull();
    expect(vi.mocked(say).mock.calls.some((c) => c[2])).toBe(false);
  });
  it('looks the same on the tour', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const step = STEPS.find((s) => s.h === 'Typing an answer')!;
    render(<AppContext.Provider value={ctl}>{step.task!(() => undefined, false)}</AppContext.Provider>);
    for (const [v, cls] of [['sumo', 'hp'], ['moku', 'no']]) {
      fireEvent.change(screen.getByLabelText('practice answer'), { target: { value: v } });
      fireEvent.submit(document.querySelector('form.tf')!);
      expect(document.querySelector(`.sheet.${cls}`), v).toBeTruthy();
    }
  });
});

// Bug (Joe, 2026-12-18): after the starter unit's test there was no way to retry the words you got wrong.
describe('starter test result', () => {
  it('offers to practise the missed words', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: `test-${STARTER_UNIT}` }));
    let g = 0;
    let missed = false;
    while (ctl.scr === 'les' && ctl.run!.step && g++ < 80) {
      const st = ctl.run!.step!;
      if (!missed && (st.t === 'pick' || st.t === 'type' || st.t === 'pickS')) {
        ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
        missed = true;
      } else if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      else if (st.t === 'build') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    // Joe, 2026-12-21: the practise button sits inside the red box, shown first, like a lesson's end screen.
    // Joe, 2026-12-21 (later): right words first, then the red box.
    expect([...document.querySelectorAll('.body .grp')].map((e) => e.className)).toEqual(['grp g sm', 'grp b']);
    const box = document.querySelector('.body .grp.b');
    const btn = box!.querySelector('.btn.prac') as HTMLButtonElement;
    expect(btn).toBeTruthy();
    // Joe, 2026-12-22: it covered the missed word. It sits under the words in their box, and the header is short.
    expect(btn.previousElementSibling!.className).toBe('chips');
    expect(document.querySelector('.hero.mini')).toBeTruthy();
    expect(document.querySelector('.act .btn.prac')).toBeNull();
    tapSettled(btn);
    expect(ctl.scr).toBe('les');
  });

  // Bug (Joe, 2026-12-21): a passed test had no button to take it again; it only showed after a fail.
  it.each([
    ['passed', true],
    ['failed', false],
  ])('offers to take the test again beside the yellow → when %s', async (_, pass) => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const id = `test-${STARTER_UNIT}`;
    ract(() => ctl.act({ type: 'les', id }));
    let g = 0;
    let missed = false;
    while (ctl.scr === 'les' && ctl.run!.step && g++ < 80) {
      const st = ctl.run!.step!;
      const q = st.t === 'pick' || st.t === 'type' || st.t === 'pickS' || st.t === 'build' || st.t === 'typeS';
      if (q && (!pass || !missed)) {
        ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
        missed = true;
      } else if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      else if (st.t === 'build') {
        const used = new Set<number>();
        for (const w of st.s.split(' ')) {
          const i = st.tiles.findIndex((t, j) => t === w && !used.has(j));
          used.add(i);
          ract(() => ctl.act({ type: 'tile', i }));
        }
        ract(() => ctl.act({ type: 'answer', kind: 'chk' }));
      }
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    expect(ctl.run!.pass).toBe(pass);
    const bar = document.querySelector('.act')!;
    const again = bar.querySelector('.btn.retk') as HTMLButtonElement;
    expect(again).toBeTruthy();
    expect(again.classList.contains('gh')).toBe(pass); // the small one after a pass
    // Beside → after a pass; after a fail it leads, full width above → (its label wrapped beside it, Joe 2026-12-21).
    expect(bar.classList.contains('two')).toBe(pass);
    expect(bar.firstElementChild).toBe(again);
    expect(bar.lastElementChild?.getAttribute('aria-label')).toBe('next');
    tapSettled(again);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.id).toBe(id);
  });
});

// Bug (Joe, 2026-12-18): after the starter unit the path had no top bar or practice buttons.
describe('path after the starter unit', () => {
  it('shows the practice buttons, stats and settings, and never scrolls the app frame', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const T = Date.now() - 3600e3;
    ctl.store.append([{ type: 'unitPassed', t: T, unit: STARTER_UNIT, stars: {} }]);
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'o-open' }));
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelector('.mixrow .btn.mixc')).toBeTruthy();
    expect(document.querySelector('.bar [aria-label="sona"]')).toBeTruthy();
    expect(document.querySelector('.bar [aria-label="settings"]')).toBeTruthy();
    expect(document.getElementById('app')!.scrollTop).toBe(0);
  });

  it('the app never calls scrollIntoView', () => {
    expect(appSrc).not.toContain('scrollIntoView');
  });
});

// Joe, 2026-12-18: ? in a typing question fills in one letter at a time.
describe('letter hints', () => {
  it('? fills the typing box one letter at a time in a lesson', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(2));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    for (let g = 0; g < 60 && ctl.run!.step && ctl.run!.step.t !== 'type'; g++) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    const st = ctl.run!.step!;
    expect(st.t).toBe('type');
    const a = (st as { a: string }).a;
    const q = document.querySelector('.act.tf .btn.q') as HTMLButtonElement;
    const t0 = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(t0 + 1000); // past the new question's ? settle time
    try {
      fireEvent.click(q);
      expect((document.getElementById('ans') as HTMLInputElement).value).toBe(a.slice(0, 1));
      expect(ctl.run!.fb).toBeNull();
      fireEvent.click(q);
      expect((document.getElementById('ans') as HTMLInputElement).value).toBe(a.slice(0, 2));
    } finally {
      now.mockRestore();
    }
  });

  it('the tour lets you try it', async () => {
    const done = vi.fn();
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(
      <AppContext.Provider value={ctl}>
        <LetterStep done={done} ok={false} />
      </AppContext.Provider>,
    );
    const q = document.querySelector('.btn.q') as HTMLButtonElement;
    fireEvent.click(q);
    fireEvent.click(q);
    const inp = document.querySelector('input.in') as HTMLInputElement;
    expect(inp.value).toBe('ki');
    fireEvent.change(inp, { target: { value: 'kili' } });
    fireEvent.submit(inp.closest('form')!);
    expect(done).toHaveBeenCalled();
  });
});

// Bug (Joe, 2026-12-18): a half-finished start reopened on the welcome page, then the tour's last page.
// Getting started is all or nothing: nothing is kept until it's finished.
describe('getting started is all or nothing', () => {
  const quiz = (ctl: Controller, n: number) => {
    for (let g = 0; g < n && ctl.scr === 'les'; g++) {
      ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
  };
  it('a new learner always opens on the tour from the start, even after seeing it', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(1));
    expect(ctl.scr).toBe('tour');
    expect(ctl.tourAtEnd).toBe(false);
  });
  it('closing the app before the first unit of the placement quiz is passed keeps nothing', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(1));
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    quiz(ctl, 1);
    expect(ctl.scr).toBe('les');
    // Unsaved, but the quiz itself sees its answers (code review).
    expect(Object.keys(ctl.p.words).length).toBeGreaterThan(0);
    expect(store.events).toHaveLength(0);
    // Settings and pins during the quiz show at once (Codex), and are kept only with the rest.
    const mute = ctl.p.mute;
    ract(() => ctl.act({ type: 'mute' }));
    expect(ctl.p.mute).toBe(!mute);
    ract(() => ctl.act({ type: 'pin', word: 'telo' }));
    expect(ctl.p.pins.has('telo')).toBe(true);
    expect(store.events).toHaveLength(0);
    // Nor does ✕, which only stops the quiz.
    ract(() => ctl.act({ type: 'path' }));
    expect(ctl.scr).toBe('mile');
    expect(store.events).toHaveLength(0);
    expect(store.progress.started).toBe(false);
    // Opening again starts over.
    expect(new Controller(store, seeded(1)).scr).toBe('tour');
  });
  it('finishing the placement quiz keeps it all', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(1));
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    quiz(ctl, 200);
    expect(ctl.scr).toBe('res');
    expect(ctl.p.started).toBe(true);
    expect(store.events.some((e) => e.type === 'answer')).toBe(true);
    expect(new Controller(store, seeded(1)).scr).toBe('path');
  });
  it('answering no counts as started, before any lesson answer', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(1));
    ract(() => ctl.act({ type: 'tourDone', then: 'new' }));
    expect(ctl.scr).toBe('les');
    expect(new Controller(store, seeded(1)).scr).toBe('path');
  });
});

// Bug (Joe, 2026-12-24): partway through the tour the page refreshed, and it was back on the Home Screen step.
describe('a page refresh part way through the tour', () => {
  const h = () => document.querySelector('.tour h2')!.textContent;
  const next = () => fireEvent.click(document.querySelector('.tfoot .btn.tready')!);
  /** A refresh: everything is gone but what the browser stores. */
  const refresh = async () => {
    cleanup();
    return setup();
  };
  it('carries on at the same step', async () => {
    await setup();
    next();
    next();
    const at = h();
    expect(at).not.toMatch(/Home Screen|Welcome/);
    await refresh();
    expect(h()).toBe(at);
  });
  it('at every step, every one about the path included', async () => {
    const bar = () => document.querySelector('.tour [role=progressbar]')!.getAttribute('aria-valuenow');
    await setup();
    sessionStorage.setItem(TOUR_AT_KEY, 'The path 7');
    await refresh();
    const n = Number(bar());
    expect(h()).toBe('The path');
    // Back through every step before it, refreshing at each.
    for (let k = n - 1; k > 0; k--) {
      fireEvent.click(document.querySelector('.tfoot .btn.gh, .tback')!);
      expect(bar()).toBe(String(k));
      await refresh();
      expect(bar()).toBe(String(k));
    }
  });
  it('is forgotten once getting started is finished', async () => {
    await setup();
    fireEvent.click(screen.getByText('Skip tour'));
    fireEvent.click(document.querySelector('.tans .no')!);
    expect(sessionStorage.getItem(TOUR_AT_KEY)).toBeNull();
  });
  it('goes to the start question from the first placement test, whose answers are not kept yet', async () => {
    const ctl = await setup();
    fireEvent.click(screen.getByText('Skip tour'));
    const q = h();
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    expect(ctl.scr).toBe('les');
    await refresh();
    expect(h()).toBe(q);
  });
  it('starts from the beginning when the app is opened afresh, or a step is gone', async () => {
    await setup();
    next();
    next();
    sessionStorage.clear(); // as closing the app does
    await refresh();
    expect(h()).toMatch(/Home Screen/);
    sessionStorage.setItem(TOUR_AT_KEY, 'A step since removed');
    await refresh();
    expect(h()).toMatch(/Home Screen/);
  });
  it('starts from the beginning after a full reset, and when opened from Settings', async () => {
    const ctl = await setup();
    fireEvent.click(screen.getByText('Skip tour'));
    fireEvent.click(document.querySelector('.tans .no')!);
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'tour' }));
    expect(h()).toMatch(/Home Screen/);
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'reset' }));
    expect(h()).toMatch(/Home Screen/);
  });
});

// Joe, 2026-12-18, many times over: tour demos must be the real lesson parts, shown, not described.
describe('every hands-on tour step uses the real lesson parts', () => {
  // A class from the real lesson screen that each hands-on step must contain.
  const REAL: Record<string, string> = {
    'Getting a hint': 'button.tword',
    // Without speech on the device (as in tests) the step says so instead.
    'Hearing a word': '.spk, .tsub',
    'How to say it': '.tg',
    // Laid out as in a lesson: instruction, the word, then the pictures (Joe, 2026-12-18).
    'Choosing a picture': '.prompt + .big + .opts .opt.tmark[aria-label=suno]',
    'Only hearing a sentence': '.prompt + .big.earq:has(.noear):has(.spk):has(.slow) + .opts.one .opt.tmark[aria-label="jan li moku e kili"]',
    'Typing an answer': '.prompt + .card.tc .pbr',
    'One letter at a time': '.prompt + .card.tc .pbr',
    "When you don't know": '.tpick:has(.prompt + .big + .opts) ~ .act .btn.q.wide',
    'Marking a hard word': '.sheet .pin',
    'Building a sentence': '.card.swc + .line + .tiles .tile',
    'A new word': '.pbr',
    'The end of a lesson': '.hero.mini ~ .body .grp.b .btn.prac',
    'Different pictures': '.prompt + .big .swp',
  };
  // Joe, 2026-12-24: the page gave waso as a word with one picture, beside soweli's four.
  it('the page on what a word covers shows both words as their real collages', () => {
    render(<>{STEPS.find((s) => s.h === 'One word, many things')!.body}</>);
    expect([...document.querySelectorAll('.tcell > .vg')].map((e) => e.children.length)).toEqual([4, 4]);
    expect(STEPS.some((s) => /one thing/.test(s.h))).toBe(false);
  });
  const tasks = STEPS.filter((s) => s.task);
  it('every task step is listed here, so a new one gets checked', () => {
    for (const s of tasks) if (s.h !== 'The path') expect(Object.keys(REAL)).toContain(s.h);
  });
  for (const [h, sel] of Object.entries(REAL)) {
    it(h, async () => {
      const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
      const st = STEPS.find((s) => s.h === h)!;
      render(<AppContext.Provider value={ctl}>{st.task!(() => undefined, false)}</AppContext.Provider>);
      expect(document.querySelector(sel)).toBeTruthy();
    });
  }
  // QA, 2026-12-18: the letter step showed a hinted answer green, but in lessons a hint is a miss (coral).
  it('a hinted answer in the letter step gets the purple helped panel, as in lessons', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const st = STEPS.find((s) => s.h === 'One letter at a time')!;
    render(<AppContext.Provider value={ctl}>{st.task!(() => undefined, true)}</AppContext.Provider>);
    expect(document.querySelector('.sheet.hp')).toBeTruthy();
    expect(document.querySelector('.sheet.ok')).toBeNull();
  });
  // Joe, 2026-12-18: the typing step said "you'll hear the word too", and nothing played.
  it('the tour reads answers out like a lesson', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    vi.mocked(say).mockClear();
    const st = STEPS.find((s) => s.h === 'Typing an answer')!;
    render(<AppContext.Provider value={ctl}>{st.task!(() => undefined, false)}</AppContext.Provider>);
    fireEvent.change(screen.getByLabelText('practice answer'), { target: { value: 'suno' } });
    fireEvent.submit(document.querySelector('form.tf')!);
    expect(vi.mocked(say)).toHaveBeenCalledWith('suno', ctl.p.mute, 'bell');
    cleanup();
    vi.mocked(say).mockClear();
    const pk = STEPS.find((s) => s.h === 'Choosing a picture')!;
    render(<AppContext.Provider value={ctl}>{pk.task!(() => undefined, false)}</AppContext.Provider>);
    fireEvent.click(document.querySelector('.opt[aria-label=suno]')!);
    expect(vi.mocked(say)).toHaveBeenCalledWith('suno', ctl.p.mute, 'bell');
  });
  // QA, 2026-12-18: a red box described the wrong-answer panel instead of showing it.
  it('a wrong typed answer shows the real coral panel', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const st = STEPS.find((s) => s.h === 'Typing an answer')!;
    render(<AppContext.Provider value={ctl}>{st.task!(() => undefined, false)}</AppContext.Provider>);
    fireEvent.change(screen.getByLabelText('practice answer'), { target: { value: 'moku' } });
    fireEvent.submit(document.querySelector('form.tf')!);
    expect(document.querySelector('.sheet.no s')?.textContent).toBe('moku');
  });
  it('a right answer shows the real green answer panel', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    const st = STEPS.find((s) => s.h === 'Choosing a picture')!;
    render(
      <AppContext.Provider value={ctl}>
        {st.task!(() => undefined, true)}
      </AppContext.Provider>,
    );
    // Docked like a lesson's (not a static card inside the page), so the page above stays in view (Joe, 2026-12-18).
    expect(document.querySelector('.sheet.ok .ans.okw')).toBeTruthy();
    expect(document.querySelector('.sheet.tsheet')).toBeNull();
  });
  it("the answer panel's 🎯 in a tour demo saves nothing", async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(1));
    const st = STEPS.find((s) => s.h === 'Choosing a picture')!;
    render(<AppContext.Provider value={ctl}>{st.task!(() => undefined, true)}</AppContext.Provider>);
    fireEvent.click(document.querySelector('.sheet .pin')!);
    expect(store.events).toHaveLength(0);
    // Nor can its word open the global hint card, whose 🎯 is real (Codex).
    expect(document.querySelector('.sheet [data-h]')).toBeNull();
  });
  it('the take-back hint names every block to take back', () => {
    expect(wrongHint(['li', 'moku', 'jan'], ['jan', 'li', 'moku'])).toBe('Wrong order: tap li, moku and jan in the line to take them back');
    expect(wrongHint(['jan', 'moku', 'li'], ['jan', 'li', 'moku'])).toBe('Wrong order: tap moku and li in the line to take them back');
  });
  it('no lone pictures standing in for a lesson screen', () => {
    expect(tourSrc).not.toContain('tpics small');
  });
});


// Joe, 2026-12-18: ? with the whole word already typed right should count it right, not as a hint.
describe('? on a right answer', () => {
  it('checks it as right', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(2));
    ctl.act({ type: 'les', id: 'nimi-open' });
    for (let g = 0; g < 60 && ctl.run!.step!.t !== 'type'; g++) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ctl.act({ type: 'answer', kind: 'opt', value: st.k });
      ctl.act({ type: 'go' });
    }
    const st = ctl.run!.step as { t: 'type'; a: string };
    expect(st.t).toBe('type');
    ctl.act({ type: 'letter', typed: st.a });
    expect(ctl.run!.fb!.ok).toBe(true);
  });
});

// Joe, 2026-12-18: the 🎯 sat loose at the bottom (put it with the wrong words), and there was no replay beside →.
describe('lesson end screen', () => {
  it('has practise-these inside the wrong-words box and replay beside next', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(2));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    let missed = false;
    for (let g = 0; g < 300 && ctl.scr === 'les'; g++) {
      const st = ctl.run!.step;
      if (st?.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st?.t === 'type') {
        ract(() => ctl.act({ type: 'answer', kind: 'chk', value: missed ? st.a : 'zz' }));
        missed = true;
      }
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    expect(document.querySelector('.grp.b .btn.prac')).toBeTruthy();
    expect(document.querySelector('.act .btn.prac')).toBeNull();
    const row = document.querySelector('.act.two')!;
    expect(row.querySelector('[aria-label=again]')).toBeTruthy();
    expect(row.querySelector('[aria-label=next]')).toBeTruthy();
    // Two separate boxes, not one inside the other (review, PR 28).
    expect(document.querySelector('.grp .grp')).toBeNull();
    expect(document.querySelector('.grp.g')).toBeTruthy();
    // Bug (Joe, 2026-12-21): wrong words came first; right words lead, the red box follows.
    expect([...document.querySelectorAll('.body .grp')].map((e) => e.className)).toEqual(['grp g sm', 'grp b']);
    // Practise, then replay that practice: it starts again with the same words (Codex, PR 28).
    ract(() => ctl.act({ type: 'prac' }));
    const w = ctl.run!.lesson.w;
    for (let g = 0; g < 300 && ctl.scr === 'les'; g++) {
      const st = ctl.run!.step;
      if (st?.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st?.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st?.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    expect(document.querySelectorAll('.grp')).toHaveLength(1); // a perfect round still lists its words
    tapSettled(document.querySelector('.act [aria-label=again]')!);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.lesson.w).toEqual(w);
  });
});

// Joe, 2026-12-18 (approved mockup): the path explained one circle at a time, on a real piece of the path.
describe('tour path walk', () => {
  const steps = STEPS.filter((s) => s.h === 'The path');
  const newCtl = async () => new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
  const show = (ctl: Controller, st: (typeof STEPS)[number]) =>
    render(<AppContext.Provider value={ctl}>{st.task ? st.task(() => undefined, false) : st.body}</AppContext.Provider>);

  it('lights one real part per step, with its tip', async () => {
    localStorage.clear();
    const ctl = await newCtl();
    const spots: string[] = [];
    for (const st of steps) {
      show(ctl, st);
      const walk = screen.getByTestId('path-walk');
      // The real path parts: its banner and unit sections.
      expect(walk.querySelector('[data-testid=unit-banner]')).toBeTruthy();
      expect(walk.querySelectorAll('section.unit .nw').length).toBeGreaterThan(4);
      const lit = walk.querySelectorAll('.nw.spot, .ubar.spot');
      expect(lit).toHaveLength(1);
      const tip = walk.querySelector<HTMLElement>('.tcall.tside')!;
      expect(tip.dataset.spot).toBe(lit[0].getAttribute('data-id') ?? 'unit');
      spots.push(tip.dataset.spot!);
      cleanup();
    }
    expect(spots).toEqual(['unit', 'o-tawa', 'o-tawa', 'review-1', 'learn-1', 'test-1', 'o-luka']);
    // Its made-up progress leaves no trace: no label counted as seen (Codex, PR 30).
    expect(localStorage.getItem('toki-pona-labels')).toBeNull();
  });
  // Joe, 2026-12-24: the recap was already finished in the picture, and the brain circle still locked.
  it('shows each circle in the state its tip talks about', async () => {
    const ctl = await newCtl();
    const states = steps.slice(1).map((st) => {
      show(ctl, st);
      const node = document.querySelector('.nw.spot .node')!;
      const state = ['cu', 'dn', 'lt'].find((c) => node.classList.contains(c));
      cleanup();
      return state ?? 'locked';
    });
    expect(states).toEqual(['cu', 'dn', 'cu', 'cu', 'cu', 'locked']);
  });
});

// Joe, 2026-12-24: show the end of a lesson, with its three ways on, in the tour.
describe('tour end of a lesson', () => {
  it('has you tap each button of the real end screen in turn, and saves nothing', async () => {
    sessionStorage.setItem(TOUR_AT_KEY, 'The end of a lesson 1');
    const ctl = await setup();
    const end = () => screen.queryByTestId('lesson-end');
    expect(end()!.querySelectorAll('.grp.b .chip')).toHaveLength(1);
    for (const [sel, says] of [
      ['.prac', /doesn't change the lesson's stars/],
      ['.retk', /more stars/],
      ['.act .btn:not(.retk)', /path/],
    ] as const) {
      const b = end()!.querySelector<HTMLButtonElement>(sel)!;
      expect([...end()!.querySelectorAll('button:not([inert])')]).toEqual([b]);
      expect(end()!.querySelectorAll('.tcall')).toHaveLength(1);
      expect(end()!.querySelector('.tcall')!.textContent).toMatch(says);
      tapSettled(b);
    }
    expect(end()).toBeNull();
    expect(ctl.store.events).toHaveLength(0);
    expect(ctl.scr).toBe('tour');
  });
  it('what it says about stars is true: practice never counts, and the best result is kept', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(3));
    ctl.act({ type: 'tourDone', then: 'new' });
    const play = (misses: number) => {
      while (ctl.scr === 'les') {
        const q = ctl.run!.step!;
        const right = q.t === 'pick' ? q.k : q.t === 'type' ? q.a : null;
        if (right !== null && misses-- <= 0) ctl.act({ type: 'answer', kind: q.t === 'pick' ? 'opt' : 'chk', value: right });
        else if (right !== null) ctl.act({ type: 'answer', kind: 'idk' });
        ctl.act({ type: 'go' });
      }
    };
    const id = ctl.run!.id;
    play(1);
    expect(ctl.p.stars[id]).toBe(2);
    ctl.act({ type: 'prac' });
    play(0);
    expect(ctl.p.stars[id]).toBe(2);
    ctl.act({ type: 'les', id });
    play(0);
    expect(ctl.p.stars[id]).toBe(3);
    ctl.act({ type: 'les', id });
    play(5);
    expect(ctl.p.stars[id]).toBe(3);
  });
});

// Joe, 2026-12-20: tapping the sentence blocks seemed unresponsive, and sometimes a tap did nothing until the next one.
// A long press (which shows a hint) whose click never came, as on iPhones, left the next tap swallowed.
describe('sentence blocks answer every tap', () => {
  async function toBuild() {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'li' }));
    while (ctl.run!.step!.t !== 'build') {
      const st = ctl.run!.step!;
      if (st.t === 'pick' || st.t === 'pickS' || st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
    return ctl;
  }
  const blocks = () => [...document.querySelectorAll<HTMLButtonElement>('.tiles .tile')];

  it('each tap places a block, even straight after a long press that sent no click', async () => {
    const ctl = await toBuild();
    // A button with a press-and-hold hint, held long enough to show it, then let go with no click.
    const held = document.createElement('button');
    held.innerHTML = '<span data-h="moku">moku</span>';
    document.querySelector('.body')!.append(held);
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(held.firstChild!, { isPrimary: true });
      ract(() => vi.advanceTimersByTime(600));
      fireEvent.pointerUp(held.firstChild!);
    } finally {
      vi.useRealTimers();
    }
    held.remove();
    fireEvent.pointerDown(blocks()[0], { isPrimary: true });
    fireEvent.click(blocks()[0]);
    expect(ctl.run!.arr).toEqual([0]);
    fireEvent.pointerDown(blocks()[1], { isPrimary: true });
    fireEvent.click(blocks()[1]);
    expect(ctl.run!.arr).toEqual([0, 1]);
    expect(document.querySelectorAll('.line .tile')).toHaveLength(2);
  });

  it('letting go of a hint still does not press its button when a second finger touched down', async () => {
    const ctl = await toBuild();
    const held = document.createElement('button');
    held.innerHTML = '<span data-h="moku">moku</span>';
    const pressed = vi.fn();
    held.addEventListener('click', pressed);
    document.querySelector('.body')!.append(held);
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(held.firstChild!, { isPrimary: true });
      ract(() => vi.advanceTimersByTime(600));
    } finally {
      vi.useRealTimers();
    }
    fireEvent.pointerDown(blocks()[0], { isPrimary: false });
    fireEvent.click(held.firstChild!);
    expect(pressed).not.toHaveBeenCalled();
    held.remove();
    expect(ctl.run!.arr).toEqual([]);
  });
});

// Bug (Joe, 2026-12-21): the icon-only replay's icon sat left of centre. An empty label still rendered
// and took the button's gap. Lbl renders nothing for no words.
describe('icon-only buttons', () => {
  it('render no empty label beside the icon', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(2));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    for (let g = 0; g < 300 && ctl.scr === 'les'; g++) {
      const st = ctl.run!.step;
      if (st?.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st?.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st?.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    const again = document.querySelector('.act [aria-label=again]')!;
    expect(again.classList.contains('lbl')).toBe(false);
    expect(again.children).toHaveLength(1); // just the ↻
  });
});

// Bug (Joe, 2026-12-21): after a shuffle round, replay's label "o pali sin" squashed into the small
// icon-only button, a tall narrow column. Only an icon-only replay is the small one.
describe('replay button size', () => {
  it.each([
    ['icon-only', false],
    ['labelled', true],
  ])('is wide only when its label shows (%s)', async (_, learned) => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(2));
    if (learned)
      ctl.store.append(
        ['pali', 'sin'].map((word) => ({ type: 'answer' as const, t: 1, lesson: 'x', step: 'pick' as const, word, ok: true, typed: false, expected: word, given: word })),
      );
    render(<App ctl={ctl} />);
    const play = (id: string) => {
      ract(() => ctl.act({ type: 'les', id }));
      for (let g = 0; g < 300 && ctl.scr === 'les'; g++) {
        const st = ctl.run!.step;
        if (st?.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
        else if (st?.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
        else if (st?.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
        else if (st?.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
        else if (st?.t === 'build') ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
        ract(() => ctl.act({ type: 'go' }));
      }
    };
    play('nimi-open'); // some words met, for the shuffle round to ask
    play(MIX_ID);
    expect(ctl.scr).toBe('done');
    expect(ctl.run!.id).toBe(MIX_ID);
    const again = document.querySelector('.act.two [aria-label=again]')!;
    expect(again.classList.contains('gh')).toBe(true);
    expect(again.classList.contains('lbl')).toBe(learned);
    // The stylesheet side is checked in contrast.test.ts ("replay button size").
  });
});

// Joe, 2026-12-21: "I click it, it doesn't respond, I click again and it answered the next question". The second
// tap meant for the panel's → landed on the next question's ?, in the same place. He asked for a delay on it.
describe("a new question's ?", () => {
  it('ignores taps for a moment, then answers', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'pick') ract(() => ctl.act({ type: 'go' }));
    const q = document.querySelector('.act .btn.q') as HTMLButtonElement;
    fireEvent.click(q);
    expect(ctl.run!.fb).toBeNull();
    const t0 = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(t0 + IDK_SETTLE_MS + 10);
    try {
      fireEvent.click(q);
    } finally {
      now.mockRestore();
    }
    expect(ctl.run!.fb).not.toBeNull();
  });
});

// Joe, 2026-12-21: "tomo li suli" showed a faded person; now a faded copy of the house, with an
// arrow pointing up between them for suli (lili has no arrow).
describe('suli and lili scenes', () => {
  it('suli shows an up arrow between the thing and its faded copy; lili does not', () => {
    const { container, unmount } = render(<Scene items={sceneOf('tomo li suli')} />);
    const kids = [...container.querySelector('.scene')!.children].map((e) => e.getAttribute('class'));
    expect(kids).toEqual(['it', 'sup', 'it ref']);
    unmount();
    render(<Scene items={sceneOf('jan li lili')} />);
    expect(document.querySelector('.scene .sup')).toBeNull();
  });
});

// User experience test, 2026-12-22 (Joe: fix all of these).
describe('sentence pictures', () => {
  // moku's fish made "jan li moku e kili" a person, a fish and an apple; lukin's reader and lape's bed added a person.
  it('never swap to a picture that reads as another thing or person', () => {
    const bad = ['fish', 'reading', 'bed', 'rotten', 'devil', 'rain'];
    for (const k of ['moku', 'lukin', 'lape', 'ike', 'telo']) for (let v = 0; v < 12; v++) expect(bad).not.toContain(sentPic(k, v));
    const { container } = render(
      <AltCtx.Provider value={() => 1}>
        <Scene items={sceneOf('jan li moku e kili')} />
      </AltCtx.Provider>,
    );
    const art = (body: string) => render(<Svg100 body={body} />).container.querySelector('svg')!.innerHTML;
    const shown = [...container.querySelectorAll('.it svg')].map((e) => e.innerHTML);
    // Joe, 2026-12-29: moku there is the same person, eating the same fruit.
    expect(shown[1]).toBe(art(eatingAct(['jan5'], 'pear')));
    expect(shown[1]).not.toBe(art(D.moku));
    expect(shown[2]).toBe(art(D.pear)); // kili still takes its other pictures
  });

  // Joe, 2026-12-29: "in the context of eating it should show eating pictures".
  it('moku is someone eating or drinking as the action, and food as the thing', () => {
    const art = (body: string) => render(<Svg100 body={body} />).container.querySelector('svg')!.innerHTML;
    const row = (s: string, v = 0) =>
      [...render(<AltCtx.Provider value={() => v}><Scene items={sceneOf(s)} /></AltCtx.Provider>).container.querySelectorAll('.it svg')].map((e) => e.innerHTML);
    for (let v = 0; v < 5; v++) {
      expect(row('jan li moku', v)[1]).toBe(art(eatingAct([sentPic('jan', v)], undefined, undefined, v)));
      // The same food as in the picture of the whole sentence above it (code review).
      const food = [D.moku, D.burger, D.pizza, D.sandwich][v % 4];
      for (const b of [together('jan li moku', (k) => sentPic(k, v), v)!, eatingAct([sentPic('jan', v)], undefined, undefined, v)]) expect(b, `${v}`).toContain(food.slice(-120));
      expect(row('soweli li moku e telo', v)[1]).toBe(art(eatingAct([sentPic('soweli', v)], sentPic('telo', v))));
      // In a colour, the bird is always the main one.
      expect(row('waso pimeja li moku e kili', v)[1]).toBe(art(eatingAct(['waso'], sentPic('kili', v), 'pimeja')));
      expect(row('moku li seli', v)[0]).toBe(art(D.moku));
    }
    expect(eatingAct(['jan'])).not.toMatch(/undefined|NaN/);
    // The li and e cards too: "jan li moku" is someone eating.
    expect(HPAT.li).toEqual(['jan', 'li', 'eating']);
    expect(HPAT.e).toEqual(['eating', 'e', 'kili']);
  });

  it('kalama is whoever makes the sound as the action, and a sound as the thing', () => {
    const art = (body: string) => render(<Svg100 body={body} />).container.querySelector('svg')!.innerHTML;
    for (let v = 0; v < 5; v++) {
      const row = (s: string) =>
        [...render(<AltCtx.Provider value={() => v}><Scene items={sceneOf(s)} /></AltCtx.Provider>).container.querySelectorAll('.it svg')].map((e) => e.innerHTML);
      expect(row('pipi li kalama')[1]).toBe(art(loudAct(sentPic('pipi', v))));
      expect(row('sina kute e kalama')[2]).toBe(art(D.kalama));
    }
  });

  it('a word on its own still shows all its pictures', () => {
    expect([0, 1].map((v) => altPic('moku', v))).toEqual(['moku', 'fish']);
  });
});

describe('the li and e cards', () => {
  it('show each example word by word on one line, one picture a word, never a grid', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'e' }));
    expect(ctl.run!.step!.t).toBe('rule');
    const cards = document.querySelectorAll('.body > .card');
    expect(cards.length).toBe(2);
    for (const c of cards) {
      expect(c.querySelectorAll('.gl > .gw').length).toBe(5);
      expect(c.querySelector('.vg, .scene')).toBeNull();
    }
  });
});

describe('stories', () => {
  it('a long sentence word by word takes two rows', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'toki-soweli' }));
    expect(ctl.run!.step!.t).toBe('see');
    expect(document.querySelectorAll('.gl.two > .gw').length).toBe(7);
    expect(document.querySelector('.scene svg.whole')).toBeTruthy();
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).toMatch(/\.gl\.two\{flex-wrap:wrap/);
  });
  // Check, 2026-12-23: under a scene with an orange cat, soweli was a cow, a fox or a panda.
  it('the words under a scene show what is in it, whatever pictures the lesson is on', () => {
    const art = (k: string, body = D[k]) => render(<Svg100 body={body} />).container.querySelector('svg')!.innerHTML;
    for (const s of new Set(ORDER.flatMap((id) => LESSONS.get(id)!.s ?? []).filter((x) => SCENED.has(x)))) {
      const { container, unmount } = render(
        <AppContext.Provider value={{ p: emptyProgress() } as never}>
          <AltCtx.Provider value={() => 3}>
            <Gl s={s} />
          </AltCtx.Provider>
        </AppContext.Provider>,
      );
      // Not the ones drawn in a colour or as many of a thing: those are painted and counted as the sentence says.
      const plain = (i: number) => !coloursIn(s.split(' '))[i] && !countsIn(s.split(' '))[i];
      for (const [i, g] of [...container.querySelectorAll('.gw')].entries()) {
        const w = g.getAttribute('data-say')!;
        const pic = g.querySelector('svg.pic')?.innerHTML;
        // moku as the action is whoever does it, in their main picture too, eating.
        const eat = doingIn(s.split(' '), i);
        if (eat) expect(pic, `${w} in ${s}`).toBe(art('', eatingAct(eat.by.map((k) => sentPic(k, 0)), eat.e && sentPic(eat.e, 0), eat.c)));
        else if (pic && D[w] && plain(i)) expect(pic, `${w} in ${s}`).toBe(art(SHOWN_AS[s]?.[w] ?? sentPic(w, 0)));
      }
      unmount();
    }
  });
  // Code review, 2026-12-23: "kili li jo e selo" always has its orange, so its purple button changed nothing.
  it('the swap button only shows where it changes a picture', () => {
    const drawn = (s: string, v: number) => {
      const { container, unmount } = render(
        <AltCtx.Provider value={() => v}>
          <Together s={s} items={sceneOf(s)} />
        </AltCtx.Provider>,
      );
      const h = container.innerHTML;
      unmount();
      return h;
    };
    for (const s of new Set(ORDER.flatMap((id) => LESSONS.get(id)!.s ?? [])))
      if (canSwap({ t: 'typeS', s })) expect([1, 2, 3].some((v) => drawn(s, v) !== drawn(s, 0)), s).toBe(true);
    expect(canSwap({ t: 'typeS', s: 'kili li jo e selo' })).toBe(false);
  });
  it('an orange has orange peel, in its scene and in its words', () => {
    for (const v of [0, 1, 2, 3]) {
      const { container, unmount } = render(
        <AltCtx.Provider value={() => v}>
          <Scene items={sceneOf('kili li jo e selo')} />
        </AltCtx.Provider>,
      );
      const orange = render(<Svg100 body={D.orange} />).container.querySelector('svg')!.innerHTML;
      expect(container.querySelector('.it svg')!.innerHTML, String(v)).toBe(orange);
      unmount();
    }
  });
  it('its overview shows its scenes', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'ov', id: 'toki-soweli' }));
    expect(document.querySelectorAll('.ovw .srow svg.whole')).toHaveLength(4);
  });
  it('a long sentence offers five words to pin, with room for their pictures', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'toki-jan' }));
    for (let i = 0; i < 60 && ctl.run!.step!.t !== 'pickS'; i++) {
      const st = ctl.run!.step!;
      if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      else if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.run!.step!.t).toBe('pickS');
    ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
    expect(document.querySelectorAll('.pinr .pw')).toHaveLength(5);
    expect(document.querySelector('.big.long')).toBeTruthy();
  });
});

describe('a after something', () => {
  // Joe, 2026-12-30: "Does pona a have the wrong context picture for a". The answer panel still had the face (code review).
  it('is its ! in the answer panel too, and its face by itself', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const chips = (st: Step) => {
      ract(() => ctl.act({ type: 'les', id: 'o-a' }));
      ctl.run!.steps = [st];
      ctl.run!.i = 0;
      ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      return document.querySelector('.pinr')!.innerHTML;
    };
    const bang = 'rotate(7 50 55)';
    expect(chips({ t: 'pickS', s: 'pona a', o: ['pona a', 'o lape', 'ni li seme'] } as Step)).toContain(bang);
    expect(chips(typeStep('a', ['pona a']))).toContain(bang);
    expect(chips({ t: 'pick', k: 'a', o: ['a', 'moku', 'kili'] } as Step)).not.toContain(bang);
  });
});

describe('typing questions', () => {
  it('are ready to type in without a tap on the box', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(document.activeElement?.id).toBe('ans');
  });
  // Joe, 2026-12-24: the picture fills the room over the keyboard, and doesn't jump about as the keyboard opens.
  it('are laid out for the keyboard as they open', async () => {
    aPhone();
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const app = document.getElementById('app')!;
    localStorage.setItem(KB_KEY, JSON.stringify([[`${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`, 475]]));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      expect(app.classList.contains('kb')).toBe(false);
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(app.classList.contains('kb')).toBe(true);
    expect(app.style.getPropertyValue('--kbh')).toBe('475px');
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: (ctl.run!.step as { a: string }).a }));
    expect(app.classList.contains('kb')).toBe(false);
    // Joe, 2026-12-28: "Why has this image shrunk so much after I answered it". The picture keeps that layout, until the next step.
    expect(app.classList.contains('kept')).toBe(true);
    // Claude review, 2026-12-28: ✕ keeps the answered question for later, but the path isn't laid out for it.
    const id = ctl.run!.id;
    ract(() => ctl.act({ type: 'path' }));
    expect(app.classList.contains('kept')).toBe(false);
    ract(() => ctl.act({ type: 'les', id }));
    ract(() => ctl.act({ type: 'go' }));
    expect(app.classList.contains('kept')).toBe(false);
    localStorage.removeItem(KB_KEY);
    notAPhone();
  });
  it('keep their usual layout once answered if no keyboard was up', async () => {
    // A tall page and no touch screen: no keyboard comes up.
    vi.stubGlobal('visualViewport', Object.assign(new EventTarget(), { height: 900, scale: 1 }));
    const tall = vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(900);
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(document.getElementById('app')!.classList.contains('kb')).toBe(false);
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: (ctl.run!.step as { a: string }).a }));
    expect(ctl.run!.fb?.ok).toBe(true);
    expect(document.getElementById('app')!.classList.contains('kept')).toBe(false);
    tall.mockRestore();
    vi.unstubAllGlobals();
  });
  // Joe, 2026-12-29: "Goes smol". With the keyboard put away before answering, the picture's card shrank to its pictures.
  it('keep the picture its size when the keyboard is put away', async () => {
    aPhone();
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const app = document.getElementById('app')!;
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    ctl.run!.steps.splice(1, 0, { t: 'type', sc: [{ k: 'kili' }], q: '_', a: 'kili' }, { t: 'pick', k: 'kili', o: ['kili', 'telo', 'suno', 'soweli'] });
    ract(() => ctl.act({ type: 'go' }));
    expect(app.classList.contains('kb')).toBe(true);
    ract(() => document.getElementById('ans')!.blur());
    await ract(() => new Promise((r) => setTimeout(r, 300)));
    expect(app.classList.contains('kb')).toBe(false);
    expect(app.classList.contains('kept')).toBe(true);
    // Back in the box: over the keyboard again.
    ract(() => document.getElementById('ans')!.focus());
    expect(app.classList.contains('kb')).toBe(true);
    expect(app.classList.contains('kept')).toBe(false);
    ract(() => document.getElementById('ans')!.blur());
    await ract(() => new Promise((r) => setTimeout(r, 300)));
    // Answered after that, it's still the same size, and the next question starts afresh.
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: 'kili' }));
    expect(app.classList.contains('kept')).toBe(true);
    ract(() => ctl.act({ type: 'go' }));
    expect(ctl.run!.step!.t).toBe('pick');
    expect(app.classList.contains('kept')).toBe(false);
    notAPhone();
  });
  // Code review, 2026-12-24: turned on its side with the keyboard up, an iPad kept the upright layout.
  it('drop the keyboard layout on a page as wide as a computer', async () => {
    aPhone();
    const view = Object.assign(new EventTarget(), { height: 1180, scale: 1 });
    vi.stubGlobal('visualViewport', view);
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const app = document.getElementById('app')!;
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(app.classList.contains('kb')).toBe(true);
    const wide = vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({ matches: q.includes('min-width:1000px'), addEventListener() {}, removeEventListener() {} }) as never);
    ract(() => void view.dispatchEvent(new Event('resize')));
    expect(app.classList.contains('kb')).toBe(false);
    expect(app.classList.contains('kept')).toBe(false);
    wide.mockRestore();
    // Claude review, 2026-12-29: turned after the keyboard was put away, too.
    ract(() => void view.dispatchEvent(new Event('resize')));
    expect(app.classList.contains('kept')).toBe(true);
    const again = vi.spyOn(window, 'matchMedia').mockImplementation((q) => ({ matches: q.includes('min-width:1000px'), addEventListener() {}, removeEventListener() {} }) as never);
    ract(() => void view.dispatchEvent(new Event('resize')));
    expect(app.classList.contains('kept')).toBe(false);
    again.mockRestore();
    vi.unstubAllGlobals();
    notAPhone();
  });
  // Code review, 2026-12-24: with the taller picture above it, a word's hint opened half behind the keyboard.
  it('a hint card opened while typing stays over the keyboard', async () => {
    aPhone();
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1));
    render(<App ctl={ctl} />);
    const app = document.getElementById('app')!;
    localStorage.setItem(KB_KEY, JSON.stringify([[`${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`, 475]]));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    ctl.run!.steps[ctl.run!.i] = { t: 'type', sc: sceneOf('jan li moku'), q: 'jan li _', a: 'moku' };
    ract(() => ctl.refresh());
    const word = document.querySelector<HTMLElement>('.sent [data-h=jan]')!;
    word.getBoundingClientRect = () => ({ left: 150, width: 40, top: 270, bottom: 304 }) as DOMRect;
    const tall = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(307);
    fireEvent.click(word);
    expect(app.classList.contains('kb')).toBe(true);
    const at = parseFloat(document.getElementById('pop')!.style.top);
    expect(at).toBeGreaterThanOrEqual(8);
    expect(at + 307).toBeLessThanOrEqual(475);
    tall.mockRestore();
    localStorage.removeItem(KB_KEY);
    notAPhone();
  });
});

// User experience test, 2026-12-22, second batch (Joe: fix everything you found).
describe('second batch of experience test fixes', () => {
  const open = async (n: number) => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(n));
    render(<App ctl={ctl} />);
    return ctl;
  };
  const right = (ctl: Controller) => {
    const st = ctl.run!.step!;
    if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
    else if (st.t === 'pickS') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.s }));
    else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
    else if (st.t === 'typeS') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.s }));
    else if (st.t === 'build') {
      for (const w of st.s.split(' ')) ract(() => ctl.act({ type: 'tile', i: st.tiles.findIndex((t, j) => t === w && !ctl.run!.arr.includes(j)) }));
      ract(() => ctl.act({ type: 'answer', kind: 'chk' }));
    }
  };

  it('tour instructions are never in the red that means wrong', () => {
    for (const s of STEPS) {
      if (!s.task || s.h === 'The path') continue;
      const ctl = new Controller({ progress: emptyProgress(), events: [] } as unknown as ProgressStore, seeded(1));
      const { container, unmount } = render(<AppContext.Provider value={ctl}>{s.task(() => undefined, false)}</AppContext.Provider>);
      expect(container.querySelector('.tcall.no'), s.h).toBeNull();
      unmount();
    }
  });

  it('a lesson left with ✕ picks up where it was, and another lesson starts afresh', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'new' }));
    for (let k = 0; k < 4; k++) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    const { i } = ctl.run!;
    expect(i).toBe(4);
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(ctl.run!.i).toBe(i);
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'les', id: 'moku' }));
    expect(ctl.run!.i).toBe(0);
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(ctl.run!.i).toBe(0);
  });

  // Joe, 2026-12-27: a redo next to the cross, with a check first.
  const redo = () => document.querySelector<HTMLElement>('.bar .agb');
  const askBtn = (k: 'on' | 'again') => document.querySelector<HTMLElement>(`[data-ask=${k}]`)!;

  it('↻ beside ✕ shows once something is answered, asks, and only then starts the lesson again', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'new' }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    expect(redo()).toBeNull();
    right(ctl);
    expect(redo()!.previousElementSibling!.getAttribute('aria-label')).toBe('weka');
    // As it comes in it has no class of the answer box's (`in`), which stretched it over the progress bar (pitfall 139).
    expect([...redo()!.classList]).toEqual(['ib', 'agb', 'popn']);
    ract(() => ctl.act({ type: 'go' }));
    const { run } = ctl;
    const { i } = run!;
    fireEvent.click(redo()!);
    // Icons only until its words are learned, and the focus is on carrying on, not on the question behind.
    expect(document.querySelector('.ask .w')).toBeNull();
    expect(document.activeElement).toBe(askBtn('on'));
    // A double tap doesn't go through.
    fireEvent.click(askBtn('again'));
    expect(ctl.run).toBe(run);
    tapSettled(askBtn('on'));
    expect(document.querySelector('.ask')).toBeNull();
    expect([ctl.run, ctl.run!.i]).toEqual([run, i]);
    // Android's back button closes it and stays in the lesson.
    fireEvent.click(redo()!);
    ract(() => ctl.act({ type: 'path' }));
    expect([ctl.scr, ctl.asking]).toEqual(['les', false]);
    const events = ctl.store.events.length;
    fireEvent.click(redo()!);
    tapSettled(askBtn('again'));
    expect(ctl.run).not.toBe(run);
    expect([ctl.run!.id, ctl.run!.i, ctl.run!.asked, ctl.scr]).toEqual([run!.id, 0, false, 'les']);
    expect(redo()).toBeNull();
    // The word answered right isn't taught again; the other two are (Joe, 2026-12-29).
    const first = run!.steps.find((s) => s.t === 'pick')!;
    const cards = ctl.run!.steps.flatMap((s) => (s.t === 'learn' ? [s.k] : []));
    expect(cards).toHaveLength(2);
    expect(cards).not.toContain(first.k);
    // What was answered still counts.
    expect(ctl.store.events.length).toBe(events);
  });

  it('carrying on puts the focus and what was typed back in the answer box', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'new' }));
    while (ctl.run!.step!.t !== 'type') {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    const box = () => document.getElementById('ans') as HTMLInputElement;
    fireEvent.change(box(), { target: { value: 'te' } });
    // As a browser does: the tap itself moves the focus to the button.
    redo()!.focus();
    fireEvent.click(redo()!);
    expect(document.activeElement).not.toBe(box());
    tapSettled(askBtn('on'));
    expect(document.activeElement).toBe(box());
    expect(box().value).toBe('te');
  });

  // Code review, 2026-12-27.
  const clocked = async () => {
    const at = { t: Date.now() };
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage()), seeded(1), () => at.t);
    render(<App ctl={ctl} />);
    return { ctl, at };
  };
  it('a second tap on carry on or start again does not answer the question behind', async () => {
    const { ctl, at } = await clocked();
    ract(() => ctl.act({ type: 'new' }));
    while (ctl.run!.step!.t === 'learn') ract(() => ctl.act({ type: 'go' }));
    right(ctl);
    ract(() => ctl.act({ type: 'go' }));
    ract(() => ctl.act({ type: 'ask' }));
    ract(() => ctl.act({ type: 'carryOn' }));
    right(ctl);
    expect(ctl.run!.fb).toBeNull();
    at.t += 1000;
    right(ctl);
    expect(ctl.run!.fb).toBeTruthy();
  });

  it('a lesson left on its first question, missed, still says it carries on, and ▶ never looks like ↻', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    ctl.run!.steps.splice(0, ctl.run!.steps.findIndex((s) => s.t === 'pick'));
    ract(() => ctl.refresh());
    ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
    vi.spyOn(ctl.run!, 'progress', 'get').mockReturnValue(0);
    fireEvent.click(redo()!);
    expect(askBtn('on').querySelector('.pbit i')).toBeTruthy();
    expect(askBtn('again').querySelector('.pbit i')).toBeNull();
    // Carrying on from an answer panel goes back to its →.
    tapSettled(askBtn('on'));
    expect(document.activeElement).toBe(document.querySelector('.sheet > .btn'));
    ract(() => ctl.act({ type: 'path' }));
    expect(ctl.partDone('nimi-open')).not.toBeNull();
    // Not on the tour's demo path.
    ract(() => ctl.act({ type: 'tour' }));
    expect(document.querySelector('.tour .node .pbit')).toBeNull();
  });

  // o too (Codex, PR 106).
  it.each(['lukin', 'sin', 'o'])('start again? never gives away a word being typed: %s', async (k) => {
    const ctl = await open(1);
    ctl.store.append(['lukin', 'sin'].map((w) => ({ type: 'answer' as const, t: Date.now(), lesson: 'nimi-open', step: 'type' as const, word: w, ok: true, typed: true, expected: w, given: w })));
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    ctl.run!.asked = true;
    ctl.run!.steps[0] = { t: 'type', sc: [{ k }], q: '_', a: k };
    ract(() => ctl.refresh());
    fireEvent.click(redo()!);
    const ask = document.querySelector('.ask')!;
    expect(ask.querySelector('h3')!.textContent).toBe('?');
    expect(ask.outerHTML).not.toContain('lukin sin');
  });

  it('a faded-words review that comes first keeps the place of the lesson behind it', async () => {
    const { ctl, at } = await clocked();
    ract(() => ctl.act({ type: 'new' }));
    let g = 0;
    while (ctl.scr === 'les' && g++ < 80) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    const id = currentLesson(ctl.p)!;
    ract(() => ctl.act({ type: 'les', id }));
    for (let k = 0; k < 5; k++) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    const { run } = ctl;
    ract(() => ctl.act({ type: 'path' }));
    const due = vi.spyOn(ctl, 'needsReview').mockReturnValue(true);
    expect(ctl.partDone(id)).toBeNull();
    at.t += 60 * 864e5;
    ract(() => ctl.act({ type: 'les', id }));
    expect(ctl.run!.id).toBe('review-due');
    ract(() => ctl.act({ type: 'path' }));
    due.mockReturnValue(false);
    ract(() => ctl.act({ type: 'les', id }));
    expect(ctl.run).toBe(run);
  });

  it('a review started again is the same review, with the same words', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    let g = 0;
    while (ctl.scr === 'les' && g++ < 80) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    ract(() => ctl.act({ type: 'weak' }));
    const { id, lesson } = ctl.run!;
    right(ctl);
    ract(() => ctl.act({ type: 'ask' }));
    ract(() => ctl.act({ type: 'again' }));
    expect(ctl.run!.asked).toBe(false);
    expect(ctl.run!.id).toBe(id);
    expect([...ctl.run!.lesson.w!].sort()).toEqual([...lesson.w!].sort());
  });

  it('the placement quiz has no ↻', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    right(ctl);
    expect(ctl.run!.asked).toBe(true);
    expect(redo()).toBeNull();
  });

  // Joe, 2026-12-27: "is it obvious that when you resume a lesson you are resuming it". Nothing said so.
  it('a lesson left part way shows how far it got on the path, and its bar fills up to there', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'new' }));
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelector('.node .pbit')).toBeNull();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(document.querySelector('.prog.rs')).toBeNull();
    for (let k = 0; k < 5; k++) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelectorAll('.node .pbit').length).toBe(1);
    expect(document.querySelector('.node.cu .go .pbit')).toBeTruthy();
    ract(() => ctl.act({ type: 'ov', id: 'nimi-open' }));
    expect(document.querySelector('.act .pbit')).toBeTruthy();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    expect(document.querySelector('.prog.rs')).toBeTruthy();
    right(ctl);
    ract(() => ctl.act({ type: 'go' }));
    expect(document.querySelector('.prog.rs')).toBeNull();
  });

  it('a missed sentence in the e lesson lists the sentence, not every word in it', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'les', id: 'e' }));
    let missed = '';
    let g = 0;
    while (ctl.scr === 'les' && g++ < 80) {
      const st = ctl.run!.step!;
      if (!missed && st.t === 'pickS') {
        missed = st.s;
        ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.o.find((x) => x !== st.s)! }));
      } else right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    const red = [...document.querySelectorAll('.grp.b .chip')];
    expect(red.length).toBe(1);
    expect(red[0].textContent).toContain(missed);
    expect(document.querySelector('.grp.b .prac')).toBeTruthy();
  });

  it('the sound line fills its gap once a sentence is answered', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'les', id: 'li' }));
    let g = 0;
    while (!(ctl.run!.step!.t === 'type' && (ctl.run!.step as { q: string }).q !== '_') && g++ < 40) {
      right(ctl);
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(document.querySelector('.sph')!.textContent).toContain('_');
    right(ctl);
    expect(document.querySelector('.sph')!.textContent).not.toContain('_');
  });

  it('placement counts its own tests, and the results leave no unit number out', async () => {
    const ctl = await open(1);
    ract(() => ctl.act({ type: 'tourDone', then: 'test' }));
    expect(document.querySelector('.plu')!.textContent).toContain(`1 / ${UNITS.filter((u) => u.ls.some((id) => LESSONS.get(id)!.chk)).length}`);
    let g = 0;
    while (ctl.scr !== 'res' && g++ < 200) {
      if (ctl.scr === 'mile') ract(() => ctl.act({ type: 'placeOn' }));
      if (ctl.run!.place === STARTER_UNIT) right(ctl);
      else ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('res');
    expect([...document.querySelectorAll('.urow .un')].map((e) => e.textContent)).toEqual(['1', '2', '3']);
    expect([...document.querySelectorAll('.urow')].map((e) => e.className)).toEqual(['urow g', 'urow nx', 'urow rd']);
  });
});

// Joe, 2026-12-22: typing a whole sentence, once its kind has been built from blocks.
describe('typing a whole sentence', () => {
  const S = 'jan li lukin e waso';
  async function open(known: string[] = []) {
    vi.mocked(say).mockClear();
    const ctl = await setup();
    ract(() => {
      ctl.store.append(known.map((word) => ({ type: 'answer', t: 1, lesson: 'x', step: 'type', word, ok: true, typed: true, expected: word, given: word }) as const));
      ctl.act({ type: 'les', id: 'lukin' });
      ctl.run!.steps = [{ t: 'typeS', s: S }, { t: 'pick', k: 'waso', o: ['waso', 'kili'] }];
      ctl.runSerial++;
      ctl.refresh();
    });
    return ctl;
  }
  const box = () => document.getElementById('ans') as HTMLInputElement;

  it('shows the picture and an instruction, never the words', async () => {
    await open(['pana', 'toki', 'lukin', 'sitelen', 'waso', 'jan']);
    expect(document.querySelectorAll('.card .scene .it')).toHaveLength(3);
    expect(document.querySelector('.prompt.ps')!.textContent).toContain('o pana e toki');
    expect(document.activeElement).toBe(box());
    // The check button's "o lukin" would give a word away.
    expect(document.querySelector('#sub')!.textContent).not.toContain('lukin');
    expect(document.querySelector('.body')!.textContent).not.toMatch(/waso|jan/);
  });
  it('its instruction is icon-only until its words are learned', async () => {
    await open();
    expect(document.querySelector('.prompt.ps svg')).toBeTruthy();
    expect(document.querySelector('.prompt.ps .w')).toBeNull();
  });
  it('typed right: the green panel with the sentence, the da-ding, then the sentence read out', async () => {
    await open();
    fireEvent.change(box(), { target: { value: 'Jan li lukin e waso.' } });
    fireEvent.submit(box().form!);
    expect(document.querySelector('.sheet.ok .okw')!.textContent).toContain(S);
    expect(say).toHaveBeenLastCalledWith(S, false, 'bell');
    expect(box()).toBeNull();
  });
  it('wrong: shows the sentence over what was typed, with no da-ding', async () => {
    await open();
    fireEvent.change(box(), { target: { value: 'jan lukin waso' } });
    fireEvent.submit(box().form!);
    expect(document.querySelector('.sheet.no .cm.y')!.textContent).toContain(S);
    expect(document.querySelector('.sheet.no .cm.n')!.textContent).toContain('jan lukin waso');
    expect(say).toHaveBeenLastCalledWith(S, false, undefined);
  });
  it('? fills in the next letter, and the answer then counts as helped', async () => {
    const now = vi.spyOn(Date, 'now');
    const t = Date.now();
    await open();
    now.mockReturnValue(t + IDK_SETTLE_MS + 1000);
    fireEvent.change(box(), { target: { value: 'jan li' } });
    fireEvent.click(document.querySelector('.act .q')!);
    expect(box().value).toBe('jan li l');
    fireEvent.change(box(), { target: { value: S } });
    fireEvent.submit(box().form!);
    expect(document.querySelector('.sheet.hp')).toBeTruthy();
    now.mockRestore();
  });
  // Joe, 2026-12-23: another true sentence is right, then the more exact one shows.
  it('another true sentence is right, shown with the more exact one', async () => {
    const ctl = await open();
    ract(() => {
      ctl.run!.steps = [{ t: 'typeS', s: 'kili li pona' }];
      ctl.runSerial++;
      ctl.refresh();
    });
    fireEvent.change(box(), { target: { value: 'moku li pona' } });
    fireEvent.submit(box().form!);
    expect(document.querySelector('.sheet.ok .also')!.textContent).toContain('moku li pona');
    expect(document.querySelector('.sheet.ok .okw')!.textContent).toContain('kili li pona');
    expect(say).toHaveBeenLastCalledWith('kili li pona', false, 'bell');
  });
});

// Joe, 2026-12-23: a wrong choice that also shows the word asked.
describe('picture choices never show the word asked by accident', () => {
  it('water is never beside a sunset over the sea or a swimming duck', async () => {
    const ctl = await setup();
    const word = (w: string) => ({ type: 'answer', t: 1, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w }) as const;
    ract(() => ctl.store.append(['telo', 'suno', 'waso', 'jan'].map(word)));
    const svg = (k: string) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      e.innerHTML = D[k];
      return e.innerHTML;
    };
    for (let n = 0; n < 12; n++) {
      ract(() => {
        ctl.act({ type: 'les', id: 'nimi-open' });
        ctl.run!.steps = [{ t: 'pick', k: 'telo', o: ['telo', 'suno', 'waso'] }];
        ctl.runSerial++;
        ctl.refresh();
      });
      for (let i = 0; i < 4; i++) {
        const html = document.querySelector('.opts')!.innerHTML;
        for (const bad of ['sunset', 'duck']) expect(html.includes(svg(bad)), bad).toBe(false);
        fireEvent.click(document.querySelector('.swp')!);
      }
    }
  });
});

// Joe, 2026-12-23: "should there be a symbol for li and e? Otherwise it just looks like 3 things."
describe('signs for li and e', () => {
  const signs = (el: ParentNode) => [...el.querySelectorAll('[data-sign]')].map((e) => e.getAttribute('data-sign'));
  const at = async (step: Step) => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'e' }));
    ctl.run!.steps = [step];
    ract(() => ctl.refresh());
    return ctl;
  };
  const S = 'soweli li moku e telo';

  it('stand between the pictures they join, and mi and sina get no li', () => {
    const kinds = (s: string) => {
      const { container, unmount } = render(<Scene items={sceneOf(s)} />);
      const k = [...container.querySelector('.scene')!.children].map((e) => e.getAttribute('data-sign') ?? 'pic');
      unmount();
      return k;
    };
    expect(kinds(S)).toEqual(['pic', 'li', 'pic', 'e', 'pic']);
    expect(kinds('kili li pona')).toEqual(['pic', 'li', 'pic']);
    expect(kinds('mi moku')).toEqual(['pic', 'pic']);
    expect(kinds('mi lukin e sina')).toEqual(['pic', 'pic', 'e', 'pic']);
  });

  it('show on an example sentence, above its li and e too', async () => {
    await at({ t: 'see', s: S });
    expect([...document.querySelectorAll('.gl .gw')].filter((g) => g.querySelector('[data-sign]')).map((g) => g.getAttribute('data-say'))).toEqual(['li', 'e']);
  });

  it.each<Step>([
    { t: 'build', s: S, tiles: ['e', 'telo', 'soweli', 'li', 'moku'] },
    { t: 'typeS', s: S },
  ])('show from the start in $t, with only the pictures and signs in the card, and stay once answered', async (step) => {
    // Joe, 2026-12-23: "Don't you need it in those so you know what you're typing?"
    const ctl = await at(step);
    const sizes = () => [...document.querySelectorAll<HTMLElement>('.scene .it')].map((e) => e.getAttribute('style'));
    const before = sizes();
    expect(signs(document.querySelector('.scene')!)).toEqual(['li', 'e']);
    // The words themselves still wait for the answer.
    expect(document.querySelector('.body > .card')!.textContent).toBe('');
    expect(document.querySelector('.sheet')).toBeNull();
    ract(() => ctl.act({ type: 'answer', kind: 'idk' }));
    expect(signs(document.querySelector('.scene')!)).toEqual(['li', 'e']);
    expect(sizes()).toEqual(before);
  });

  it("show from the start in the tour's sentence step, as in a lesson", async () => {
    const ctl = await setup();
    const { container } = render(
      <AppContext.Provider value={{ ctl, p: ctl.p, run: null, act: () => undefined } as never}>
        <TilesStep done={() => undefined} ok={false} />
      </AppContext.Provider>,
    );
    expect(signs(container.querySelector('.scene')!)).toEqual(['li']);
  });

  // Joe, 2026-12-23: hidden when only one choice had >>, the pictures weren't clear. "Keep the >> in those."
  it('always show on picture choices, before and after answering, even when only one has them', async () => {
    const o = ['mi moku', 'sina lape', 'mi lukin e sina'];
    const ctl = await at({ t: 'pickS', s: o[2], o });
    const each = () => [...document.querySelectorAll('.opts > .opt')].map((e) => signs(e));
    expect(each()).toEqual([[], [], ['e']]);
    ract(() => ctl.act({ type: 'answer', kind: 'opt', value: o[2] }));
    expect(each()).toEqual([[], [], ['e']]);
  });

  it('show while typing one word, since the sentence already has its li and e', async () => {
    await at({ t: 'type', sc: sceneOf(S), q: 'soweli li _ e telo', a: 'moku' });
    expect(signs(document.querySelector('.scene')!)).toEqual(['li', 'e']);
  });
});

// Joe, 2026-12-25: "accidentally did the double click and clicked ? on the next lesson". A double tap on an end
// screen's → opened the path, and the second tap landed on the next lesson's ? there.
describe('the path just after it opens', () => {
  it("ignores a tap on a lesson's ? or circle for a moment, then takes it", async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'tour' }));
    ract(() => ctl.act({ type: 'tourDone', then: 'new' }));
    ract(() => ctl.act({ type: 'path' }));
    expect(ctl.scr).toBe('path');
    const q = document.querySelector('.qb') as HTMLButtonElement;
    const node = document.querySelector('button.node') as HTMLButtonElement;
    fireEvent.click(q);
    fireEvent.click(node);
    expect(ctl.scr).toBe('path');
    tapSettled(q);
    expect(ctl.scr).not.toBe('path');
  });
});

// Joe, 2026-12-29, of "ona li jo e kili" as three pictures: "you could show the person holding the fruit".
describe('a sentence in one picture', () => {
  const at = async (step: Step) => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'jo' }));
    ctl.run!.steps = [step];
    ract(() => ctl.refresh());
    return ctl;
  };
  const S = 'ona li jo e kili';
  const whole = () => document.querySelector('.both > .whole');
  const row = () => [...document.querySelectorAll('.both .scene .pic')].map((e) => e.innerHTML);
  const drawn = (b: string) => render(<svg dangerouslySetInnerHTML={{ __html: b }} />).container.firstElementChild!.innerHTML;

  it('every sentence of the jo lesson has one', () => {
    expect(LESSONS.get('jo')!.s!.every(hasTogether)).toBe(true);
  });
  it('sits above the row, in every question that shows the sentence', async () => {
    const steps: Step[] = [
      { t: 'type', sc: sceneOf(S), q: '_ li jo e kili', a: 'ona' },
      { t: 'typeS', s: S },
      { t: 'build', s: S, tiles: S.split(' ') },
    ];
    for (const st of steps) {
      await at(st);
      expect(whole(), st.t).toBeTruthy();
      expect(whole()!.nextElementSibling!.className, st.t).toBe('scene');
      expect(row(), st.t).toHaveLength(3);
      cleanup();
    }
  });
  it('has the same person and thing as the row, and the swap button moves both on', async () => {
    await at({ t: 'typeS', s: S });
    const seen = new Set<string>();
    for (let v = 0; v < 4; v++) {
      const [who, , fruit] = row();
      const w = ['ona', 'ona2', 'ona3', 'ona4'].find((k) => drawn(D[k]) === who)!;
      const f = ['kili', 'pear', 'tomato', 'kiwi'].find((k) => drawn(D[k]) === fruit)!;
      const fits = [0, 1, 2].some((pose) => drawn(together(S, (k) => (k === 'ona' ? w : f), pose)!) === whole()!.innerHTML);
      expect(fits, `${w} ${f}`).toBe(true);
      seen.add(whole()!.innerHTML);
      fireEvent.click(document.querySelector('.swp')!);
    }
    expect(seen.size).toBe(4);
  });
  // "Shouldn't this still have the individual picture words" (Joe, 2026-12-29, of "tomo li suli" as only a big and a small hut).
  it('a sentence drawn as one scene has its words one by one under it too, in every question', async () => {
    const all = [...new Set(ORDER.flatMap((id) => LESSONS.get(id)!.s ?? []))].filter((s) => sceneOf(s).some((i) => i.whole || i.f));
    expect(all).toContain('tomo li suli');
    expect(all.length).toBeGreaterThan(30);
    for (const s of all) {
      const ws = s.split(' ');
      const steps: Step[] = [
        { t: 'typeS', s },
        { t: 'build', s, tiles: ws },
        { t: 'type', sc: sceneOf(s), q: ['_', ...ws.slice(1)].join(' '), a: ws[0] },
      ];
      for (const st of steps) {
        await at(st);
        const under = document.querySelector('.both > .one + .scene')!;
        expect(under, `${st.t} ${s}`).toBeTruthy();
        expect(under.querySelectorAll('.pic'), `${st.t} ${s}`).toHaveLength(ws.filter((w) => !['li', 'e', 'en'].includes(w)).length);
        expect([...under.querySelectorAll('.sgn')].map((e) => e.getAttribute('data-sign')), `${st.t} ${s}`).toEqual(ws.filter((w) => ['li', 'e', 'en'].includes(w)));
        cleanup();
      }
    }
  }, 60000);
  it('the words under a scene match it, and the swap button moves both on or is not there', async () => {
    const first = (q: string) => document.querySelector(`${q} .pic`)!.innerHTML;
    await at({ t: 'typeS', s: 'tomo li suli' });
    const seen = new Set<string>();
    for (let v = 0; v < 4; v++) {
      expect(first('.one + .scene')).toBe(first('.one'));
      seen.add(first('.one'));
      fireEvent.click(document.querySelector('.swp')!);
    }
    expect(seen.size).toBe(4);
    cleanup();
    for (const s of SCENED) expect(canSwap({ t: 'typeS', s }), s).toBe(false);
  });
  it('gives the word blocks its room on a short screen', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).toMatch(/@media \(max-height:600px\) and \(orientation:portrait\)\{\.body:has\(>\.tiles\) \.both>\.scene\{display:none\}\}/);
  });
  // "and maybe there should be a few different combined pics to help with the context"
  it('is four pictures when the sentence is first met, the first one like the words under it', async () => {
    for (const s of Object.keys(TOGETHER)) {
      await at({ t: 'see', s });
      const four = [...document.querySelectorAll('.four > .whole')].map((e) => e.innerHTML);
      expect(new Set(four).size, s).toBe(4);
      expect(four.join(''), s).not.toMatch(/undefined|NaN/);
      expect([0, 1].map((n) => drawn(together(s, (k) => sentPic(k, 0), n)!)), s).toContain(four[0]);
      cleanup();
    }
  }, 30000);
  // "Where is the wan in the bottom picture" (Joe, 2026-12-31, of "jan wan li jo e kili mute"): one person was drawn just like
  // jan by itself. Leaving any word out of a sentence has to change its row of pictures, or that word isn't in it.
  it('every word of a sentence shows in its row of pictures', () => {
    const row = (s: string) => {
      const items = sceneOf(s).some((x) => x.whole || x.f) ? wordsOf(s) : sceneOf(s);
      const { container } = render(<Scene items={items} v={0} />);
      const html = container.innerHTML;
      cleanup();
      return html;
    };
    const unseen: string[] = [];
    for (const s of new Set([...LESSONS.values()].flatMap((l) => [...(l.s ?? []), ...Object.values(l.pr ?? {}).flat(2)]))) {
      const ws = s.split(' ');
      const all = row(s);
      ws.forEach((w, i) => ws.length > 1 && row(ws.filter((_, j) => j !== i).join(' ')) === all && unseen.push(`${w} in "${s}"`));
    }
    expect(unseen).toEqual([]);
    expect(row('jan wan li jo e kili mute').match(/data-one/g)).toHaveLength(1);
    expect(row('jan li jo e kili mute')).not.toContain('data-one');
  });
  // "Maybe need the 1 in the big picture too" (Joe, 2027-01-01, of the same sentence): only the row under it said wan.
  it('wan said of a thing shows its 1 in the picture of the whole sentence too', () => {
    const counted = (s: string) => / wan\b/.test(s) && !/\bnanpa wan\b/.test(s);
    const big = [...Object.keys(TOGETHER).filter(counted).flatMap((s) => fourOf(s).map((b) => [s, b])), ...Object.entries(SCENES).filter(([s]) => counted(s))];
    expect(new Set(big.map(([s]) => s))).toEqual(new Set(['jan wan li jo e kili mute', 'mi jo e kili wan taso', 'soweli wan li lape', 'mi moku e kili wan', 'tomo wan li loje']));
    for (const [s, b] of big) expect(b.match(/data-one/g), s).toHaveLength(1);
  });
  // "The wan finger looks like it's pointing" (Joe, 2027-01-01).
  it('no picture of wan is a raised finger', () => {
    const nail = 'fill="#ffdcc4"';
    expect(D.tuHand).toContain(nail);
    for (const k of ['wan', ...VAR.wan]) for (const a of ALT[k]) expect(D[a], a).not.toContain(nail);
  });
  // "Is this image meant to look like that" (Joe, 2026-12-31): two ducks asleep on orange sofas, each still on its strip of water,
  // with an orange beak that couldn't be seen.
  it('an animal in a scene leaves its own scenery behind', () => {
    const water = 'M5 80q11.25-7', branch = 'M8 78Q50 72 92 77', sofa = 'M-38 97v4M38 97v4';
    const palm = 'M43 71Q44 46 57 27';
    expect(D.duck).toContain(water);
    expect(D.parrot).toContain(branch);
    expect(D.island).toContain(palm);
    let ducks = 0;
    for (const s of Object.keys(TOGETHER))
      for (let v = 0; v < 20; v++)
        for (const n of [0, 1]) {
          const pic: Record<string, string> = {};
          const b = together(s, (k) => (pic[k] = sentPic(k, v)), n)!;
          expect(b, `${s} ${v}`).not.toContain(water);
          expect(b, `${s} ${v}`).not.toContain(palm);
          if (!/\blape\b/.test(s)) expect(b, `${s} ${v}`).not.toContain(branch);
          else if (pic.waso === 'duck' && !pic.soweli) {
            ducks++;
            expect(b).not.toContain(sofa);
          }
        }
    expect(ducks).toBeGreaterThan(0);
  });
  // "Did you do these combined images everywhere suitable?", then "Why doesn't this have the combined image" (Joe, 2026-12-29 and
  // 30, of "ona li jo e ijo"). It was let off by a pattern that covered whole kinds of sentence, so nobody saw it was missing.
  // Each sentence is decided on by itself: a new one fails here until it has a picture, or a line in this list with a reason.
  it('every sentence has one, apart from those listed here by name', () => {
    const like = (...s: string[]) => s.map((x) => [x, 'what something is like: nothing happens, and the row shows the thing and what is said of it']);
    const ALONE: Record<string, string> = Object.fromEntries([
      ...like('kili li pona', 'telo li ike', 'jan li pona', 'soweli li ike', 'jan nanpa wan li pona', 'sijelo sina li pona', 'ilo li pona', 'telo seli li pona'),
      ...like('moku li seli', 'telo li lete', 'kon li lete', 'len li jaki', 'kiwen li wawa', 'poki li pakala', 'kasi li moli', 'soweli li nasa', 'jan nasa li musi', 'kili li suwi', 'esun li open'),
      ...['kili li loje', 'waso li laso', 'kasi li laso', 'kili li jelo', 'soweli li pimeja', 'soweli li walo', 'waso li pimeja', 'tomo li walo', 'len li laso', 'sike li jelo'].map((x) => [x, 'the thing is already drawn in its colour in the row']),
      ['kili li jo e selo', "selo's own picture in the row is already a fruit with its peel"],
      ['pona a', 'a feeling about anything at all: a scene would say what about'],
      ['ni li nanpa seme', 'asks for a number, and a scene would only be the row again'],
      ...['mi en sina li sama', 'mi en sina li ante', 'ona li sama mi'].map((x) => [x, 'compares two people, who are already side by side in the row, and alike they would not be the ones in it']),
    ]);
    const none = [...new Set(PATH_UNITS.flatMap((u) => UNITS[u].ls).flatMap((id) => LESSONS.get(id)?.s ?? []))].filter((s) => !sceneOf(s).some((i) => i.whole || i.f) && !hasTogether(s));
    expect(none.filter((s) => !ALONE[s])).toEqual([]);
    // Nor a line for one that has a picture now, or is gone.
    expect(Object.keys(ALONE).filter((s) => !none.includes(s))).toEqual([]);
  });
  it('is drawn for every picture its words can have in the row', () => {
    for (const s of Object.keys(TOGETHER)) {
      const seen = new Set<string>();
      for (let v = 0; v < 8; v++) {
        const b = together(s, (k) => sentPic(k, v), v)!;
        expect(b, `${s} ${v}`).toBeTruthy();
        expect(b, `${s} ${v}`).not.toMatch(/undefined|NaN/);
        seen.add(b);
      }
      if (nounsOf(s).some((k) => sentPic(k, 1) !== sentPic(k, 0))) expect(seen.size, s).toBeGreaterThan(1);
    }
  });
  it('has the same thing as the row when its picture is not the main one', () => {
    // Code review: a rainbow over a row with a palette, and a drum over a row with a loudspeaker.
    for (let n = 0; n < 4; n++) {
      for (const k of ['kule', 'palette', 'rainbow']) expect(together('mi lukin e kule', (w) => (w === 'mi' ? w : k), n)).toContain(D[k]);
      expect(together('sina kute e kalama', (w) => w, n)).toContain(D.kalama);
      // Code review: always a drop and an apple, over a row with a wave and a pear.
      for (const w of ['wave', 'pear']) expect(together('o pana e telo anu kili', (x) => (x === 'telo' ? 'wave' : 'pear'), n)).toContain(D[w].replace(/^(<ellipse[^>]*>)+/, ''));
    }
  });
  it('has the same mama as the row', () => {
    // Code review: a brown-skinned mum over a light-skinned one, who changed her top when the learner wore purple.
    for (let top = 0; top < 9; top++) {
      wear({ ...START_LOOK, top });
      const b = mine(together('mi olin e mama mi', (k) => k, 0)!);
      expect(b).toContain('#8a4a22');
      expect(b).toContain('#8e5bd1');
    }
    wear(null);
  });
  it('never has an animal alone that could be another kind', () => {
    // Joe, 2026-12-29, of a lone chicken for waso: "easily confused right?"
    for (const [s, { four }] of Object.entries(TOGETHER)) expect(four.join(' '), s).not.toMatch(/chicken|penguin|turtle|snake|spider/);
  });
  it('the person in red is only the learner when the sentence is about mi, sina or ona', async () => {
    wear(START_LOOK);
    await at({ t: 'typeS', s: 'jan li moku e kili' });
    expect(whole()!.innerHTML).toBe(drawn(together('jan li moku e kili', (k) => k, 0)!));
    wear(null);
  });
  it('someone asleep, in a picture of animals too, has their eyes closed', () => {
    for (const k of ['owl', 'panda', 'soweli']) {
      const b = together(k === 'owl' ? 'waso li lape' : 'soweli li lape', () => k, 0)!;
      const eyes = D[k].match(/<circle cx="(39|40|41|41\.5)" cy="(31|35\.5|40)" r="(1\.4|2\.5|6)" fill="#2a1636"\s*\/>/)![0];
      expect(b, k).not.toContain(eyes);
    }
  });
  // "maybe this could be made more clear so it doesn't get confused with jan or sina"
  it('mi, sina and ona side by side come straight after the card for ona', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'jo' }));
    const i = ctl.run!.steps.findIndex((s) => s.t === 'learn' && s.k === 'ona');
    expect(ctl.run!.steps[i + 1]).toEqual({ t: 'among', k: 'ona', a: ['mi', 'sina', 'ona'] });
    await at(ctl.run!.steps[i + 1]);
    expect([...document.querySelectorAll('.among .card')].map((e) => e.querySelector('mark, .pl > :first-child')!.textContent)).toEqual(['mi', 'sina', 'ona']);
    expect(document.querySelector('.among mark')!.textContent).toBe('ona');
  });
});

// Joe, 2026-12-30: what o and a mean came across in stories, not in a card and rows of pictures.
describe('o and a are taught by stories', () => {
  const said = () => document.querySelector('.tale .said')!.textContent;
  const on = () => [...document.querySelectorAll('.frames button')].findIndex((b) => b.classList.contains('on'));
  const button = () => document.querySelector<HTMLElement>('.act .btn')!;
  const open = async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'o-a' }));
    while (ctl.run!.step!.t !== 'tale') ract(() => ctl.act({ type: 'go' }));
    return ctl;
  };
  it('plays by itself, and stops at its last picture', async () => {
    vi.useFakeTimers();
    try {
      const ctl = await open();
      const i = ctl.run!.i;
      expect(said()).toContain('o pana e kili');
      expect(document.querySelector('.tale mark')!.textContent).toBe('o');
      for (const n of [0, 1, 2, 2]) {
        expect(on()).toBe(n);
        ract(() => void vi.advanceTimersByTime(2300));
      }
      expect(ctl.run!.i).toBe(i);
      fireEvent.click(button());
      expect(ctl.run!.i).toBe(i + 1);
      expect(on()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
  it('the button goes through its pictures, then on, but not on a double tap', async () => {
    const ctl = await open();
    const i = ctl.run!.i;
    fireEvent.click(button());
    fireEvent.click(button());
    expect(on()).toBe(2);
    fireEvent.click(button());
    expect(ctl.run!.i).toBe(i);
    await new Promise((r) => setTimeout(r, 400));
    fireEvent.click(button());
    expect(ctl.run!.i).toBe(i + 1);
  });
  // Code review: it went on talking with the app in the background, and cut off a sentence being heard again.
  it('waits while the app is away, and once its bubble is tapped', async () => {
    vi.useFakeTimers();
    const see = vi.spyOn(document, 'visibilityState', 'get');
    const go = (s: 'hidden' | 'visible') => ract(() => (see.mockReturnValue(s), void document.dispatchEvent(new Event('visibilitychange'))));
    try {
      await open();
      go('hidden');
      ract(() => void vi.advanceTimersByTime(9000));
      expect(on()).toBe(0);
      go('visible');
      ract(() => void vi.advanceTimersByTime(9000));
      expect(on()).toBe(0);
      fireEvent.click(button());
      expect(on()).toBe(1);
      fireEvent.click(document.querySelectorAll('.frames button')[0]);
      fireEvent.click(document.querySelector('.tale .said .spk')!);
      ract(() => void vi.advanceTimersByTime(9000));
      expect(on()).toBe(0);
    } finally {
      see.mockRestore();
      vi.useRealTimers();
    }
  });
  it('a picture tapped stays', async () => {
    vi.useFakeTimers();
    try {
      await open();
      fireEvent.click(document.querySelectorAll('.frames button')[1]);
      ract(() => void vi.advanceTimersByTime(9000));
      expect(on()).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
  // "there was no << or whatever for li was there? And I don't remember there being a symbol for happy"
  it('its scenes always come with their row of pictures and signs', async () => {
    const vs = LESSONS.get('o-a')!.vs![0];
    const ctl = await open();
    ctl.run!.steps = [{ t: 'pickS', s: vs.s[0], o: vs.o, vs: true }];
    ctl.run!.i = 0;
    ract(() => ctl.refresh());
    for (const k of vs.o) {
      const o = document.querySelector(`.opt[aria-label="${k}"]`)!;
      expect(o.querySelector('.whole'), k).toBeTruthy();
      expect(!!o.querySelector('[data-sign=li]'), k).toBe(k.includes(' li '));
    }
  });
  // Joe, 2026-12-30, with a screenshot: "This reads confusingly". Scene and row ran on as one line: a person, a cat, a bed, a cat, !, a moon.
  it('a choice between scenes keeps the row on its own strip, and nobody only stands by', async () => {
    const ctl = await open();
    for (const v of LESSONS.get('o-a')!.vs!) {
      ctl.run!.steps = [{ t: 'pickS', s: v.s[0], o: v.o, vs: true }];
      ctl.run!.i = 0;
      ract(() => ctl.refresh());
      for (const k of v.o) {
        const o = document.querySelector(`.opt[aria-label="${k}"]`)!;
        expect(o.querySelectorAll('.cho>.whole'), k).toHaveLength(1);
        expect(o.querySelector('.cho>.chr>.scene [data-sign], .cho>.chr>.scene .it'), k).toBeTruthy();
        // The hair everyone in a scene has. (Someone with their food is there to show how it is.)
        if (/^soweli li \w+$/.test(k)) expect(o.querySelector('.whole')!.innerHTML, k).not.toContain('M34 32C31 19');
      }
    }
  });
});

// Joe, 2027-01-01: "I can't tell what ale means", of a crowd with a ring round it.
describe('ale is told apart from mute', () => {
  const drawn = (b: string) => render(<svg dangerouslySetInnerHTML={{ __html: b }} />).container.firstElementChild!.innerHTML;
  const show = async (st: Step) => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'en-ale' }));
    ctl.run!.steps = [st];
    ctl.run!.i = 0;
    ract(() => ctl.refresh());
    return ctl;
  };
  it('each pair changes only how many, with some left with mute and none with ale', () => {
    const is: Record<string, [string, string]> = { kili: [noSh(D.piniCore), noSh(KILI)], tomo: [inColour('tomo', 'loje'), inColour('tomo', 'walo')], soweli: ['#3aa0ff', '#d9cfe3'] };
    const n = (s: string, x: string) => s.split(x).length - 1;
    for (const pair of LESSONS.get('en-ale')!.pr!.ale) {
      expect(pair[0].replace('mute', 'ale')).toBe(pair[1]);
      const [yes, no] = is[Object.keys(is).find((k) => pair[0].includes(k))!];
      expect(pair.map((s) => [n(SCENES[s], yes), n(SCENES[s], no)]), pair[1]).toEqual([[4, 2], [6, 0]]);
    }
  });
  it('shows the two scenes together, each with its number picked out and its row under it', async () => {
    await show({ t: 'pair', k: 'ale', a: ['soweli mute li lape', 'soweli ale li lape'], kn: false });
    const cards = [...document.querySelectorAll('.pair .card')];
    expect(cards.map((c) => c.querySelector('.said.cap mark')!.textContent)).toEqual(['mute', 'ale']);
    for (const c of cards) expect(c.querySelectorAll('.scene')).toHaveLength(2);
  });
  // Code review: a stranger in red over a row with the learner in it.
  it('whoever eats them is the learner, in the questions too', async () => {
    const v = LESSONS.get('en-ale')!.vs!.find((x) => x.s[0].startsWith('mi '))!;
    const ctl = await show({ t: 'pickS', s: v.s[0], o: v.o, vs: true });
    ctl.p.look = { ...START_LOOK, top: 4 };
    ract(() => ctl.refresh());
    for (const k of v.o) {
      expect(mine(SCENES[k])).not.toBe(SCENES[k]);
      expect(document.querySelector(`.opt[aria-label="${k}"] .whole`)!.innerHTML).toBe(drawn(mine(SCENES[k])));
    }
    wear(null);
  });
  // Joe, 2027-01-01, of a faded tray with an arrow to a full one: "to show it's not those, save confusion with transformations".
  it('what ale is not has a sign on it, and no arrow', () => {
    for (const k of ['aleTray', 'alePizza']) {
      expect(D[k].match(/data-not/g), k).toHaveLength(1);
      // Every line is the sign's own.
      expect(D[k].match(/<path[^>]*stroke=/g), k).toHaveLength(1);
    }
  });
  it('ale said of a thing shows its 100% in every picture of the sentence, and mute never does', () => {
    const big = (w: string) => {
      const said = (s: string) => s.split(' ').includes(w);
      return [...Object.keys(TOGETHER).filter(said).flatMap(fourOf), ...Object.entries(SCENES).filter(([s]) => said(s)).map(([, b]) => b)];
    };
    expect(big('ale').length).toBeGreaterThan(6);
    for (const b of big('ale')) expect(b.match(/data-all/g)).toHaveLength(1);
    for (const b of big('mute')) expect(b).not.toContain('data-all');
  });
  it('in a sentence it says 100%, and mute does not', async () => {
    const ctl = await show({ t: 'typeS', s: 'jan ale li pona' });
    expect(document.querySelector('.scene [data-all]')!.textContent).toBe('100%');
    ctl.run!.steps = [{ t: 'typeS', s: 'jan mute li pu' }];
    ract(() => ctl.refresh());
    expect(document.querySelector('[data-all]')).toBeNull();
  });
});
