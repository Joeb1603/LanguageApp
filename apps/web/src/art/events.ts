/* eslint-disable */
/* The rest of the sentences about doing something, from the later units. See together.ts for how they're used. */
import { add, beast, drawn, noShadow, pile, sees, sight, whoIs } from './acts';
import { ball, sh, sleeve } from './kit';
import { B, G, INK, O, OPENM, R, S1, S2, S3, Y, arr, box, c, el, f, g, noSh, rot, st } from './pen';
import { D } from './pictures';
import { at, body, inHands, theirs, type Who } from './together';

/** As in scenes.ts: `mine` gives the learner a sad mouth of their own for it. */
export const SAD = '<path d="M45 42q5-4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
const HEART = (x: number, y: number, k: number) => g(x, y, k, f('M0 12C-22-3-17-17-8-17-3-17 0-12 0-12S3-17 8-17C17-17 22-3 0 12z', '#ff5a5f') + f('M0 12C16 0 18-8 14-14 8-2 4 6 0 12z', '#d63f48'));
const TABLE = (x: number, w: number, y: number) => box(x, y, w, 7, 3, '#c4874f', '#a0673f') + box(x + 6, y + 7, 7, 94 - y, 2, '#a0673f') + box(x + w - 13, y + 7, 7, 94 - y, 2, '#8a5a3b');

/* Looking and having. */
add('jan li lukin e lipu', (p) => sees(p.jan, g(106, 14, 0.86, noSh(D[p.lipu]))), 'jan lipu 0', 'jan5 lipuPage 0', 'janBeard lipuNews 0', 'janGlasses lipuBooks 0');
add('soweli li lukin e sike', (p) => { const a = beast(p.soweli, 48, 0.94); return a.b + (p.soweli === 'cow' ? sight(92, 47, 110, 56) : sight(80, 42, 108, 54)) + sh(152, 26, 101) + g(112, 18, 0.84, noSh(D[p.sike])); }, 'soweli sike 0', 'fox sikeWheel 0', 'panda sikeCoin 0', 'cow sike 0');
const deadBug = (k: string) => sh(152, 24, 101) + g(110, 22, 0.84, rot(180, 50, 50, noSh(D[k]))) + st('M128 14l8 8M136 14l-8 8M164 10l8 8M172 10l-8 8', '#8f7fa3', 3.4);
add('mi lukin e pipi moli', (p, n) => sees(p.mi, deadBug(p.pipi) + (n % 2 ? g(172, 70, 0.32, noSh(D.leaf)) + g(104, 72, 0.3, noSh(D.leaf)) : '')), 'mi pipi 0', 'mi bee 0', 'mi ant 0', 'mi pipi 1');
add('kala li lukin e noka mi', (p) => box(2, 38, 196, 68, 9, '#8fd0ff') + f('M2 40q12-7 24 0t24 0 24 0 25 0 25 0 25 0 25 0 24 0V52H2z', '#5bb8ff') + noShadow(beast(p.kala, 50, 0.66, 0, undefined, 106).b) + sight(84, 78, 112, 78) + box(150, 30, 48, 9, 3, '#c4874f', '#a0673f') + box(176, 39, 9, 66, 2, '#a0673f') + g(108, 36, 0.66, noSh(D.noka).replaceAll(S1[0], whoIs(p.mi)[1][0]).replaceAll(S1[1], whoIs(p.mi)[1][1])) +
  g(124, -2, 0.4, drawn(p.mi)), 'kala mi 0', 'kalaBlue mi 0', 'shark mi 0', 'puffer mi 0');
add('mi jo e lipu mute', (p) => at(100, 1.08, inHands(0.54, 42)(whoIs(p.mi), pile(noSh(D[p.lipu])))), 'mi lipu 0', 'mi lipuPage 0', 'mi lipuNews 0', 'mi lipuBooks 0');
add('mi jo e mani mute', (p) => at(100, 1.08, inHands(0.56, 40, p.mi === 'mi2')(whoIs(p.mi), p.mani === 'maniNote' ? [68, 54, 40, 26].map((y, i) => g(6 + (i % 2) * 10, y - 26, 0.8, noSh(D.maniNote))).join('') : noSh(D[p.mani]))), 'mi maniNote 0', 'mi maniCoins 0', 'mi maniPurse 0', 'mi mani 0');

/* Making and breaking. */
const HAMMER = (a: number, x: number, y: number, k: number) => g(x, y, k, rot(a, 50, 90, box(45, 30, 10, 62, 5, '#c4874f', '#a0673f', 0.4) + box(28, 14, 42, 20, 4, '#7a7f8c', '#5c6170', 0.3)));
export const nail = (x: number, y: number) => st(`M${x} ${y}v14M${x - 5} ${y}h10`, '#7a7f8c', 3.6);
add('mi pali kepeken ilo', (p, n) => {
  const [t, s] = whoIs(p.mi);
  const me = at(56, 1, drawn(p.mi));
  if (p.ilo !== 'ilo') return me + TABLE(104, 88, 74) + (p.ilo === 'scissors' ? box(120, 50, 58, 24, 2, '#ffe58a', '#f0cf4d') : box(130, 40, 40, 34, 3, '#d99a5b', '#b97a40')) + g(98, 34, 0.42, noSh(D[p.ilo]), '30 50 50') + sleeve('M80 82L98 86L108 72', t[0], t[1], 9) + c(110, 68, 5.4, s[0]);
  const up = n % 2;
  return me + TABLE(104, 88, 80) + box(118, 68, 62, 12, 2, '#d99a5b', '#b97a40') + nail(152, up ? 54 : 60) + HAMMER(up ? 10 : 52, up ? 78 : 58, up ? -5 : 8, 0.62) + sleeve(up ? 'M80 82L98 82L108 58' : 'M80 82L96 86L92 72', t[0], t[1], 9) + c(up ? 109 : 92, up ? 52 : 66, 5.6, s[0]) + (up ? '' : st('M140 50l-6-6M152 46v-8M164 50l6-6', O[0], 3.6));
}, 'mi ilo 0', 'mi ilo 1', 'mi scissors 0', 'mi wrench 0');
add('mi pali kepeken ko', (p, n) => {
  const [t, s] = whoIs(p.mi);
  const made = [() => f('M128 78Q116 58 134 46H162Q180 58 168 78z', '#ff9ac2') + el(148, 46, 14, 4, '#e676a4'), () => el(148, 66, 24, 12, '#ff9ac2') + el(148, 50, 17, 9, '#ff9ac2') + el(148, 38, 10, 7, '#ff9ac2'), () => el(146, 62, 26, 16, '#ff9ac2') + c(168, 48, 11, '#ff9ac2') + f('M160 41l1-10 8 7zM170 38l7-7 1 10z', '#ff9ac2') + c(166, 47, 1.7, INK) + c(174, 47, 1.7, INK), () => g(112, 20, 0.7, noSh(D[p.ko]))][n % 4]();
  return at(56, 1, drawn(p.mi)) + TABLE(100, 92, 78) + made + sleeve('M80 80L100 86L118 66', t[0], t[1], 9) + c(122, 63, 5.8, s[0]);
}, 'mi ko 0', 'mi ko 1', 'mi ko 2', 'mi ko 3');
const BROKEN: Record<string, string> = {
  ilo: g(104, 26, 0.72, rot(-30, 50, 50, box(45, 40, 10, 36, 3, '#c4874f', '#a0673f') + f('M45 42l3-7 3 5 4-6v10H45z', '#c4874f'))) + g(134, 4, 0.72, rot(24, 50, 50, box(28, 24, 42, 20, 4, '#7a7f8c', '#5c6170') + box(45, 44, 10, 14, 1, '#c4874f') + f('M45 57l3 7 3-5 4 6v-9H45z', '#c4874f'))),
};
add('mi pakala e ilo', (p, n) => at(50, 1, body(whoIs(p.mi), n % 2 ? OPENM : SAD)) + sh(152, 34, 101) + (p.ilo === 'ilo' ? BROKEN.ilo : g(106, 16, 0.86, noSh(D[p.ilo]))) + st('M150 26l-7-9M160 22v-11M170 26l7-9', O[0], 4), 'mi ilo 0', 'mi ilo 1', 'mi pakalaPhone 0', 'mi pakalaPencil 0');

/* People. */
/** A parent, taller than their child. mama is as in the row, her purple a hair off so `mine` leaves it alone there and here. */
const PARENT: Record<string, Who> = { mama: [['#8e5bd1', '#6f3fb4'], S1, '#8a4a22', 1], mamaDad: [B, S3], mamaGran: [G, S1, '#c9bdd6', 1], mamaGramps: [O, S1, '#c9bdd6'] };
const kid = (x: number, k: number, w: Who) => at(x, k, body(w));
add('mi olin e sina', (p, n) => at(62, 0.96, drawn(p.mi)) + at(138, 0.96, drawn(p.sina)) + HEART(100, n % 2 ? 28 : 34, n % 2 ? 0.8 : 1.05) + (n % 2 ? HEART(112, 12, 0.5) + HEART(86, 12, 0.4) : ''), 'mi sina 0', 'mi sina2 1', 'mi sina 1', 'mi sina2 0');
add('mi olin e mama mi', (p) => at(58, 0.72, drawn(p.mi)) + at(134, 1.06, body(theirs(PARENT[p.mama]))) + HEART(88, 24, 1), 'mi mama 0', 'mi mamaDad 0', 'mi mamaGran 0', 'mi mamaGramps 0');
add('mama li pana e moku', (p) => {
  const w = PARENT[p.mama];
  return at(52, 1.04, body(w)) + kid(156, 0.7, p.mama === 'mama' ? [Y, S1, '#8a4a22'] : [['#ff9ac2', '#e676a4'], w[1], INK, 1]) + g(90, 36, 0.4, noSh(p.moku === 'moku' ? D.moku : D[p.moku])) + sleeve('M76 80L92 86L100 80', w[0][0], w[0][1], 9) + st('M104 76H118', w[1][0], 6) + arr(98, 22, 132, 22, 5, INK, 9);
}, 'mama moku 0', 'mamaDad burger 0', 'mamaGran cake 0', 'mamaGramps bread 0');
add('meli li lukin e mije', (p) => g(-6, 9, 1, D[p.meli]) + sight(100, 46, 128, 46) + g(100, 9, 1, D[p.mije]), 'meli mije 0', 'meliTwo mijeTwo 0', 'meliGran mijeGramps 0', 'meli mijeTwo 0');
const PLAYERS: Who[] = [[G, S1, '#6b4226'], [Y, S3, INK, 1], [B, S2]];
add('kulupu li musi', (_, n) => {
  const armsUp = (w: Who) => sleeve('M28 72L16 60L20 44', w[0][0], w[0][1], 9) + sleeve('M72 72L84 60L80 44', w[0][0], w[0][1], 9) + body(w) + c(20, 40, 5.6, w[1][0]) + c(80, 40, 5.6, w[1][0]);
  const toy = [ball(100, 14, 12, R[0], R[1]) + st('M89 12Q100 6 111 12M89 17Q100 23 111 17', '#fff', 2.2), g(84, 1, 0.32, D.musiKite), g(84, 0, 0.32, D.musi), g(84, -2, 0.34, D.sikeWheel)][n % 4];
  return PLAYERS.map((_, i) => at(38 + i * 62, 0.72, armsUp(PLAYERS[(i + n) % 3]))).join('') + toy;
}, '0', '1', '2', '3');

/* Animals playing, fighting and hunting. */
const YARN = (x: number, y: number, r: number) => ball(x, y, r, R[0], R[1]) + st(`M${x - r * 0.8} ${y - r * 0.4}Q${x} ${y - r} ${x + r * 0.8} ${y - r * 0.2}M${x - r * 0.9} ${y + r * 0.2}Q${x} ${y - r * 0.4} ${x + r * 0.9} ${y + r * 0.3}`, '#ffb3b6', 2.6) + st(`M${x} ${y + r}Q${x - 24} ${y + r + 4} ${x - 34} ${y + r - 4}`, R[0], 3.4);
add('soweli li musi', (p, n) => beast(p.soweli, 78, 0.94).b + (n % 2 ? sh(152, 14, 101) + ball(152, 60, 15, Y[0], O[0]) + st('M138 90q14-8 28 0M132 80l-5-5M172 80l5-5', INK, 3) : YARN(150, 82, 18)), 'soweli 0', 'fox 1', 'panda 0', 'cow 1');
add('soweli tu li utala', (p) => {
  const a = beast(p.soweli, 46, 0.8), b = beast(p.soweli, 46, 0.8);
  // Behind them, so it hides nobody's face.
  return f('M100 4l5 14 14-5-6 13 14 6-14 6 6 13-14-5-5 14-5-14-14 5 6-13-14-6 14-6-6-13 14 5z', Y[0], `stroke="${O[1]}" stroke-width="3" stroke-linejoin="round"`) + a.b + `<g transform="translate(200 0) scale(-1 1)">${b.b}</g>`;
}, 'soweli 0', 'fox 0', 'panda 0', 'cow 0');
add('soweli li alasa e waso', (p) => {
  const w = 0.62;
  return beast(p.soweli, 56, 0.94).b + st('M8 58H20M4 72H18M10 86H22', '#8f7fa3', 4) + noShadow(beast(p.waso, 158, w, 0, undefined, 72).b) + st('M104 64Q116 52 124 46', INK, 4.4, 'stroke-dasharray=".5 9"') + sh(158, 14, 101);
}, 'soweli waso 0', 'fox flyer 0', 'panda parrot 0', 'cow duck 0');
/** Reaching up for fruit on a tree. */
add('mi alasa e kili', (p) => {
  const [t, s] = whoIs(p.mi);
  const fruit = noSh(D[p.kili]);
  return sh(148, 30, 101) + box(141, 60, 14, 42, 3, '#8a5a3b', '#6b4226') + ball(148, 38, 36, '#3cb371', '#2a9157') + [[124, 12], [156, 14], [142, 34], [166, 38]].map(([x, y]) => g(x - 8, y - 4, 0.2, fruit)).join('') + at(62, 0.96, drawn(p.mi)) +
    sleeve('M84 80L98 72L106 54', t[0], t[1], 9) + g(98, 26, 0.24, fruit) + c(109, 48, 5.6, s[0]) + f('M22 84h30l-4 20H26z', '#e0b27a') + st('M22 84h30', '#a0673f', 4) + g(24, 68, 0.2, fruit) + g(33, 68, 0.2, fruit);
}, 'mi kili 0', 'mi pear 0', 'mi tomato 0', 'mi orange 0');
