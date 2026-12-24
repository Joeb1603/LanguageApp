/**
 * The learner's own character, which stands for mi in the pictures (Joe, 2026-12-24). Only what can be picked, and how
 * toki pona says it: the drawing is in the web app (`art/me.ts`). Skin is never named or asked about, on purpose.
 */
import { shuffle, type Rng } from './rng';

export interface Look {
  skin: number;
  style: string;
  hair: number;
  /** The colour of a hat or headscarf. */
  scarf: number;
  eyes: number;
  spec: string;
  face: string;
  top: number;
  cut: string;
}

/** How many skin tones there are. */
export const SKINS = 6;
/** How toki pona says each hair, eye and clothes colour, in the order they're shown. A new one goes at the end: looks are saved by number. */
export const HAIR_SAID = ['pimeja', 'loje pimeja', 'jelo pimeja', 'jelo', 'loje jelo', 'walo', 'loje walo', 'laso'];
export const EYES_SAID = ['pimeja', 'loje pimeja', 'laso', 'laso', 'walo pimeja'];
export const TOP_SAID = ['loje', 'loje jelo', 'jelo', 'laso', 'laso', 'loje laso', 'loje walo', 'walo', 'pimeja'];
export const HATS = ['scarf', 'turban', 'beanie', 'cap'];
/** Every hairstyle, hat and headscarf, in the order they're shown. The fourth and fifth rows are men's long styles. */
export const STYLES = [
  'short', 'buzz', 'fade', 'sidePart', 'messy', 'quiff', 'flatTop', 'spiky', 'mohawk', 'bowl', 'curtains', 'pixie', 'receding', 'bald', 'curly',
  'flow', 'swept', 'undercut', 'underChin', 'underBack', 'underTail', 'underPlait', 'mullet', 'topKnot', 'manBun', 'messyKnot', 'highTail', 'halfTied',
  'lowBun', 'tiedBack', 'longThin', 'afro', 'puffs', 'cornrows', 'locs', 'locsLong', 'bob', 'curlBob', 'long', 'longFringe', 'longPart', 'wavy',
  'curlLong', 'halfUp', 'pony', 'highPony', 'bunches', 'plaits', 'sidePlait', 'bun', 'twoBuns', ...HATS,
];
/** Styles whose hair is long (suli). */
const LONG = new Set([
  'topKnot', 'manBun', 'messyKnot', 'highTail', 'lowBun', 'tiedBack', 'flow', 'swept', 'undercut', 'underChin', 'underBack', 'underTail', 'underPlait',
  'mullet', 'halfTied', 'longThin', 'afro', 'puffs', 'locsLong', 'lob', 'bob', 'curlBob', 'long', 'longFringe', 'longPart', 'wavy', 'curlLong', 'halfUp',
  'pony', 'highPony', 'bunches', 'plaits', 'sidePlait',
]);
export const FACES = [
  'none', 'stubble', 'pencil', 'tache', 'handlebar', 'walrus', 'goatee', 'circle', 'sideburns', 'mutton', 'strap', 'beard', 'bushy', 'longBeard', 'plaited',
];
export const SPECS = ['none', 'round', 'square', 'sun'];
export const CUTS = ['plain', 'stripes', 'hood', 'collar'];

/** Who the creator opens with. */
export const START_LOOK: Look = { skin: 3, style: 'curly', hair: 1, scarf: 4, eyes: 3, spec: 'round', face: 'none', top: 2, cut: 'plain' };

/** Tops whose stripes, strings or collar are blue, not white: yellow and white ones. */
export const TRIM_BLUE = [2, 7];

export const wearsHat = (l: Look): boolean => HATS.includes(l.style);

const COUNT: Partial<Record<keyof Look, number>> = { skin: SKINS, hair: HAIR_SAID.length, scarf: TOP_SAID.length, eyes: EYES_SAID.length, top: TOP_SAID.length };
const NAMED: Partial<Record<keyof Look, string[]>> = { style: STYLES, face: FACES, spec: SPECS, cut: CUTS };
const KEYS = Object.keys(START_LOOK) as (keyof Look)[];

/** Has the shape of a look, whether or not this version of the app has every choice in it. */
export const isLook = (x: unknown): x is Look =>
  !!x && typeof x === 'object' && KEYS.every((k) => typeof (x as Look)[k] === typeof START_LOOK[k]);

/** A saved look with anything this version doesn't have (a style from a newer one) put back to the starting choice. */
export function safeLook(x: Look): Look {
  const ok = (k: keyof Look) => (NAMED[k] ? NAMED[k]!.includes(x[k] as string) : Number.isInteger(x[k]) && (x[k] as number) >= 0 && (x[k] as number) < COUNT[k]!);
  return Object.fromEntries(KEYS.map((k) => [k, ok(k) ? x[k] : START_LOOK[k]])) as unknown as Look;
}

/** The dice: anything at all, with a bare face half the time (and always under a headscarf). */
export function randomLook(rng: Rng): Look {
  const n = (k: number) => Math.floor(rng() * k);
  const any = (a: string[]) => a[n(a.length)];
  const style = any(STYLES);
  return {
    skin: n(SKINS), style, hair: n(HAIR_SAID.length), scarf: n(TOP_SAID.length), eyes: n(EYES_SAID.length),
    spec: any(SPECS), face: style === 'scarf' || rng() < 0.5 ? 'none' : any(FACES), top: n(TOP_SAID.length), cut: any(CUTS),
  };
}

/** What a choice is called in toki pona: "linja lawa mi li loje". */
export function lookSays(k: keyof Look | 'beard', l: Look): string {
  switch (k) {
    // A beard takes the hair's colour, and may be all the hair there is: "linja lawa" under a bald head was wrong.
    case 'beard':
      return `linja uta mi li ${HAIR_SAID[l.hair]}`;
    case 'skin':
      return 'ni li selo mi';
    case 'style':
      return l.style === 'bald' ? 'mi jo ala e linja lawa' : wearsHat(l) ? 'mi jo e len lawa' : `linja lawa mi li ${LONG.has(l.style) ? 'suli' : 'lili'}`;
    case 'hair':
      return `linja lawa mi li ${HAIR_SAID[l.hair]}`;
    case 'scarf':
      return `len lawa mi li ${TOP_SAID[l.scarf]}`;
    case 'eyes':
      return `lukin mi li ${EYES_SAID[l.eyes]}`;
    case 'spec':
      return l.spec === 'none' ? 'mi jo ala e ilo lukin' : 'mi jo e ilo lukin';
    case 'face':
      return l.face === 'none' ? 'mi jo ala e linja uta' : 'mi jo e linja uta';
    case 'top':
      return `len mi li ${TOP_SAID[l.top]}`;
    case 'cut':
      return l.cut === 'stripes' ? 'linja li lon len mi' : 'ni li len mi';
  }
}

/** Which part of the character a question shows. */
export type LookPart = 'top' | 'head' | 'face' | 'eyes';

/** Questions about how the learner looks: a sentence with a gap, and what could go in it. */
export function lookQuestions(l: Look, rng: Rng): { t: 'me'; q: string; a: string; o: string[]; z: LookPart }[] {
  const ask = (z: LookPart, q: string, a: string, wrong: string[]) => ({ t: 'me' as const, q, a, o: shuffle([a, ...shuffle(wrong, rng).slice(0, 2)], rng), z });
  // Never a wrong choice that's partly true: none of the words in the answer, and no other colour drawn on that thing.
  const colour = (z: LookPart, q: string, a: string, also: string[] = []) =>
    ask(z, q, a, ['loje', 'jelo', 'laso', 'walo', 'pimeja'].filter((x) => !a.split(' ').includes(x) && !also.includes(x)));
  return [
    // Stripes, a hood's strings and a collar.
    colour('top', 'len mi li _', TOP_SAID[l.top], l.cut === 'plain' ? [] : [TRIM_BLUE.includes(l.top) ? 'laso' : 'walo']),
    wearsHat(l)
      ? colour('head', 'len lawa mi li _', TOP_SAID[l.scarf], l.style === 'beanie' ? ['walo'] : [])
      : l.style === 'bald'
        ? ask('head', 'mi jo ala e _', 'linja lawa', ['uta', 'lawa'])
        : colour('head', 'linja lawa mi li _', HAIR_SAID[l.hair]),
    // Dark glasses hide the eyes. (Every eye has some white and a black middle.)
    l.spec === 'sun' ? ask('face', 'mi jo e _', 'ilo lukin', ['moku', 'soweli']) : colour('eyes', 'lukin mi li _', EYES_SAID[l.eyes], ['walo', 'pimeja']),
  ];
}
