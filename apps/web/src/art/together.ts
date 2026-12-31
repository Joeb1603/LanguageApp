/* eslint-disable */
/*
 * What a sentence says in one picture: someone holding what they have (Joe, 2026-12-29, of three separate pictures for
 * "ona li jo e kili": "you could show the person holding the fruit"). It goes above the sentence's row of pictures, never in
 * place of it. The cards for jo and ona are here too, as they're the same people.
 */
import { ALT, SENT_ALT } from './alts';
import { tagged } from './colours';
import { sh, sleeve } from './kit';
import { TOP, wearing } from './me';
import { B, G, INK, O, OPENM, P, R, S1, S2, S3, S4, Y, box, bub, c, f, g, noSh, st, who } from './pen';
import { D, HP, VAR } from './pictures';
import './asking';

type C = string[];
/** Someone's top, skin, hair and whether it's long. */
export type Who = [C, C, string?, 1?];
export const body = ([t, s, h, l]: Who, m?: string) => who(t, s, h, l, m);

/*
 * Birds that carry some scenery with them, without it (Joe, 2026-12-31, of two ducks asleep on sofas with their strip of water:
 * "Is this image meant to look like that"). In a scene they stand on the ground like the rest, or are given water or a branch.
 */
const FEET = (x: number[], y: number) => st(x.map((v) => `M${v} ${y}V90h-5`).join(''), O[0], 3.6);
const LAND: Record<string, string> = {
  duck: FEET([46, 58], 80) + D.duck.slice(0, D.duck.indexOf('<path d="M5 80q')),
  parrot: noSh(D.parrot).replace(/<path d="M8 78Q50 72 92 77"[^>]*>/, '').replace(/<path d="M20 78Q14 86 8 88"[^>]*>/, FEET([48, 58], 74)).replace(/<path d="M47 77v-3M55 77v-3"[^>]*>/, ''),
};
/** An animal's picture for a scene: only the animal. */
export const creature = (k: string): string => LAND[k] ?? noSh(D[k]);

/** What can't be made out against a top of each colour: a yellow duck vanished on a yellow one. */
const LOST: [C, string[]][] = [[R, ['kili', 'tomato']], [G, ['pear', 'maniNote']], [Y, ['duck']], [B, ['waso', 'seme']]];
/** A thing with an edge round it, for one held against a top in its own colour. */
const edged = (thing: string, k: number, col: string): string => {
  const w = 5 / k;
  return `<g stroke="${col}" stroke-width="${w}" stroke-linejoin="round">${thing.replace(/#[0-9a-f]{3,6}\b/g, col).replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${+n + w}"`)}</g>${thing}`;
};

/* Three ways to hold a thing, so having isn't one pose (Joe, 2026-12-29: "make it more general"). */
export type Pose = (w: Who, thing: string) => string;
/** The hands of someone who isn't mi: a hair off S1, which `mine` turns into the learner's own skin. */
export const theirs = (w: Who): Who => (w[1] === S1 ? [w[0], ['#f2b38b', '#dd9469'], w[2], w[3]] : w);
/** In front of them, both hands under it. what: the thing's picture, to see if it needs an edge. The learner's top could be any colour, so theirs always has one (grey on white). */
export const inHands = (k: number, y: number, what = ''): Pose => (w, thing) => {
  const [t, s] = w;
  const me = t === R ? wearing() : null;
  const edge = me || LOST.some(([top, ks]) => top === t && ks.includes(what));
  return body(w) + g(50 - 50 * k, y, k, edge ? edged(noSh(thing), k, me && TOP[me.top][0] === '#ffffff' ? '#a99ab8' : '#fff') : noSh(thing)) +
    sleeve(`M27 69L24 86L${50 - 42 * k + 4} ${y + 88 * k - 2}`, t[0], t[1], 9) + sleeve(`M73 69L76 86L${50 + 42 * k - 4} ${y + 88 * k - 2}`, t[0], t[1], 9) +
    c(50 - 42 * k + 6, y + 88 * k - 3, 5.8, s[0]) + c(50 + 42 * k - 6, y + 88 * k - 3, 5.8, s[1]);
};
/** On an open hand held out to the side. */
export const onPalm = (k: number): Pose => (w, thing) => {
  const [t, s] = w;
  return g(-13, 9, 0.9, body(w)) + g(79 - 50 * k, 65 - 91 * k, k, noSh(thing)) + sleeve('M50 74L56 82L66 74', t[0], t[1], 8.5) +
    st('M71 69.5H87', s[0], 6) + st('M72 66.5L69 62', s[0], 4) + c(71, 70, 5, s[0]);
};
/** Held up in one hand, which is dy below the thing's top. */
export const heldUp = (k: number, y: number, dy: number): Pose => (w, thing) => {
  const [t, s] = w;
  return g(-13, 9, 0.9, body(w)) + sleeve(`M50 74L66 78L76 ${y + 10}`, t[0], t[1], 8.5) + g(78 - 50 * k, y - dy * k, k, noSh(thing)) +
    c(77.5, y + 3, 5.4, s[0]) + st(`M74 ${y + 1}h7M74.3 ${y + 4.5}h6.6`, s[1], 1.6);
};
/** Tucked under one arm: the arm goes down outside it, with the hand under its bottom edge (Joe: it cut through the book). */
const underArm: Pose = (w, thing) => {
  const [t, s] = w;
  return body(w) + g(39, 53.5, 0.42, noSh(thing)) + sleeve('M74 67L84 77L81 87', t[0], t[1], 9) + st('M79 91H64', s[1], 6);
};

/* jo's card: people with things, each having theirs in a different way. */
const BOOK = box(22, 14, 56, 70, 5, '#fff', '#e2dce9', 0.2) + box(18, 12, 54, 74, 6, B[0]) + f('M24 12h8v74h-8a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z', B[1]) + box(40, 26, 24, 14, 3, '#fff');
D.jo = sh(50, 27, 93) + inHands(0.5, 44)([R, S1], HP.ijo);
D.joPalm = sh(33, 23, 93) + onPalm(0.4)([B, S3, INK, 1], D.sike);
D.joBook = sh(43, 27, 93) + g(-7, 0, 1, underArm([Y, S1, '#8a4a22', 1], BOOK));
D.joUp = sh(33, 23, 93) + heldUp(0.56, 54, 78)([P, S2], D.flower);
/* Having isn't only holding: someone outside their house, with its keys (Joe, 2026-12-29: "someone with keys to a house would
   be good outside a house"). */
const key = (a: number, x: number, col: string) =>
  `<g transform="rotate(${a} 83 62)"><circle cx="83" cy="53" r="5" fill="none" stroke="${col}" stroke-width="4"/>${st(`M83 47V29M83 31h${x}M83 38h${x * 0.8}`, col, 4)}</g>`;
D.joHouse = sh(29, 28, 93) + sh(58, 20, 93) + g(-8, 18.5, 0.8, noSh(D.tomo)) + g(26, 35, 0.63, body([G, S1, '#6b4226'])) +
  sleeve('M70 80L80 81L83 70', G[0], G[1], 6.5) + key(-24, -6, '#d99a00') + key(10, 6, '#f4b400') + c(83, 61, 5, S1[0]) + st('M80 59.7h6M80.3 63h5.4', S1[1], 1.4);

/* ona: two people talking, and whoever or whatever they mean, in the bubble and off to the side in the glow. Someone, a cat, a
   house: anything that isn't mi or sina (Joe, 2026-12-29: it was easy to take for jan or sina). */
const GREEN: Who = [G, S2], GIRL: Who = [Y, S4, '#8a5a3b', 1], TALL: Who = [P, S3, INK, 1], PINK: Who = [['#ff9ac2', '#e676a4'], S1, '#d8602a'];
const talker = who(R, S1, INK, 0, OPENM), blue = who(B, S1);
const face = (b: string, x: number, y: number, w = 32) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 0.906}" viewBox="26 8 48 43.5">${b}</svg>`;
const tiny = (b: string, k = 0.29) => g(24 - 50 * k, 21 - 50 * k, k, noSh(b));
const glow = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffc93c" opacity=".45"/>`;
const curve = (d: string, tip: string) => st(d, INK, 4) + f(tip, INK, `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`);
const about = (b: string, small: string, k: number) =>
  sh(17, 13) + sh(39, 13) + g(-8, 48, 0.48, talker) + g(15, 48, 0.48, blue) + bub(4, 4, 40, 34, 17, '#fff', INK, small) +
  glow(77, 60, 22, 37) + sh(77, 17) + g(77 - 50 * k, 92 - 92 * k, k, noSh(b)) + curve('M49 15Q63 9 71 17', 'M76 24L75 12.5L66 20z');
const someone = (w: Who) => about(body(w), face(body(w), 8, 6.5), 0.64);
D.ona = someone(GREEN);
D.ona2 = someone(GIRL);
D.ona3 = someone(TALL);
D.ona4 = someone(PINK);
D.onaCat = about(D.soweli, tiny(D.soweli), 0.5);
D.onaDog = about(D.dog, tiny(D.dog), 0.5);
D.onaHouse = about(D.tomo, tiny(D.tomo, 0.3), 0.56);
D.onaHut = about(D.hut, tiny(D.hut, 0.3), 0.5);

Object.assign(VAR, { jo: ['jo', 'joPalm', 'joHouse', 'joUp'], ona: ['ona', 'onaCat', 'ona2', 'onaHouse'] });
Object.assign(ALT, {
  jo: ['jo', 'joBook'], joPalm: ['joPalm'], joHouse: ['joHouse'], joUp: ['joUp'],
  ona: ['ona', 'ona3'], ona2: ['ona2', 'ona4'], onaCat: ['onaCat', 'onaDog'], onaHouse: ['onaHouse', 'onaHut'],
});
// In a sentence ona is a person: a cat there would be one more thing.
Object.assign(SENT_ALT, { ona: ['ona', 'ona2', 'ona3', 'ona4'] });

/* mi, sina, ona: the same three people, and only who's meant changes. */
/** Someone k times the usual size, standing at x; off: how far their shadow is from there. */
export const at = (x: number, k: number, b: string, off = 0) => sh(x + off * k, 27 * k, 101) + g(x - 50 * k, 101 - 92 * k, k, b);
const YOU: Who = [B, S4, '#d8602a', 1];
const X = { mi: 48, sina: 100, ona: 168 };
const three = (w: keyof typeof X) => {
  const meant = { mi: talker, sina: body(YOU), ona: body(GREEN) }[w];
  const arm = w === 'mi' ? sleeve('M61 80L66 91L56 89', R[0], R[1], 6.5) + c(52.5, 87.5, 4.4, S1[0])
    : w === 'sina' ? sleeve('M59 82L70 77', R[0], R[1], 6.5) + st('M74 75L84 71', S1[0], 3.8) + c(73, 75.5, 4.2, S1[0]) : '';
  return glow(X[w], 70, 25, 38) + at(X.mi, 0.62, talker) + at(X.sina, 0.62, body(YOU)) + at(X.ona, 0.62, body(GREEN)) + arm +
    bub(12, 3, 44, 34, 44, '#fff', INK, face(meant, 18, 5.5)) + (w === 'ona' ? curve('M62 16Q118 -2 151 28', 'M158 36L156.5 24L146.5 31z') : '');
};
/** Who's meant by each, by word: 200 × 108, like SCENES. */
export const MEANT: Record<string, string> = { mi: three('mi'), sina: three('sina'), ona: three('ona') };

/* One picture for a sentence. */
/** Who's who in each picture of mi, sina and ona in a sentence, so the one holding it is the one in the row under it. */
const PERSON: Record<string, Who> = { mi: [R, S1], mi2: [G, S2], sina: [B, S1], sina2: [Y, S3], ona: GREEN, ona2: GIRL, ona3: TALL, ona4: PINK };
const POSES: Pose[] = [inHands(0.54, 41), onPalm(0.42), heldUp(0.46, 52, 80)];
/** Lower, for a thing with a splash of colour at its top corner, which was over the chin. */
const LOW = inHands(0.46, 48);
/** Only fruit is held up in one hand: nobody holds a cat that way. */
const SMALL = new Set(['kili']);
const holding = (who: string, b: string, pose: number): string => {
  const i = pose ? 1 : 0;
  if (who === 'mi' || who === 'mi2') return at(100, 1.08, b, i ? -18 : 0);
  if (who === 'sina' || who === 'sina2') {
    // sina2 is pointed at by someone else, until the learner has a character: then it's them (see SINA2 in Art.tsx).
    return g(i ? -15 : 0, 0, 1, pointing(who)) + at(i ? 139 : 136, 1.06, b, i ? -18 : 0);
  }
  return at(26, 0.56, talker) + at(56, 0.56, blue) + '<ellipse cx="146" cy="56" rx="45" ry="52" fill="#ffc93c" opacity=".38"/>' + sh(146 - (i ? 19 : 0), 28.6, 101) + g(93, 3.5, 1.06, b) +
    bub(8, 3, 44, 36, 26, '#fff', INK, face(body(PERSON[who]), 13, 5.5, 34)) + st('M61 21Q82 8 103 17', INK, 4.5) + f('M112 21L101 9.5L98 23z', INK, `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`);
};
/** Who's who for sina, in a sentence about what they do: whoever points at them, and them. */
export const pointing = (who: string): string => {
  const p: Who = who === 'sina2' && !wearing() ? [P, S3] : [R, S1];
  return at(44, 0.68, body(p)) + sleeve('M56 87L78 76', p[0][0], p[0][1], 7.5) + st('M82 73L99 65', p[1][0], 4.6) + c(81, 74, 5.4, p[1][0]);
};
/** The person in a picture of mi, sina or ona, as the row under it draws them. */
export const person = (who: string): Who => (who === 'sina2' && wearing() ? [P, S3, INK, 1] : PERSON[who]);

/** jo: someone with their thing. */
export const having = (thing: string, hue?: string): Draw => (p, pose) => {
  const who = p.mi ?? p.sina ?? p.ona;
  // The blue bird couldn't be made out against sina's blue top.
  const n = who === 'sina' && p[thing] === 'waso' ? 1 : pose % (SMALL.has(thing) ? 3 : 2);
  const w = person(who);
  return holding(who, (hue && !n ? LOW : n ? POSES[n] : inHands(0.54, 41, p[thing]))(p.mi ? w : theirs(w), hue ? tagged(thing, hue) : creature(p[thing])), n);
};

/** Draws a sentence from the picture each of its nouns has in the row under it (p, by word), in one of a few ways (n). */
export type Draw = (p: Record<string, string>, n: number) => string;
/**
 * Every sentence with one: how it's drawn, and what its four pictures show when it's first met, as the picture of each noun in
 * order, then which way it's drawn. They have different people, things and poses, so it's what's said that they share (Joe,
 * 2026-12-29: "a few different combined pics to help with the context"). The first is what the row under it shows.
 * The ones about doing something are in acts.ts.
 */
export const TOGETHER: Record<string, { draw: Draw; four: string[] }> = {
  'mi jo e soweli': { draw: having('soweli'), four: ['mi soweli 0', 'mi fox 1', 'mi panda 0', 'mi rabbit 1'] },
  'ona li jo e kili': { draw: having('kili'), four: ['ona kili 0', 'ona2 pear 1', 'ona3 banana 2', 'ona4 grapes 0'] },
  'sina jo e waso': { draw: having('waso'), four: ['sina waso 1', 'sina2 owl 0', 'sina duck 0', 'sina2 parrot 1'] },
  'ona li jo e waso laso': { draw: having('waso', 'laso'), four: ['ona waso 0', 'ona2 waso 1', 'ona3 waso 0', 'ona4 waso 1'] },
};
const NOUNS = new Set(['jan', 'mi', 'sina', 'ona', 'soweli', 'waso', 'kili', 'kasi', 'telo', 'kala', 'pipi', 'kule', 'kalama', 'tomo', 'ma', 'poki', 'supa', 'lupa', 'nena', 'mun', 'lipu', 'sike', 'ilo', 'ko', 'mani', 'esun', 'mama', 'moku', 'meli', 'mije', 'ijo', 'seme', 'pan', 'len', 'linja', 'palisa']);
/** The words of a sentence that are drawn as someone or something. */
export const nounsOf = (s: string): string[] => s.split(' ').filter((w, i, a) => NOUNS.has(w) && (w !== 'moku' || a[i - 1] === 'e' || !i));
/**
 * The sentence in one 200 × 108 picture, or undefined if it hasn't one. pic says which picture each of its words has in the row, so
 * the two always match; n picks which way it's drawn.
 */
export const together = (s: string, pic: (k: string) => string, n = 0): string | undefined =>
  TOGETHER[s]?.draw(Object.fromEntries(nounsOf(s).map((k) => [k, pic(k)])), n);
/** Its four pictures for when it's first met. */
export const fourOf = (s: string): string[] =>
  TOGETHER[s].four.map((x) => {
    const a = x.split(' ');
    return together(s, (k) => a[nounsOf(s).indexOf(k)], +a[a.length - 1])!;
  });
