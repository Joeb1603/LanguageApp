import 'fake-indexeddb/auto';
import tour from '../src/ui/Tour.tsx?raw';
import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { COLOURS, PICTURED, ALL_WORDS, LESSONS, UNITS, SCENED, SHOWN_AS, sceneOf, pickClash, NO_THING_SHOWN, seeded, type ProgressEvent } from '@toki/core';
import { D, HP, VAR, IC } from '../src/art/pictures';
import { ALT, NOT_FOR, SENT_ALT, SINGLE } from '../src/art/alts';
import { PAINTED, inColour, tagged } from '../src/art/colours';
import { altCount, hasSentAlts, sentPic, shownAt } from '../src/art/Art';
import { SCENES } from '../src/art/scenes';
import { TALES } from '../src/art/telling';
import { TOGETHER, fourOf } from '../src/art/together';
import { SEN } from '../src/ui/common';
import { Controller } from '../src/controller';
import { IdbStorage } from '../src/storage/idb';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore, makeBackup, parseBackup } from '../src/store';

const ev = (word: string, ok = true): ProgressEvent => ({
  type: 'answer', t: 1, lesson: 'nimi-open', step: 'type', word, ok, typed: true, expected: word, given: word,
});

/** Every picture a word can show, over its whole collage. */
const every = (k: string) => (VAR[k] ?? [k]).flatMap((x) => ALT[x]);

describe('artwork', () => {
  it('has a picture for every pictured word and every lesson icon', () => {
    for (const k of PICTURED) expect(D[k], k).toBeTruthy();
    for (const l of LESSONS.values()) expect(D[l.ic], l.ic).toBeTruthy();
    for (const v of Object.values(VAR)) v.forEach((k) => expect(D[k], k).toBeTruthy());
  });
  it('every word on the path has a picture or a hint', () => {
    for (const w of ALL_WORDS) expect(D[w] || HP[w], w).toBeTruthy();
  });
  // Joe, 2026-12-18: alternative pictures, so a word stands for an idea, not one drawing.
  it('alternative pictures: every pictured word has some, each set starts with its main picture', () => {
    for (const [k, list] of Object.entries(ALT)) {
      expect(list[0], k).toBe(k);
      expect(new Set(list).size, k).toBe(list.length);
      // A hint-only word (kama, lon...) starts its set with its hint picture.
      list.forEach((x) => expect(D[x] || (x === k && HP[x]), `${k}: ${x}`).toBeTruthy());
    }
    // (A collage's own pictures can be all it has.)
    for (const k of PICTURED) expect(altCount(k) * (VAR[k]?.length ?? 1), k).toBeGreaterThan(1);
    // Codex review: a grid word shown as a single picture (in a sentence) must rotate too.
    for (const k of PICTURED) expect((ALT[k]?.length ?? 0) * (VAR[k]?.length ?? 1), `${k} as one picture`).toBeGreaterThan(1);
    // Joe, 2026-12-19: a book on its own read as lipu.
    expect(ALT.sona).not.toContain('book');
    // A word with several meanings has a set per meaning, so each grid picture has its own.
    for (const [k, v] of Object.entries(VAR)) v.forEach((x) => expect(ALT[x], `${k}: ${x}`).toBeTruthy());
    // A phrase that picks one meaning (o open = start) can browse that meaning's set.
    for (const m of Object.values(SEN)) Object.values(m).forEach((x) => expect(ALT[x], x).toBeTruthy());
  });
  // Joe's picture review, 2026-12-21: pictures he crossed out are gone, and his new ones are in.
  it('picture review: crossed-out pictures are gone, new ones are browsable', () => {
    const all = new Set(Object.values(ALT).flat());
    // tawa's car (a word of its own), sin's sprout (read as growing), pali's gears (unclear).
    for (const k of ['car', 'sprout', 'gears']) expect(all.has(k), k).toBe(false);
    expect(every('tawa')).toContain('walk');
    expect(every('nimi')).toContain('nametag');
    expect(every('lukin')).toContain('reading');
    expect(every('sitelen')).toContain('monitor');
    expect(every('ma')).toEqual(expect.arrayContaining(['dirt', 'country', 'region']));
    expect(every('ike')).toContain('devil');
    // Hint-only words have alternatives too.
    expect(every('kama')).toContain('kamaDoor');
    for (const k of ['kalama', 'mute', 'ijo']) expect(ALT[k].length, k).toBeGreaterThan(1);
    // lon has three meanings, so it is a grid: being somewhere, being real, yes.
    expect(VAR.lon).toEqual(['lonAt', 'lonReal', 'lonYes']);
    expect(D.lonAt).toBe(HP.lon);
    // Joe, later that day: ma's country is a globe with one country picked out (the map read as
    // nothing), and mute's faded dot has no arrow to the many (just one faded, then many).
    expect(D.country).toContain('<circle cx="48" cy="52" r="40"');
    expect(D.manydots).not.toMatch(/stroke="#2a1636"/);
    // And a ball ×99+ (Joe: not ×10, which reads as exactly ten).
    expect(ALT.mute).toContain('ball99');
    expect(D.ball99).toContain('×99+');
  });
  // Joe, 2026-12-23: "for any image which may be confusing or the meaning unclear, there should be a collage of a few similar images".
  it('numbers are collages, and one plain picture in a sentence', () => {
    for (const k of ['wan', 'tu', 'mute', 'ale', 'nanpa']) {
      expect(VAR[k], k).toHaveLength(4);
      for (let v = 0; v < 4; v++) expect(sentPic(k, v)).toBe(k);
    }
    // Two things joined would be tu, and two more things in a sentence.
    for (let v = 0; v < 4; v++) expect(sentPic('en', v)).toBe('en');
  });
  // Joe, 2026-12-23: nanpa is numbers you see every day, so it doesn't feel like maths. No podium either.
  it('nanpa shows everyday numbers, not maths', () => {
    expect(VAR.nanpa).toEqual(['nanpaNum', 'door24', 'shirt7', 'dice']);
    expect(D.calculator).toBeUndefined();
    expect(D.podium).toBeUndefined();
    // Its two dice are two of a thing, so nanpa and tu are never choices together.
    expect(pickClash('nanpa', 'tu')).toBe(true);
    expect(pickClash('tu', 'nanpa')).toBe(true);
    expect(pickClash('nanpa', 'mute')).toBe(false);
  });
  // Joe, 2026-12-23: sina is a person pointing at another person; the loose pointing hand is gone, everywhere.
  it('sina always shows two people, never a loose hand', () => {
    const eyes = (s: string) => s.match(/<circle cx="(44|55)\.5" cy="34" r="1\.9"/g)?.length ?? 0;
    expect(eyes(D.jan)).toBe(2);
    // The person pointing, and whoever they point at.
    for (const k of ALT.sina) expect(eyes(D[k]), k).toBeGreaterThanOrEqual(4);
    for (const k of SENT_ALT.sina) expect(eyes(D[k]), k).toBe(4);
  });
  // Joe's second picture review, 2026-12-23: only what Joe ticked is in, and nothing Joe turned down.
  it('second picture review: the picks are in, the ones left out are not', () => {
    const all = new Set(Object.values(ALT).flat());
    const no = ['janFull', 'heart', 'spill', 'sock', 'tangle', 'king', 'grown', 'small', 'telescope', 'eyeChart', 'selfie', 'mirror', 'gradCap', 'rolling',
      'newPhone', 'curtains', 'rocket', 'startLine', 'inLine', 'toolbox', 'dogTag', 'jar', 'signature', 'print', 'highFive', 'holdHands', 'flex', 'stones', 'fork',
      'coins', 'sweets', 'beckon', 'rainbow', 'fishBowl', 'easel', 'polaroid',
      // Joe left tawa's rolling ball to us, 2026-12-24: they had turned one down before.
      'tawaBall'];
    for (const k of no) expect(all.has(k), k).toBe(false);
    for (const k of ['sunLamp', 'shower', 'heavy', 'janGran', 'pizza', 'panda', 'penguin', 'clover', 'hammock', 'fixed', 'grownUp', 'watchTv', 'prints', 'photos', 'fieldRoad', 'crayons', 'trumpet'])
      expect(all.has(k), k).toBe(true);
    // "Maybe we need collages for this to make sure it's not too specific?"
    expect(VAR.pali).toHaveLength(4);
    expect(VAR.tomo).toHaveLength(4);
    // nimi: real toki pona words, all from the first unit, so none shows before its lesson.
    for (const w of D.nimi.match(/(?<=>)[a-z]+(?=<\/text>)/g)!) expect(UNITS.find((u) => u.simple)!.ls.flatMap((l) => LESSONS.get(l)!.w ?? [])).toContain(w);
    // Joe, 2026-12-24: "maybe need arrows to the words?" One for each name, and the things faded.
    expect(D.nimi.match(/stroke="#2a1636" stroke-width="4"/g)).toHaveLength(4);
    expect(D.nimi.match(/opacity="0?\.45"/g)).toHaveLength(4);
    // Twice: flats without balconies look like an office.
    expect(D.flats.match(/#c65a4b/g)!.length).toBeGreaterThan(4);
  });
  // Every drawing is used, and every name in the lists is a drawing.
  it('picture lists only name pictures that exist', () => {
    const all = new Set(Object.values(ALT).flat());
    for (const [k, l] of Object.entries(SENT_ALT)) for (const x of l) expect(D[x] || HP[x], `${k}: ${x}`).toBeTruthy();
    for (const [k, l] of Object.entries(NOT_FOR)) {
      expect(D[k] || HP[k], k).toBeTruthy();
      for (const x of l) expect(all.has(x), `${k}: ${x}`).toBe(true);
    }
    for (const k of all) expect(D[k] || HP[k], k).not.toMatch(/undefined|NaN/);
  });
  // Joe, 2026-12-23: anything unclear should be a collage of a few similar pictures.
  it('pictures that are unclear alone only show in a collage', () => {
    // Objects that say their own name rather than the word, and a smile, which says "happy".
    // In a sentence they'd be alone.
    for (const x of ['candle', 'sunLamp', 'sunTorch', 'faucet', 'bucket', 'bathtub', 'heavy', 'bit']) for (const k of PICTURED) for (let v = 0; v < 12; v++) expect(sentPic(k, v), k).not.toBe(x);
    for (const k of ['lape', 'pona', 'ike', 'ma', 'tawa', 'sona', 'ala', 'pana', 'toki', 'nasin', 'sin', 'ijo', 'jo', 'seme', 'pali', 'tomo']) expect(VAR[k], k).toHaveLength(4);
    // One simple picture each in a sentence, never the grid.
    for (const k of Object.keys(VAR)) for (let v = 0; v < 12; v++) expect(['photos', 'paintings'], k).not.toContain(sentPic(k, v));
  });
  // Joe, 2026-12-24: one bird beside soweli's four animals "seems really inconsistent". A collage is the rule for every
  // word, and one picture the exception. A new word needs a collage, or a reason in SINGLE.
  // Joe, 2026-12-29: "is it obvious enough that moku can be eat and not just food?" Its four pictures were all food.
  it('moku shows eating and drinking, whichever of its pictures come up', () => {
    expect(VAR.moku).toEqual(['moku', 'eating', 'glass', 'drinking']);
    for (let v = 0; v < 60; v++) {
      const s = shownAt('moku', v);
      expect(s.some((x) => ALT.eating.includes(x)) && s.some((x) => ALT.drinking.includes(x)), `${v}`).toBe(true);
    }
  });
  it('kalama shows someone making a sound, whichever of its pictures come up', () => {
    for (let v = 0; v < 60; v++) expect(shownAt('kalama', v).some((x) => ALT.shout.includes(x)), `${v}`).toBe(true);
  });
  it('every word is a collage, except the few listed', () => {
    for (const k of PICTURED) expect(!!VAR[k], k).toBe(!SINGLE.includes(k));
    for (const k of ['waso', 'kala', 'pipi', 'akesi', 'suno', 'telo', 'suli', 'lili', 'uta']) expect(VAR[k], k).toHaveLength(4);
    // Joe, 2026-12-29: "is jo hold/have". Both, so one of the four has a house, which nobody holds.
    expect(VAR.jo).toContain('joHouse');
    expect(D.joHouse).toContain(D.tomo.slice(D.tomo.indexOf('<path')).slice(0, 60));
    // Joe, 2026-12-29: ona was taken for "any living thing", so a house is one of its four.
    expect(VAR.ona).toEqual(['ona', 'onaCat', 'ona2', 'onaHouse']);
    for (let v = 0; v < 8; v++) expect(sentPic('ona', v)).toMatch(/^ona\d?$/);
    // In a sentence, still one simple picture.
    expect(sentPic('waso', 0)).toBe('waso');
  });
  // Joe, 2026-12-29, of "ni li waso" with a lone chicken, answered with soweli: "easily confused right?"
  it('an animal alone in a sentence is never one that could be another kind', () => {
    for (const [k, l] of [['waso', ['chicken', 'penguin']], ['akesi', ['turtle', 'snake']], ['pipi', ['spider']]] as const) {
      for (let v = 0; v < 60; v++) expect(l, k).not.toContain(sentPic(k, v));
      expect(hasSentAlts(k), k).toBe(true);
    }
    // Among other birds it's clear, so it stays there.
    expect(VAR.waso).toContain('chicken');
    expect(ALT.chicken).toContain('penguin');
  });
  it('the swap button always has another version, whatever word is asked', () => {
    for (const x of ['waso', 'suno', 'telo', 'suli', 'lili'])
      for (const k of PICTURED) {
        if (pickClash(k, x)) continue;
        const ok = Array.from({ length: 12 }, (_, v) => shownAt(x, v)).filter((l) => !l.some((y) => NOT_FOR[k]?.includes(y)));
        expect.soft(new Set(ok.map(String)).size, `${x} for ${k}`).toBeGreaterThan(1);
      }
  });
  // Code review, 2026-12-23: a wrong choice for ijo (thing) must have no thing in it, on any of its pictures.
  it('words offered beside ijo show no things', () => {
    const things = new Set(['jo', 'pali', 'tawa', 'pona', 'sona', 'lape', 'pana'].flatMap((k) => VAR[k]));
    for (const k of NO_THING_SHOWN) for (let v = 0; v < 60; v++) for (const x of shownAt(k, v)) expect(things.has(x), `${k}: ${x}`).toBe(false);
  });
  it('a grid never shows the same picture twice', () => {
    for (const k of Object.keys(VAR)) for (let v = 0; v < 60; v++) expect(new Set(shownAt(k, v)).size, `${k} ${v}`).toBe(VAR[k].length);
  });
  // A grid is a wrong choice too: none of its four pictures may show the word asked.
  it('every word has a wrong-choice picture that does not show the word asked', () => {
    for (const [k, bad] of Object.entries(NOT_FOR))
      for (const x of PICTURED) {
        if (pickClash(k, x)) continue;
        const ok = Array.from({ length: 60 }, (_, v) => shownAt(x, v)).some((l) => !l.some((y) => bad.includes(y)));
        expect.soft(ok, `${x} for ${k}`).toBe(true);
      }
  });
  // Joe, 2026-12-23: tawa's walker was messed up (straight sticks for limbs, overlapping at the hips).
  it("tawa's walker has knees and elbows", () => {
    // Two arms and two legs, each a path with a bend: start, joint, end.
    // (A sleeve is drawn twice, edge then fill, so count each path once.)
    const limbs = new Set(D.walk.match(/d="M[\d. ]+L[\d. ]+L[\d. ]+" stroke="[^"]+" stroke-width="[\d.]+"/g)?.map((x) => x.split('" ')[0]));
    expect(limbs.size).toBe(4);
  });
  it('every thing a sentence gives a colour can be painted, and looks different in each', () => {
    for (const s of [...LESSONS.values()].flatMap((l) => l.s ?? []))
      for (const i of sceneOf(s)) if (i.c && !COLOURS.includes(i.k)) expect(PAINTED, s).toContain(i.k);
    for (const k of PAINTED) expect(new Set([...COLOURS, 'green'].map((c) => inColour(k, c))).size, k).toBe(6);
    // laso is blue and green: its card shows both.
    expect(VAR.laso.map((k) => D[k])).toEqual([inColour('laso', 'laso'), inColour('laso', 'green')]);
  });
  // Joe, 2026-12-26: "maybe use a yellow fruit like banana for kili li jelo" (it was an apple painted yellow).
  it('a yellow fruit is a banana', () => {
    expect(sceneOf('kili li jelo')[0]).toMatchObject({ k: 'kili', c: 'jelo' });
    expect(inColour('kili', 'jelo')).toBe(D.banana);
    expect(inColour('kili', 'loje')).not.toBe(D.banana);
  });
  // Joe, 2026-12-28: "Top image doesn't make it clear enough that the waso is laso" (a blue bird is also plain waso).
  it('a colour said straight after a thing shows as a splash with it', () => {
    let n = 0;
    for (const s of [...LESSONS.values()].flatMap((l) => l.s ?? [])) {
      if (SCENED.has(s)) continue;
      const w = s.split(' ');
      const it = sceneOf(s);
      w.forEach((x, i) => {
        if (!i || !COLOURS.includes(x) || w[i - 1] === 'li') return;
        const at = it.find((o) => o.k === w[i - 1])!;
        expect(at.tag, s).toBe(true);
        expect(tagged(at.k, at.c!), s).toContain(inColour(x, at.c!));
        n++;
      });
    }
    expect(n).toBeGreaterThan(3);
    // After li the splash is a picture of its own, and a faded copy for size needs none.
    expect(sceneOf('waso li laso').some((i) => i.tag)).toBe(false);
    expect(sceneOf('soweli pimeja li suli').map((i) => !!i.tag)).toEqual([true, false]);
  });
  it('every picture of a story, and every scene its questions show, has its drawing', () => {
    const ls = [...LESSONS.values()].filter((l) => l.tales);
    expect(ls.length).toBeGreaterThan(0);
    for (const l of ls) {
      for (const x of Object.values(l.tales!).flat(2)) expect(TALES[x.d], x.d).toBeTruthy();
      for (const s of l.vs!.flatMap((v) => v.o)) expect(SCENES[s], s).toBeTruthy();
    }
    for (const s of Object.values(TALES)) expect(s).not.toMatch(/undefined|NaN/);
  });
  // Joe, 2026-12-30: "it's not really an exclamation mark at all is it". Not so yet (dashed), then so (solid).
  it('the picture of o is a dashed circle that becomes a solid one, on its card too', () => {
    for (const k of ['o', 'oJan']) {
      expect(D[k], k).toContain(HP.o);
      expect(D[k], k).toMatch(/<circle[^>]*stroke-dasharray[^>]*>.*<circle[^>]*fill="#fff"\/>/);
      expect(D[k], k).not.toContain('<rect');
    }
  });
  // Joe, the same day: the ! goes with a instead, but not as the red bubble that was o.
  it('a ! is only ever a, beside its face', () => {
    expect(VAR.a).toEqual(['a', 'aBang']);
    expect(D.aBang).not.toContain('#d63f48');
    // Code review: the scene of "o pana e kili" still had one.
    for (const b of [...Object.keys(TOGETHER).flatMap(fourOf), ...Object.values(D), ...Object.values(SCENES), ...Object.values(TALES)]) expect(b).not.toContain('>!<');
  });
  // Joe, 2026-12-30: "Does pona a have the wrong context picture for a". A smile, then a shocked face, was two feelings.
  it('a after something is its !, not a second face', () => {
    for (let v = 0; v < 6; v++) expect(sentPic('a', v)).toBe('aBang');
    // On its own card the face still comes first.
    expect(VAR.a[0]).toBe('a');
  });
  // Joe, 2026-12-30: "Why is the guy indifferent if his food is good". The bad food was an apple over a bowl in its row, too.
  it('someone with good food smiles, and bad food is in the same bowl', () => {
    const flat = '<path d="M46 41h8"', smile = '<path d="M45 39.5q5 4.5 10 0"', dish = '<path d="M14 50h72a36 35 0 0 1-72 0z"';
    expect(SCENES['moku li pona']).toContain(smile);
    for (const s of ['moku li pona', 'moku li pona a', 'moku li ike a']) {
      expect(SCENES[s], s).toContain(dish);
      expect(SCENES[s], s).not.toContain(flat);
    }
  });
  it('every sentence drawn as one scene has its drawing', () => {
    const pairs = [...LESSONS.values()].flatMap((l) => Object.values(l.pr ?? {}).flat(2));
    for (const s of [...SCENED, ...pairs]) expect(SCENES[s], s).toBeTruthy();
    for (const s of Object.values(SCENES)) expect(s).not.toMatch(/undefined|NaN/);
    for (const w of Object.values(SHOWN_AS)) for (const x of Object.values(w)) expect(D[x], x).toBeTruthy();
  });
  // Check, 2026-12-23: "mi pali kepeken ilo" was me and someone in green with a hammer.
  it('work inside a sentence never adds a second person', () => {
    for (let v = 0; v < 12; v++) expect(sentPic('pali', v)).toBe('hammer');
  });
  // Check, 2026-12-23: two hearts over two people said olin, not that they feel good.
  it('feeling good in the last story is a smile, not hearts', () => {
    const s = SCENES['tenpo suno la ona li pilin pona'];
    expect(s).toContain(D.pona.slice(D.pona.lastIndexOf('<path')));
    expect(s).not.toContain('M0 14C-22 0');
  });
  it('icons are complete svg elements', () => {
    for (const [k, s] of Object.entries(IC)) expect(s, k).toMatch(/^<svg[^>]*>[\s\S]*<\/svg>$/);
  });
});

describe('IndexedDB storage', () => {
  it('appends, reloads in order, and replaces', async () => {
    const f = new IDBFactory();
    const a = await IdbStorage.open(f, 'test');
    await a.append([ev('telo'), ev('suno', false)]);
    await a.append([ev('jan')]);
    a.close();
    const b = await IdbStorage.open(f, 'test');
    expect((await b.load()).map((e) => e.type === 'answer' && e.word)).toEqual(['telo', 'suno', 'jan']);
    await b.replaceAll([ev('kili')]);
    expect(await b.load()).toHaveLength(1);
    b.close();
  });
});

describe('progress store', () => {
  it('derives progress and survives a reload', async () => {
    const mem = new MemoryStorage();
    const s1 = await ProgressStore.open(mem);
    s1.append([ev('telo'), ev('telo')]);
    expect(s1.progress.words.telo.r).toBe(2);
    await s1.flush();
    const s2 = await ProgressStore.open(mem);
    expect(s2.progress.words.telo.r).toBe(2);
  });
  it('drops malformed records instead of failing to load', async () => {
    const mem = new MemoryStorage([ev('telo'), { junk: true } as unknown as ProgressEvent]);
    const s = await ProgressStore.open(mem);
    expect(s.events).toHaveLength(1);
  });
  it('retries failed writes with the next one and only then clears the error', async () => {
    const mem = new MemoryStorage();
    const real = mem.append.bind(mem);
    let fail = true;
    mem.append = async (e) => {
      if (fail) throw new Error('busy');
      return real(e);
    };
    const s = await ProgressStore.open(mem);
    s.append([{ type: 'lessonDone', t: 1, lesson: 'o-open' }]);
    await s.flush();
    expect(s.saveError).toBeTruthy();
    fail = false;
    s.append([{ type: 'setting', t: 2, key: 'mute', value: true }]);
    await s.flush();
    expect(s.saveError).toBeNull();
    const again = await ProgressStore.open(mem);
    expect(again.progress.intro).toBe(true);
    expect(again.progress.mute).toBe(true);
  });

  it('a failed import is rewritten in full on the next save', async () => {
    const mem = new MemoryStorage([ev('telo')]);
    const real = mem.replaceAll.bind(mem);
    let fail = true;
    mem.replaceAll = async (e) => {
      if (fail) throw new Error('busy');
      return real(e);
    };
    const s = await ProgressStore.open(mem);
    await expect(s.replaceAll([ev('jan')])).rejects.toThrow('busy');
    fail = false;
    s.append([ev('kili')]);
    await s.flush();
    expect(s.saveError).toBeNull();
    const again = await ProgressStore.open(mem);
    expect(again.events.map((e) => e.type === 'answer' && e.word)).toEqual(['jan', 'kili']);
  });

  it('a second import during the first one is the one saved', async () => {
    const mem = new MemoryStorage([ev('telo')]);
    const real = mem.replaceAll.bind(mem);
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    let calls = 0;
    mem.replaceAll = async (e) => {
      if (calls++ === 0) await gate;
      return real(e);
    };
    const s = await ProgressStore.open(mem);
    const a = s.replaceAll([ev('jan')]);
    await Promise.resolve();
    const b = s.replaceAll([ev('kili')]);
    s.append([ev('suno')]);
    release();
    await Promise.all([a, b]);
    await s.flush();
    const again = await ProgressStore.open(mem);
    expect(again.events.map((e) => e.type === 'answer' && e.word)).toEqual(['kili', 'suno']);
  });

  it('reports save failures', async () => {
    const mem = new MemoryStorage();
    mem.append = async () => {
      throw new Error('quota');
    };
    const s = await ProgressStore.open(mem);
    s.append([ev('telo')]);
    await s.flush();
    expect(s.saveError).toBeInstanceOf(Error);
    expect(s.progress.words.telo).toBeDefined();
  });
});

describe('backups', () => {
  it('round-trips', () => {
    const evs = [ev('telo'), { type: 'pin', t: 2, word: 'telo', on: true } as ProgressEvent];
    expect(parseBackup(JSON.stringify(makeBackup(evs)))).toEqual(evs);
  });
  it('rejects files that are not backups', () => {
    expect(() => parseBackup('nope')).toThrow(/not JSON/);
    expect(() => parseBackup('{"a":1}')).toThrow(/not a toki pona/);
    expect(() => parseBackup(JSON.stringify({ ...makeBackup([]), version: 2 }))).toThrow(/newer/);
    expect(() => parseBackup(JSON.stringify(makeBackup([{ type: 'x' } as unknown as ProgressEvent])))).toThrow(/entry 1/);
  });
  it('importing replaces progress', async () => {
    const s = await ProgressStore.open(new MemoryStorage([ev('telo')]));
    await s.replaceAll([ev('jan'), ev('jan')]);
    expect(s.progress.words.telo).toBeUndefined();
    expect(s.progress.words.jan.r).toBe(2);
  });
});

describe('controller', () => {
  async function make(events: ProgressEvent[] = []) {
    const store = await ProgressStore.open(new MemoryStorage(events));
    return new Controller(store, seeded(1), () => 1_700_000_000_000);
  }

  /** Answers the current step correctly (or with "?" when wrong is set). */
  function answer(c: Controller, wrong = false) {
    const st = c.run!.step!;
    if (wrong && st.t !== 'learn' && st.t !== 'rule' && st.t !== 'see') return c.act({ type: 'answer', kind: 'idk' });
    switch (st.t) {
      case 'pick':
        return c.act({ type: 'answer', kind: 'opt', value: st.k });
      case 'pickS':
        return c.act({ type: 'answer', kind: 'opt', value: st.s });
      case 'type':
        return c.act({ type: 'answer', kind: 'chk', value: st.a });
      case 'typeS':
        return c.act({ type: 'answer', kind: 'chk', value: st.s });
      case 'build': {
        const used = new Set<number>();
        for (const w of st.s.split(' ')) {
          const i = st.tiles.findIndex((x, j) => x === w && !used.has(j));
          used.add(i);
          c.act({ type: 'tile', i });
        }
        return c.act({ type: 'answer', kind: 'chk' });
      }
    }
  }

  function finish(c: Controller, wrongFirst = 0) {
    let n = 0;
    while (c.scr === 'les') {
      answer(c, n++ < wrongFirst);
      c.act({ type: 'go' });
    }
  }

  it('first run opens on the tour, later runs on the path', async () => {
    expect((await make()).scr).toBe('tour');
    expect((await make([ev('telo')])).scr).toBe('path');
  });

  it('new learners start with the starter unit, then the path', async () => {
    const c = await make();
    c.act({ type: 'new' });
    expect(c.run!.id).toBe('nimi-open');
    finish(c);
    expect(c.scr).toBe('done');
    c.act({ type: 'path' });
    expect(c.scr).toBe('path');
  });

  it('placement runs checkpoints until one fails and shows results', async () => {
    const c = await make();
    c.act({ type: 'test' });
    // The starter unit's checkpoint comes first.
    expect(c.run!.id).toBe('test-3');
    expect(c.run!.place).toBe(3);
    const one = c.run;
    while (c.run === one && c.scr === 'les') {
      answer(c);
      c.act({ type: 'go' });
    }
    // Between units, the quiz stops to say so.
    expect(c.scr).toBe('mile');
    c.act({ type: 'placeOn' });
    // starter passed, so the next unit with a checkpoint (o tawa) follows
    expect(c.run!.id).toBe('test-1');
    finish(c, 99); // failed
    expect(c.scr).toBe('res');
    expect(c.placeRes).toEqual({ 3: true, 1: false });
    expect(c.p.done.has('moku')).toBe(true);
    expect(c.p.done.has('o-tawa')).toBe(false);
  });

  it('missed words can be practised from the summary', async () => {
    const c = await make([{ type: 'lessonDone', t: 1, lesson: 'o-open' }]);
    c.act({ type: 'les', id: 'nimi-open' });
    finish(c, 4);
    expect(c.scr).toBe('done');
    expect(c.run!.stars).toBeLessThan(3);
    const bad = [...c.run!.bad];
    expect(bad.length).toBeGreaterThan(0);
    c.act({ type: 'prac' });
    expect(c.run!.lesson.w).toEqual(bad);
  });

  it('a double tap on the last feedback does not log the lesson twice or skip questions', async () => {
    const c = await make([{ type: 'lessonDone', t: 1, lesson: 'o-open' }]);
    c.act({ type: 'les', id: 'o-tawa' });
    const first = c.run!.i;
    c.act({ type: 'go' }); // unanswered question: ignored
    expect(c.run!.i).toBe(first);
    while (c.scr === 'les') {
      answer(c);
      c.act({ type: 'go' });
    }
    c.act({ type: 'go' });
    expect(c.store.events.filter((e) => e.type === 'lessonDone' && e.lesson === 'o-tawa')).toHaveLength(1);
  });

  it('a practice run with nothing to practise does not start', async () => {
    const c = await make([ev('telo')]);
    c.act({ type: 'path' });
    c.act({ type: 'mix' });
    expect(c.scr).toBe('path');
  });

  it('settings and pins are logged', async () => {
    const c = await make();
    c.act({ type: 'phon' });
    c.act({ type: 'pin', word: 'telo' });
    expect(c.p.phon).toBe(false);
    expect(c.p.pins.has('telo')).toBe(true);
    expect(c.store.events.map((e) => e.type)).toEqual(['setting', 'pin']);
  });

  it('reset starts again from the tour with nothing learned', async () => {
    const c = await make([ev('telo'), { type: 'lessonDone', t: 1, lesson: 'nimi-open', stars: 3 }]);
    c.act({ type: 'reset' });
    expect(c.scr).toBe('tour');
    expect(c.p.done.size).toBe(0);
    expect(c.store.events).toHaveLength(3);
  });
});

// Bug (Joe, 2026-12-18): the tour's button icons were near-white on pale tiles, and the tiles had
// different widths. Tiles now have one width and dark ink unless they copy a real button's colours.
describe('tour icon tiles', () => {
  it('show the real practice buttons, not copies of them', () => {
    expect(tour).toContain('<ReviewButtons />');
    expect(tour).not.toContain('tico mix');
  });
  it('describe the English first question, not the old toki pona one', () => {
    expect(tour).toContain('Have you learned any toki pona before?');
  });
});

// Joe, 2026-12-19: one consistent voice, Linku's recordings (kala Asi, CC BY-SA 4.0).
describe('recorded word audio', () => {
  it('has a file for every recorded word, and a recording for every word taught and every particle', async () => {
    const { RECORDED, clipsFor } = await import('../src/speech');
    const files = Object.keys(import.meta.glob('../public/audio/*', { query: '?url' })).map((f) => f.split('/').pop());
    for (const w of RECORDED) expect(files, w).toContain(`${w}.mp3`);
    for (const w of [...ALL_WORDS, 'li', 'e', 'o', 'la', 'pi', 'en', 'a']) expect(RECORDED.has(w), w).toBe(true);
    expect(files).toContain('CREDITS.txt');
    expect(files).toContain('bell.mp3'); // the right-answer da-ding
    expect(files).toContain('wood.mp3'); // the new-word sound
    // Every sentence pictured is read in the same voice.
    for (const k of Object.keys(SEN)) expect(clipsFor(k), k).not.toBeNull();
  });
  // Joe, 2026-12-21: in "jan li moku" the gap between words was too long. Each clip carried about 0.3 s of
  // silence at its end (and e and en up to 0.2 s at the start). scripts/trim-audio.mjs cuts it to 60 ms
  // after the word and 20 ms before; untrimmed, the long words (sitelen 0.94 s, nasin 0.89 s) fail this.
  it('word recordings are trimmed, so sentences have no long gaps', async () => {
    // No Node types in this package: fs comes in untyped.
    const fs: { readFileSync(u: URL): Uint8Array } = await import('node:fs' as string);
    const { RECORDED } = await import('../src/speech');
    for (const w of RECORDED) {
      const s = mp3Seconds(fs.readFileSync(new URL(`../public/audio/${w}.mp3`, import.meta.url)));
      expect(s, w).toBeLessThan(0.75);
      expect(s, w).toBeGreaterThan(0.2);
    }
  });
  it('plays clips for recorded words and sentences, and falls back for names', async () => {
    const { clipsFor } = await import('../src/speech');
    expect(clipsFor('suno')).toEqual(['suno']);
    expect(clipsFor('jan li moku.')).toEqual(['jan', 'li', 'moku']);
    expect(clipsFor('mi ___ e telo')).toEqual(['mi', 'e', 'telo']);
    expect(clipsFor('jan Pona li moku')).toBeNull();
    expect(clipsFor('')).toBeNull();
  });
});

/** An MP3's playing time, from its Xing/Info frame and LAME tag (encoder delay and padding taken off). */
function mp3Seconds(b: Uint8Array): number {
  const str = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  const u32 = (at: number) => new DataView(b.buffer, b.byteOffset).getUint32(at);
  let p = 0;
  if (str(0, 3) === 'ID3') p = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]);
  while (!(b[p] === 0xff && (b[p + 1] & 0xe0) === 0xe0)) p++;
  const head = str(p, p + 200);
  const x = Math.max(head.indexOf('Xing'), head.indexOf('Info'));
  if (x < 0) throw new Error('no Xing/Info frame');
  let q = p + x + 4;
  const flags = u32(q);
  const frames = u32(q + 4);
  q += 8 + (flags & 2 ? 4 : 0) + (flags & 4 ? 100 : 0) + (flags & 8 ? 4 : 0);
  const delay = (b[q + 21] << 4) | (b[q + 22] >> 4);
  const pad = ((b[q + 22] & 15) << 8) | b[q + 23];
  return (frames * 1152 - delay - pad) / 44100;
}
