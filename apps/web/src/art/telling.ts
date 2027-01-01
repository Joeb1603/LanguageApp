/* eslint-disable */
/*
 * o and a: the stories (TALES, 100 x 100, the top 14 cut off) and the pairs of scenes (SCENES). In a story someone in red
 * says it, and the next pictures show what comes of it. They were tried on Joe before they were built, without Joe being
 * told what the words mean (2026-12-30): docs/TEACHING.md.
 */
import { asleep, bedding, beast, shut, zz } from './acts';
import { inColour } from './colours';
import { one, sh, sleeve } from './kit';
import { FLAT, G, INK, OPENM, R, S1, S2, SMILE, Y, box, c, drop, el, f, fr, g, noSh, st, txt, who } from './pen';
import { D, HP, KILI } from './pictures';
import { SCENES } from './scenes';

type C = string[];
type Who = [C, C, string, 1?];
const kili = noSh(KILI);

/* Faces: what's drawn over the head at (50, 32). */
const noEyes = (s: C) => [44.5, 55.5].map((x) => c(x, 34, 2.8, s[0])).join('');
const FACE = {
  smile: () => SMILE,
  calm: () => FLAT,
  talk: () => OPENM,
  wow: () => c(44, 33.5, 3.1, INK) + c(56, 33.5, 3.1, INK) + c(43, 32.4, 1, '#fff') + c(55, 32.4, 1, '#fff') + st('M39.5 27.5q3.5-3.5 7-1M53.5 26.5q3.5-2.5 7 1', INK, 1.8) + el(50, 42, 3.6, 4.6, '#7a2230'),
  joy: (s: C) => noEyes(s) + st('M41 34.5q3.5-4 7 0M52 34.5q3.5-4 7 0', INK, 2) + f('M43 38h14a7 7.5 0 0 1-14 0z', '#7a2230') + f('M44 38h12v2.2h-12z', '#fff'),
  cry: (s: C) => noEyes(s) + st('M41 34q3.5 3 7 0M52 34q3.5 3 7 0', INK, 2) + st('M41 30l6-2.5M59 30l-6-2.5', INK, 1.8) + f('M44 45a6 5.5 0 0 1 12 0z', '#7a2230') + drop(41, 37, 0.62) + drop(59.5, 37, 0.62),
  yuck: (s: C) => noEyes(s) + st('M41.5 32l5.5 2.2l-5.5 2.2M58.5 32l-5.5 2.2l5.5 2.2', INK, 1.9) + st('M43.5 41q2.2-2.5 4.3 0t4.3 0t4.3 0', INK, 1.8) + el(52, 44, 2.6, 3, '#ff7d8a'),
  away: () => [44.5, 55.5].map((x) => el(x, 33.8, 3.5, 3.2, '#fff') + c(x + 1.6, 33.4, 2, INK)).join('') + FLAT,
};
type Face = keyof typeof FACE;

const RED: Who = [R, S1, INK], HER: Who = [G, S2, '#3b2416', 1], KID: Who = [Y, S1, '#8a4a22'];
/** Someone standing at x, their feet at y. more: drawn over them, in the bust's own frame. */
const at = (w: Who, face: Face, x: number, k: number, more = '', y = 94) =>
  sh(x, 27 * k, y) + g(x - 50 * k, y - 92 * k, k, who(w[0], w[1], w[2], w[3], FACE[face](w[1])) + more);
const arm = (w: Who, d: string, hx: number, hy: number) => sleeve(d, w[0][0], w[0][1], 9) + c(hx, hy, 6, w[1][0]);
const points = (w: Who, dy = 14) => sleeve(`M73 72L88 ${72 + dy * 0.4}L98 ${66 + dy}`, w[0][0], w[0][1], 9) + st(`M100 ${65 + dy}L113 ${61 + dy * 1.25}`, w[1][0], 4.6) + c(101, 65 + dy, 6, w[1][0]);
/** An open hand held out to the right. */
const palm = (w: Who) => sleeve('M73 73L86 82L98 74', w[0][0], w[0][1], 9) + st('M102 72H119', w[1][0], 6.5) + st('M104 69L101 63', w[1][0], 4.2) + c(102, 73, 6, w[1][0]);
const palmLeft = (w: Who) => `<g transform="translate(100 0) scale(-1 1)">${palm(w)}</g>`;
const armsUp = (w: Who) => arm(w, 'M27 72L12 62L8 42', 8, 38) + arm(w, 'M73 72L88 62L92 42', 92, 38);
const holds = (w: Who, what: string) => what + arm(w, 'M27 72L24 86L40 84', 42, 83) + arm(w, 'M73 72L76 86L60 84', 58, 83);
const FRUIT = g(28, 50, 0.44, kili), CRATE = g(24, 40, 0.52, HP.ijo);

const door = (x: number, h: number, open: boolean, y = 94) => {
  const w = h * 0.52;
  return box(x - 4, y - h - 4, w + 8, h + 4, 3, '#8a5a3b') + (open
    ? box(x, y - h, w, h, 1, '#fff3c4') + fr(`M${x + w} ${y - h}l${w * 0.55} ${-h * 0.06}v${h * 1.06}l${-w * 0.55} 0z`, '#c4874f', 1) + c(x + w * 1.42, y - h * 0.47, 2.6, Y[0])
    : box(x, y - h, w, h, 1, '#c4874f') + box(x + w * 0.16, y - h * 0.9, w * 0.68, h * 0.32, 2, '#a0673f') + box(x + w * 0.16, y - h * 0.38, w * 0.68, h * 0.28, 2, '#a0673f') + c(x + w * 0.84, y - h * 0.47, 2.8, Y[0]));
};
const BOWL = noSh(D.moku).replace(/<path d="M60 46L86 14M66 48L93 21"[^>]*>/, '');
/** The same bowl gone bad: a rotten apple didn't match the bowl in its row (2026-12-30). */
const OFF = BOWL.replace('#fffaf0', '#a9b56b').replace('#e4d9ec', '#7f8c45').replace(/stroke="#2a1636"([^>]*) opacity="\.3"/, 'stroke="#7f9a3a"$1') +
  c(34, 45, 3, '#5f6b2c') + c(46, 41, 2.4, '#5f6b2c') + c(43, 47, 1.8, '#5f6b2c') + st('M57 47Q58 36 64 40T72 33', '#6cc04a', 6.5) + c(72.5, 32.5, 1.5, INK);
const EMPTY = f('M36 82h28v6a3 3 0 0 1-3 3H39a3 3 0 0 1-3-3z', R[1]) + f('M14 50h72a36 35 0 0 1-72 0z', R[0]) + el(50, 50, 36, 7, '#b93640');
const bowl = (x: number, k: number, b = BOWL, y = 94) => sh(x, 24 * k, y) + g(x - 50 * k, y - 91 * k, k, b);
const cat = (x: number, k: number, y = 94) => beast('soweli', x, k, 0, noSh(D.soweli), y).b;
/** Fruit with a bite out of it, and what was inside. */
const bug = (x: number, y: number, k: number) => kili + c(80, 46, 12, '#fff8ea') + c(82, 58, 10, '#fff8ea') + g(x, y, k, noSh(D.pipi));
const asks = txt(27, 38, 22, '?', '#3aa0ff');
const bush = sh(74, 17) + g(46, 44, 0.54, noSh(D.bush));

/** The pictures of the stories, by the names in the core's `tales`. */
export const TALES: Record<string, string> = {
  askFruit: at(RED, 'talk', 25, 0.5, palm(RED)) + at(HER, 'calm', 76, 0.5, holds(HER, FRUIT)),
  giveFruit: at(RED, 'smile', 25, 0.5, palm(RED)) + at(HER, 'smile', 77, 0.5, palmLeft(HER)) + g(39.5, 58, 0.24, kili),
  haveFruit: at(RED, 'joy', 27, 0.5, holds(RED, FRUIT)) + at(HER, 'smile', 76, 0.5),
  askDoor: at(RED, 'talk', 26, 0.5, holds(RED, CRATE)) + door(56, 62, false),
  openDoor: at(RED, 'smile', 22, 0.5, holds(RED, CRATE)) + door(48, 62, true) + at(HER, 'smile', 64, 0.46),
  inDoor: door(30, 62, true) + at(RED, 'joy', 47, 0.5, holds(RED, CRATE)),
  askEat: at(RED, 'talk', 22, 0.48, points(RED)) + at(KID, 'away', 82, 0.4) + bowl(56, 0.3),
  eats: at(RED, 'smile', 22, 0.48) + at(KID, 'joy', 72, 0.44, arm(KID, 'M27 72L16 62L34 50', 38, 47) + st('M38 47l9-4', '#8a5a3b', 3)) + bowl(50, 0.3),
  ate: at(RED, 'smile', 22, 0.48) + at(KID, 'smile', 72, 0.44) + bowl(50, 0.3, EMPTY),
  boxShut: at(RED, 'calm', 27, 0.52) + sh(74, 17) + g(53, 53, 0.44, HP.ijo),
  boxCat: at(RED, 'calm', 27, 0.52, arm(RED, 'M73 72L88 70L96 60', 97, 58)) + sh(74, 17) + g(53, 36, 0.44, noSh(D.soweli)) + g(53, 53, 0.44, noSh(HP.ijo)),
  boxGlad: at(RED, 'joy', 27, 0.52, armsUp(RED)) + cat(75, 0.5),
  fruitNice: at(RED, 'smile', 50, 0.8, arm(RED, 'M73 74L90 78L86 62', 85, 60) + g(66, 28, 0.36, kili)),
  fruitBug: g(6, 4, 0.9, bug(60, 32, 0.34)),
  fruitYuck: at(RED, 'yuck', 44, 0.8, arm(RED, 'M73 74L92 76L98 66', 98, 64) + g(82, 32, 0.36, bug(56, 26, 0.45))),
  bushSeek: at(RED, 'calm', 27, 0.52) + asks + bush,
  bushTail: at(RED, 'calm', 27, 0.52) + asks + st('M90 84Q101 76 95 62', '#d9823b', 5) + bush,
  bushFound: at(RED, 'wow', 24, 0.52, points(RED, 0)) + g(54, 42, 0.44, noSh(D.soweli)) + sh(78, 17) + g(56, 58, 0.4, noSh(D.bush)),
};

const F = 101;
/**
 * The same sentences as choices in a question, where nobody is saying anything: someone only standing by read as part of the
 * sentence there (Joe, 2026-12-30, of the person beside the sleeping cat).
 */
export const ALONE: Record<string, string> = {
  'soweli li lape': asleep('soweli', 100, 0.86, 0),
};
Object.assign(SCENES, {
  'soweli li lape': at(RED, 'smile', 36, 0.86, '', F) + asleep('soweli', 142, 0.72, 0),
  'soweli o lape': at(RED, 'talk', 36, 0.86, points(RED), F) + cat(124, 0.6, F) + bedding(0, 173, 46),
  // What's good or bad shows on their face: a small smile here, against a's big one (Joe, 2026-12-30: "why is the guy indifferent if his food is good").
  'moku li pona': at(RED, 'smile', 42, 0.86, '', F) + bowl(142, 0.84, BOWL, F),
  'moku li pona a': at(RED, 'joy', 42, 0.86, armsUp(RED), F) + bowl(142, 0.84, BOWL, F),
  'moku li ike a': at(RED, 'cry', 42, 0.86, armsUp(RED), F) + bowl(142, 0.84, OFF, F),
});

/*
 * ale: one of them, then many, then all, and nothing else in the picture changes (Joe, 2027-01-01: "I can't tell what ale
 * means", of a crowd with a ring round it). What tells all from many is that with many, some are still left.
 */
const SIX = [0, 1, 2, 3, 4, 5];
/** Which of the six it's true of: the ones left at four are apart, so they're seen. */
const TURN = [1, 3, 5, 0, 2, 4];
const upTo = (n: number) => (i: number) => TURN.indexOf(i) < n;
/** Six cats, n of them asleep, each on its own cushion. k: size; dx, dy: from one to the next. */
const cats = (n: number, x: number, y: number, k: number, dx: number, dy: number) =>
  SIX.map((i) => {
    const [cx, cy, yes] = [x + (i % 3) * dx, y + Math.floor(i / 3) * dy, upTo(n)(i)];
    return box(cx - 44 * k, cy - 8 * k, 88 * k, 14 * k, 6 * k, yes ? '#3aa0ff' : '#d9cfe3') + beast('soweli', cx, k, 1, yes ? shut('soweli', noSh(D.soweli)) : noSh(D.soweli), cy - 3 * k).b.replace(/^<ellipse[^>]*>/, '') +
      (yes ? g(cx + 26 * k, cy - 78 * k, k * 1.1, zz(0, 0)) : '');
  }).join('');
const CORE = noSh(D.piniCore);
/** Six apples on a table, n of them eaten. */
const eaten = (n: number) =>
  at(RED, 'joy', 50, 0.5, '', 60) + box(5, 60, 90, 36, 6, '#c4874f') + box(5, 90, 90, 6, 3, '#a0673f') +
  SIX.map((i) => g(14 + (i % 3) * 27, 54.5 + Math.floor(i / 3) * 18, 0.18, upTo(n)(i) ? CORE : kili)).join('');
/** Six houses, n of them painted red. */
const houses = (n: number) => SIX.map((i) => g(3 + (i % 3) * 32, 17 + Math.floor(i / 3) * 41, 0.31, inColour('tomo', upTo(n)(i) ? 'loje' : 'walo'))).join('');
const HOW_MANY = { One: 1, Many: 4, All: 6 };
for (const [w, n] of Object.entries(HOW_MANY)) {
  TALES[`eaten${w}`] = eaten(n);
  TALES[`red${w}`] = houses(n);
  TALES[`cats${w}`] = cats(n, 17, 55, 0.32, 30, 40);
}
Object.assign(SCENES, {
  'soweli wan li lape': cats(1, 40, 55, 0.44, 58, 47) + one(74, 41, 30),
  'soweli mute li lape': cats(4, 40, 55, 0.44, 58, 47),
  'soweli ale li lape': cats(6, 40, 55, 0.44, 58, 47),
});
