// @vitest-environment jsdom
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { PATH_UNITS, STARTER_UNIT, seeded } from '@toki/core';
import { App } from '../src/App';
import { say } from '../src/speech';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn() }));
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollIntoView ||= function () {};
  Element.prototype.scrollTo ||= function () {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

async function setup() {
  const store = await ProgressStore.open(new MemoryStorage());
  const ctl = new Controller(store, seeded(3));
  render(<App ctl={ctl} />);
  return ctl;
}

describe('app screens render', () => {
  it('answering yes to the English question goes on to the toki pona question', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'first' }));
    fireEvent.click(document.querySelector('.btn.yes')!);
    expect(ctl.scr).toBe('ask');
    expect(document.body.textContent).toContain('sina sona ala sona e toki pona?');
  });

  // Joe, 2026-12-18: alternative pictures, a swap button on questions, met with the main picture.
  it('questions rotate pictures of met words and the swap button moves them on', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const t = Date.now();
    store.append([
      { type: 'unitPassed', t, unit: STARTER_UNIT, stars: {} },
      { type: 'answer', t, lesson: 'nimi-open', step: 'type', word: 'waso', ok: true, typed: true, expected: 'waso', given: 'waso' },
    ]);
    const ctl = new Controller(store, seeded(3));
    render(<App ctl={ctl} />);
    // A pick question for waso.
    ract(() => ctl.act({ type: 'les', id: 'ma' }));
    let g = 0;
    while (g++ < 60 && !(ctl.run?.step?.t === 'pick' && ctl.run.step.k === 'waso')) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.run!.step!.t).toBe('pick');
    const card = () => screen.getByLabelText('waso').innerHTML;
    const seen = new Set([card()]);
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByLabelText('sitelen ante'));
      seen.add(card());
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('a word is met with its main picture and the intro card browses the others', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'ma' }));
    let g = 0;
    while (g++ < 30 && !(ctl.run?.step?.t === 'learn' && ctl.run.step.k === 'waso')) ract(() => ctl.act({ type: 'go' }));
    const pic = () => document.querySelector('.pbr .pic')!.innerHTML;
    const first = pic();
    expect(document.querySelectorAll('.pbd i')).toHaveLength(3);
    fireEvent.click(screen.getByLabelText('sitelen kama'));
    expect(pic()).not.toBe(first);
    // A new word's question has no swap button: it keeps its main picture.
    expect(screen.queryByLabelText('sitelen ante')).toBeNull();
  });

  it('walks from welcome into the starter unit and through a lesson', async () => {
    const ctl = await setup();
    expect(document.querySelector('[data-scr="home"]')).toBeTruthy();
    fireEvent.click(document.querySelector('.act .btn')!);
    // Joe, 2026-12-18: asked in English first, so a new learner never meets a toki pona question first.
    expect(ctl.scr).toBe('first');
    expect(document.body.textContent).toContain('Have you learned any toki pona before?');
    fireEvent.click(document.querySelector('.btn.no')!);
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
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    fireEvent.click(document.querySelector('.act .btn')!);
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
    fireEvent.click(rv);
    expect(ctl.scr).toBe('les');
    expect(ctl.run!.lesson.mix).toBe(3);
    // Finishing the review opens the path again, even if some words are still faded.
    let guard = 0;
    while (ctl.scr === 'les' && guard++ < 200) {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      else if (st.t === 'type') ract(() => ctl.act({ type: 'answer', kind: 'chk', value: st.a }));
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
    fireEvent.click(skips[0]);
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

  it('new learners get the hands-on tour: Next waits for each task, and finishing goes home', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    let seen = 0;
    const ctl = new Controller(store, seeded(3), Date.now, { showTour: true, onTourDone: () => seen++ });
    render(<App ctl={ctl} />);
    expect(ctl.scr).toBe('tour');
    const next = () => screen.getByRole('button', { name: /Next|Try it first|Start learning/ });
    fireEvent.click(next()); // welcome
    fireEvent.click(next()); // what toki pona is
    expect((next() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByLabelText('hint word'));
    expect((next() as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByText('Skip tour'));
    expect(ctl.scr).toBe('home');
    expect(seen).toBe(1);
    // The first screen keeps its words; later buttons are icon-only for a new learner,
    // but still named for screen readers.
    expect(document.querySelector('.act .btn .sr')).toBeNull();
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
      { type: 'lessonDone', t, lesson: 'o-open' },
      { type: 'answer', t, lesson: 'o-tawa', step: 'pick', word: 'tawa', ok: true, typed: false, expected: 'tawa', given: 'tawa' },
    ]);
    const ctl = new Controller(store, seeded(3));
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
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(lukinBadge).toBe(true);
    // Shown once: a fresh screen with the same label has no badge.
    cleanup();
    render(<App ctl={ctl} />);
    expect(document.querySelector('.nbdg')).toBeNull();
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
      ract(() => ctl.act({ type: 'go' }));
    }
    expect(ctl.scr).toBe('done');
    fireEvent.click(screen.getByLabelText('again'));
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
    expect(vi.mocked(say)).toHaveBeenLastCalledWith(a, false);
    ract(() => ctl.act({ type: 'go' }));
    while (ctl.run!.step!.t !== 'type') ract(() => ctl.act({ type: 'go' }));
    const b = (ctl.run!.step as { a: string }).a;
    ract(() => ctl.act({ type: 'answer', kind: 'chk', value: b }));
    expect(vi.mocked(say)).toHaveBeenLastCalledWith(b, false);
  });

  it('leaves keyboard layout as soon as the answer is checked, so the sheet does not jump', async () => {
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
  });

  // Joe, 2026-12-18: the path should stay simple until the first, simple unit is done.
  it('the path shows only the starter unit until it is passed, then opens up once with a reveal', async () => {
    localStorage.clear();
    const store = await ProgressStore.open(new MemoryStorage());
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
    expect(document.querySelectorAll('section.unit').length).toBe(PATH_UNITS.length + 1);
    expect(document.querySelector('.rvl')).toBeTruthy();
    // Only once.
    cleanup();
    render(<App ctl={ctl} />);
    expect(document.querySelector('.rvl')).toBeNull();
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
