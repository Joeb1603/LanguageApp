// @vitest-environment jsdom
import { act as ract, cleanup, fireEvent, render } from '@testing-library/react';
import { FACES, LOOK_ID, MI_ID, ORDER, START_LOOK, STYLES, SCENED, lesson, lookSays, randomLook, sceneOf, seeded, wordsOf, type Look, type ProgressEvent } from '@toki/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { Pic, Scene, altCount, drawing, sentPic } from '../src/art/Art';
import { EYES, HAIR, SKIN, TOP, beardOf, mine, person, wear } from '../src/art/me';
import { bust } from '../src/art/kit';
import { D } from '../src/art/pictures';
import { SCENES } from '../src/art/scenes';
import { MEANT, TOGETHER, fourOf, nounsOf, together } from '../src/art/together';
import { Controller } from '../src/controller';
import * as speech from '../src/speech';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollTo = vi.fn() as never;
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as never;
});
afterEach(() => {
  cleanup();
  wear(null);
  vi.restoreAllMocks();
});

const did = (ids: string[]): ProgressEvent[] => ids.map((id, i) => ({ type: 'lessonDone', t: Date.now() - 1000 + i, lesson: id, stars: 3 }));
const upTo = (id: string) => did(ORDER.slice(0, ORDER.indexOf(id)));
const open = (ev: ProgressEvent[]) => {
  const ctl = new Controller(new ProgressStore(new MemoryStorage(), ev), seeded(3));
  const { container } = render(<App ctl={ctl} />);
  const $ = (s: string) => container.querySelector<HTMLElement>(s);
  return { ctl, $, all: (s: string) => [...container.querySelectorAll<HTMLElement>(s)], tap: (s: string) => fireEvent.click($(s)!) };
};
const LOOK: Look = { ...START_LOOK, style: 'manBun', top: 3, face: 'beard' };
const RED = '#ff5a5f';
/** Time passes, so a button that has just come up takes taps. */
const settle = () => {
  const t = Date.now() + 1000;
  vi.spyOn(Date, 'now').mockReturnValue(t);
};

describe("the learner's character stands for mi", () => {
  const html = (el: React.ReactNode) => render(<>{el}</>).container.innerHTML;
  const red = bust(RED, '#d63f48', undefined, undefined, undefined, 0, '');
  it('in every picture of mi, and of someone pointing at sina', () => {
    wear(LOOK);
    for (const k of ['mi', 'miArrow', 'weTwo', 'sina', 'sina2', 'youNotMe', 'youTwo', 'laPali', 'laLili', 'laMoku', 'tasoLape', 'tasoMoku']) {
      const h = html(<Pic k={k} v={0} />) && mine(D[k]);
      if (k !== 'sina2') {
        expect(D[k], k).toContain(red);
        expect(h, k).toContain(TOP[3][0]);
        expect(h, k).not.toContain(red);
      }
      expect(h, k).not.toMatch(/undefined|NaN|[\u0001-\u0004]/);
    }
  });
  it('in all of the pictures of sina: nobody else points (Joe, 2026-12-27: a grey stranger did in one)', () => {
    wear(LOOK);
    const n = altCount('sina');
    const heads = Array.from({ length: n }, (_, v) => {
      const h = html(<Pic k="sina" v={v} />);
      cleanup();
      return h.includes(`fill="${TOP[3][0]}"`);
    });
    expect(heads).toEqual(Array(n).fill(true));
  });
  it('in every sentence about mi, scenes included, talking about ona, and in none about someone else', () => {
    wear(LOOK);
    const all = [...new Set(ORDER.flatMap((id) => [...(lesson(id).s ?? []), ...Object.values(lesson(id).pr ?? {}).flat(2)]))];
    const body = person(LOOK).slice(0, 400);
    const norm = (h: string) => h.replace(/\s*\/>/g, '>').replace(/><\/\w+>/g, '>').replace(/\s+>/g, '>');
    for (const s of all) {
      const h = norm(html(<Scene items={sceneOf(s)} />));
      const ws = s.split(' ');
      const face = h.includes(norm(body).slice(0, 200));
      if (ws.includes('mi') && !(SCENED.has(s) && !SCENES[s].includes(red)) && !/ mi( |$)/.test(s.replace(/^mi /, ''))) expect(face, s).toBe(true);
      if (ws.includes('ona') && !SCENED.has(s)) expect(face, s).toBe(true);
      if (!ws.some((w) => ['mi', 'sina', 'ona'].includes(w))) expect(face, s).toBe(false);
      cleanup();
    }
  });
  it('in the pictures of a whole sentence, whatever colour the learner wears', () => {
    // An orange top left nobody else a colour to change to, and the screen went blank.
    for (let top = 0; top < TOP.length; top++) {
      wear({ ...LOOK, top });
      for (const s of Object.keys(TOGETHER).filter((x) => /\b(mi|sina|ona)\b/.test(x)))
        for (const b of fourOf(s)) {
          const h = mine(b);
          expect(h, `${s} ${top}`).toContain(person({ ...LOOK, top }).slice(0, 200));
          expect(h, `${s} ${top}`).not.toMatch(/undefined|NaN|[\u0001-\u0004]/);
        }
      for (const k in MEANT) expect(mine(MEANT[k]), k).toContain(person({ ...LOOK, top }).slice(0, 200));
    }
  });
  it('is the one eating in every sentence where mi eats, also after la (code review)', () => {
    const top = { ...LOOK, top: 3 };
    wear(top);
    const inner = (b: string) => render(<svg dangerouslySetInnerHTML={{ __html: b }} />).container.querySelector('svg')!.innerHTML;
    const me = inner(person(top)).slice(0, 200);
    const eats = (s: string) =>
      [...render(<Scene items={wordsOf(s)} v={0} />).container.querySelectorAll('.it svg')].map((x) => x.innerHTML).filter((_, i) => wordsOf(s)[i].does);
    for (const s of ['mi moku', 'tenpo kama la mi moku', 'mi wile moku taso moku li weka']) {
      expect(eats(s), s).toHaveLength(1);
      expect(eats(s)[0], s).toContain(me);
    }
    // Someone else eating isn't the learner.
    expect(eats('jan li moku')[0]).not.toContain(me);
  });
  it('everyone wears the same in the picture of a whole sentence as in the row under it', () => {
    // Code review: the fruit's colour decided what the others changed to, so ona was in green in one and purple in the other.
    const tops = (h: string) => [...new Set([...h.matchAll(/<path d="M24 88V77C24 63[^>]*fill="([^"]*)"/g)].map((m) => m[1]))].sort();
    for (let top = 0; top < TOP.length; top++) {
      wear({ ...LOOK, top });
      for (const s of Object.keys(TOGETHER)) {
        // Whoever isn't the learner. In bed there's no top to see.
        const a = nounsOf(s).find((k) => k === 'sina' || k === 'ona');
        if (!a) continue;
        for (let v = 0; v < 8; v++)
          for (let pose = 0; pose < 3; pose++) {
            const who = sentPic(a, v);
            const h = mine(together(s, (k) => sentPic(k, v), pose)!);
            if (s === 'sina lape' && pose % 2 === 0) continue;
            // The others in a line of people are in grey.
            for (const t of tops(h).filter((x) => x !== '#b9aec8')) expect([...tops(drawing(who)), TOP[top][0]], `${s} ${who} ${top}`).toContain(t);
          }
      }
    }
  });
  it('keeps their eye colour when they look at something', () => {
    // Code review: every "mi lukin" picture gave the learner black eyes.
    wear({ ...LOOK, spec: 'none', eyes: 2 });
    const b = mine(together('mi lukin e sina', (k) => k, 0)!);
    expect(b.split(EYES[2]).length - b.split(person({ ...LOOK, spec: 'none', eyes: 2 })).length).toBeGreaterThanOrEqual(2);
  });
  it('leaves everyone else, and jan, as they were', () => {
    const jan = html(<Pic k="jan" v={0} />);
    cleanup();
    wear(LOOK);
    expect(html(<Pic k="jan" v={0} />)).toBe(jan);
  });
  it('never shares a top colour with the other person', () => {
    for (let top = 1; top < TOP.length; top++) {
      wear({ ...LOOK, top });
      const mineOnly = person({ ...LOOK, top }).split(TOP[top][0]).length - 1;
      for (const k of ['sina', 'youNotMe', 'weTwo']) {
        const other = mine(D[k]).replace(person({ ...LOOK, top }), '');
        expect(other, `${k} ${top}`).not.toContain(`M24 88V77C24 63 32 56 43 54Q50 61 57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="${TOP[top][0]}"`);
      }
      expect(mineOnly).toBeGreaterThan(0);
    }
  });
  it("isn't mi in someone else's face while browsing", () => {
    expect(altCount('mi')).toBe(4);
    wear(LOOK);
    expect(altCount('mi')).toBe(3);
  });
  it('is the person in red until one is made', () => {
    wear(null);
    expect(mine(D.mi)).toBe(D.mi);
  });
  it('draws every style, beard and random character', () => {
    for (const l of [...STYLES.map((style) => ({ ...LOOK, style })), ...FACES.map((face) => ({ ...LOOK, face })), ...Array.from({ length: 200 }, (_, i) => randomLook(seeded(i + 1)))])
      for (const m of ['s', 'x'] as const) expect(person(l, m), JSON.stringify(l)).not.toMatch(/undefined|NaN/);
  });
  // Joe, 2026-12-24: "Is this fine or does the beard and hair blend".
  it('has a beard in another shade than the hair', () => {
    HAIR.forEach((h, hair) => SKIN.forEach((_, skin) => expect(beardOf({ hair, skin })[0]).not.toBe(h[0])));
  });
});

describe('making a character', () => {
  it('in the mi lesson: pictures only, silent, and then mi is you', () => {
    const say = vi.spyOn(speech, 'say');
    const { ctl, $, all, tap } = open(upTo(MI_ID));
    ract(() => ctl.act({ type: 'les', id: MI_ID }));
    while (ctl.run!.step!.t !== 'look') ract(() => ctl.act({ type: 'go' }));
    say.mockClear();
    expect($('.mk.pics')).not.toBeNull();
    expect($('.mks b')!.textContent).toBe('mi');
    for (const t of all('.mkt button')) {
      fireEvent.click(t);
      all('.mko button').forEach((b) => b.isConnected && fireEvent.click(b));
      // No words but mi, whatever is picked.
      expect(all('.mk b').map((b) => b.textContent)).toEqual(all('.mk .btn b').length ? ['mi', 'pona'] : ['mi']);
    }
    expect(say).not.toHaveBeenCalled();
    tap('.mkt button:nth-child(2)');
    tap('.mko [aria-label=topKnot]');
    settle();
    tap('.mk .act .btn');
    expect(ctl.p.look!.style).toBe('topKnot');
    expect(ctl.run!.step).toMatchObject({ t: 'learn', k: 'sina' });
  });
  it('in words: says each choice, reads it only when asked, then asks about you', () => {
    const say = vi.spyOn(speech, 'say');
    const { ctl, $, tap } = open([...upTo(LOOK_ID), { type: 'look', t: 1, look: LOOK }]);
    ract(() => ctl.act({ type: 'les', id: LOOK_ID }));
    say.mockClear();
    tap('.mkt button:nth-child(5)');
    tap('.mksw button:nth-child(1)');
    expect($('.mks b')!.textContent).toBe('len mi li loje');
    expect(say).not.toHaveBeenCalled();
    tap('.mks .spk');
    expect(say.mock.calls.map((c) => c[0])).toEqual(['len mi li loje']);
    settle();
    tap('.mk .act .btn');
    expect(ctl.run!.step).toMatchObject({ t: 'me', q: 'len mi li _', a: 'loje' });
    expect($('.card.mkq svg')!.innerHTML).toContain(RED);
    say.mockClear();
    tap([...document.querySelectorAll('.mch button')].map((b, i) => (b.textContent!.startsWith('loje') ? `.mch button:nth-child(${i + 1})` : '')).find(Boolean)!);
    expect($('.sheet.ok')).not.toBeNull();
    expect(say).toHaveBeenCalledTimes(1);
    expect(say).toHaveBeenCalledWith('len mi li loje', false, 'bell');
  });
  // Joe, 2026-12-24: people who were already past the lesson when it changed.
  it('for someone already past those lessons: a button on the path, marked until one is made', () => {
    const { ctl, $, tap } = open(did(ORDER.filter((id) => id !== LOOK_ID)));
    expect($('.meb .add')!.textContent).toBe('+');
    tap('.meb');
    expect($('.mk')).not.toBeNull();
    // ✕ changes nothing.
    tap('.mko button');
    tap('.bar .ib');
    expect(ctl.p.look).toBeNull();
    tap('.meb');
    expect($('.mks b')!.textContent).toBe(lookSays('top', START_LOOK));
    settle();
    tap('.mk .act .btn');
    expect(ctl.scr).toBe('path');
    expect(ctl.p.look).toEqual(START_LOOK);
    expect($('.meb .add')).toBeNull();
    expect($('.meb svg')!.innerHTML).toContain(TOP[START_LOOK.top][0]);
  });
  // Code review, 2026-12-24.
  it('a double tap on the button before or after it skips nothing', () => {
    const { ctl, tap } = open(upTo(MI_ID));
    ract(() => ctl.act({ type: 'les', id: MI_ID }));
    while (ctl.run!.steps[ctl.run!.i + 1].t !== 'look') ract(() => ctl.act({ type: 'go' }));
    settle();
    tap('.act .btn');
    expect(ctl.run!.step!.t).toBe('look');
    tap('.act .btn');
    expect(ctl.p.look).toBeNull();
    settle();
    tap('.act .btn');
    expect(ctl.run!.step).toMatchObject({ t: 'learn', k: 'sina' });
    tap('.act .btn');
    expect(ctl.run!.step).toMatchObject({ t: 'learn', k: 'sina' });
    settle();
    tap('.act .btn');
    expect(ctl.run!.step!.t).toBe('see');
  });
  it('changing the character while its lesson waits part way starts the questions again', () => {
    const { ctl } = open(upTo(LOOK_ID));
    ract(() => ctl.act({ type: 'les', id: LOOK_ID }));
    ract(() => ctl.act({ type: 'look', look: { ...LOOK, top: 0 } }));
    ract(() => ctl.act({ type: 'path' }));
    ract(() => ctl.act({ type: 'me' }));
    ract(() => ctl.act({ type: 'look', look: { ...LOOK, top: 3 } }));
    ract(() => ctl.act({ type: 'les', id: LOOK_ID }));
    expect(ctl.run!.step!.t).toBe('look');
  });
  it("a beard's colour is the beard's, not the hair of a bald head", () => {
    const { $, tap } = open([...did(ORDER), { type: 'look', t: 1, look: { ...LOOK, style: 'bald' } }]);
    tap('.meb');
    tap('.mkt button:nth-child(4)');
    tap('.mksw button:nth-child(1)');
    expect($('.mks b')!.textContent).toBe('linja uta mi li pimeja');
  });
  it('is not offered before the mi lesson', () => {
    expect(open(upTo(MI_ID)).$('.meb')).toBeNull();
  });
  it('takes a double tap on ✓ as one', () => {
    const { ctl } = open([...upTo(LOOK_ID)]);
    ract(() => ctl.act({ type: 'les', id: LOOK_ID }));
    ract(() => {
      ctl.act({ type: 'look', look: LOOK });
      ctl.act({ type: 'look', look: LOOK });
    });
    expect(ctl.run!.i).toBe(1);
    expect(ctl.store.events.filter((e) => e.type === 'look')).toHaveLength(1);
  });
});
