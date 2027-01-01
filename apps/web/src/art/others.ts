/* eslint-disable */
/*
 * The sentences that were left with only a row of pictures: telling someone to do something, wanting, asking, being ill, and a
 * few more (Joe, 2026-12-30, of "ona li jo e ijo": "Why doesn't this have the combined image"). See together.ts for how they're used.
 */
import { add, asleep, beast, bedding, drawn, inBed, noShadow, nodding, sight, twoPalms, whoIs } from './acts';
import { around } from './animals';
import { SAD, nail } from './events';
import { every, point, sh, sleeve } from './kit';
import { heart, thought } from './scenes';
import { B, G, INK, O, P, R, S1, S2, S3, S4, Y, arr, box, bub, c, el, f, fade, g, note, noSh, rot, spark, st, txt, waves, who } from './pen';
import { D, HP } from './pictures';
import { at, body, having, inHands, onPalm, person, pointing, type Who } from './together';
import { inside } from './where';

const flip = (b: string) => `<g transform="translate(200 0) scale(-1 1)">${b}</g>`;
const Q = (x: number, y: number, s: number, col = '#3aa0ff') => txt(x, y, s, '?', col);
const hook = (d: string, tip: string, col = INK) => st(d, col, 4.4) + f(tip, col, `stroke="${col}" stroke-width="2" stroke-linejoin="round"`);

/* Having. */
add('ona li jo e ijo', having('ijo'), 'ona ijo 0', 'ona2 ijoBall 1', 'ona3 ijoKey 1', 'ona4 phoneTool 0');
add('sina jo e seme', having('seme'), 'sina seme 0', 'sina2 seme 1', 'sina seme 1', 'sina2 seme 0');

/* ni: a finger pointing at it. */
const pointed = (b: string) => `<ellipse cx="136" cy="98" rx="50" ry="8" fill="none" stroke="#8f7fa3" stroke-width="3.4" stroke-dasharray="8 7" stroke-linecap="round"/>` + b + g(4, 25, 0.74, rot(90, 50, 50, point(R[0], R[1])));
add('ni li waso', (p) => pointed(beast(p.waso, 138, 0.96, 1).b), 'waso 0', 'owl 0', 'duck 0', 'parrot 0');
/** Something nobody can make out, under a cloth. */
const CLOTHS = [P, B, G, O];
const COVER = ['M100 98Q104 40 136 34Q168 40 172 98z', 'M96 98Q98 62 116 56L124 30H148L156 56Q174 62 176 98z', 'M102 98Q100 26 118 24H154Q172 26 170 98z', 'M92 98Q96 66 122 58Q136 36 150 58Q176 66 180 98z'];
add('ni li seme', (_, n) => { const [a, d] = CLOTHS[n % 4]; return pointed(sh(136, 40, 100) + f(COVER[n % 4], a) + st('M120 94Q122 80 118 70M152 94Q150 80 155 70', d, 4) + Q(136, 86, 40, '#fff')); }, '0', '1', '2', '3');

/* Telling someone to: whoever says it, with o in their bubble, and the one it's said to doing it. */
const TOLD: Who[] = [[Y, S3, INK, 1], [G, S1, '#8a4a22'], [B, S2], [P, S4, '#8a5a3b', 1]];
const WHOM = ['jan5', 'janBeard', 'janGlasses'];
const told = (n: number) => TOLD[n % 4];
type Arm = 'out' | 'stop' | 'beckon' | 'none';
const teller = (arm: Arm = 'out', b = who(R, S1), x = 38) =>
  at(x, 0.82, b + (arm === 'out' ? sleeve('M72 72L86 78L96 70', R[0], R[1], 9) + st('M99 68L108 64', S1[0], 6)
    : arm === 'stop' ? sleeve('M72 72L88 72L96 60', R[0], R[1], 9) + c(97, 55, 6, S1[0]) + st('M93 51V42M97 50V39M101 51V42', S1[0], 3.6) + st('M91 56l-4-4', S1[0], 3.4)
    : arm === 'beckon' ? sleeve('M72 72L88 76L92 60', R[0], R[1], 9) + c(92, 55, 5.6, S1[0]) + st('M89 52l-5-7M93 50l-4-8', S1[0], 3.6) + st('M99 40Q93 32 84 35', INK, 3) + f('M80 38l8-6v8z', INK) : '')) +
  g(x + 10, -3, 0.42, HP.o);
/** Facing whoever says it. */
const facing = (b: string) => flip(b);
const four4 = ['0', '1', '2', '3'];
add('o lukin e ni', (_, n) => {
  const [t, s, h, l] = told(n);
  const w = who(t, s, h, l) + [44.5, 55.5].map((x) => el(x, 33.8, 3.5, 3.2, '#fff') + c(x + 1.4, 34.4, 2, INK)).join('');
  return teller() + `<ellipse cx="108" cy="98" rx="19" ry="5" fill="none" stroke="#8f7fa3" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>` + g(91, 65, 0.34, noSh(D[['flower', 'sike', 'bear', 'cake'][n % 4]])) + facing(at(38, 0.86, w)) + sight(143, 46, 118, 66);
}, ...four4);
add('o lape', (_, n) => teller() + (n % 4 === 3 ? at(156, 0.86, nodding('jan5')) + st('M176 34h8l-8 10h8M184 16h9l-9 11h9', INK, 3) : g(103, 14, 0.94, inBed(WHOM[n % 4]))), ...four4);
/** Their mouth wide open. */
const WIDE = el(50, 42, 6.2, 6.6, '#7a2230') + el(50, 46, 4, 2.6, '#ff7f96');
add('o open e uta', (_, n) => teller() + at(150, 1.02, body(told(n), WIDE)) + st('M128 40l-8-4M126 48h-9M172 40l8-4M174 48h9', O[0], 3.6), ...four4);
add('o lukin e sijelo mi', (p, n) => {
  const [t, s, h, l] = told(n), w = person(p.mi);
  const me = drawn(p.mi);
  // Their whole self, legs too, with the line that sijelo has.
  const legs = st('M43 88V118M57 88V118', '#3f4350', 11) + st('M42 122h-5M58 122h5', INK, 7);
  return sh(50, 22, 103) + g(12, -4, 0.8, around(legs + me)) + sleeve('M66 57L74 62L58 58', w[0][0], w[0][1], 6.5) + c(57, 57.500, 4.4, w[1][0]) +
    g(76, -3, 0.42, HP.o) + facing(at(38, 0.9, who(t, s, h, l) + [44.5, 55.5].map((x) => el(x, 33.8, 3.5, 3.2, '#fff') + c(x + 1.4, 33.8, 2, INK)).join(''))) + sight(140, 46, 90, 50);
}, 'mi 0', 'mi 1', 'mi 2', 'mi 3');
add('o kama', (_, n) => teller('beckon') + at(164, 0.86, body(told(n))) + arr(136, 74, 102, 74, 6, INK, 10), ...four4);
add('o lukin e monsi', (_, n) => {
  const [t, s, h, l] = told(n), k = ['soweli', 'waso', 'fox', 'rabbit'][n % 4];
  return teller() + at(126, 0.84, who(t, s, h, l) + [44.5, 55.5].map((x) => el(x, 33.8, 3.5, 3.2, '#fff') + c(x + 1.6, 33.8, 2, INK)).join('')) + beast(k, 178, 0.4, 1).b + sight(144, 54, 162, 72) + hook('M124 20Q152 4 172 34', 'M175 44L166 35L178 31z');
}, ...four4);
add('o weka', (_, n) => teller() + `<ellipse cx="108" cy="73" rx="14" ry="26" fill="none" stroke="#8f7fa3" stroke-width="3.6" stroke-dasharray="7 6" stroke-linecap="round"/>` + arr(124, 34, 158, 34, 6, INK, 10) + at(166, 0.72, body(told(n))), ...four4);
add('o awen', (_, n) => teller('stop') + (n % 2 ? at(150, 0.92, body(told(n))) : beast(n % 4 ? 'rabbit' : 'dog', 150, 0.78, 1).b) + g(176, 2, 0.24, D.awen), ...four4);
add('o kepeken ilo', (_, n) => {
  const [t, s] = told(n);
  // The hammer the other way round, so its handle is in their hand.
  return teller() + facing(at(40, 0.92, body(told(n)))) + box(80, 88, 36, 13, 2, '#d99a5b', '#b97a40') + nail(98, 74) + `<g transform="translate(138 14) scale(-.56 .56)">${noSh(D.ilo)}</g>` + sleeve('M142 82L132 86L126 72', t[0], t[1], 8) + c(125, 66, 5.4, s[0]);
}, ...four4);
const does = (thing: (w: Who) => string) => (_: unknown, n: number) => teller() + thing(told(n));
add('o open e poki', does((w) => at(152, 1, inHands(0.52, 46)(w, D.openbox)) + st('M120 44l-7-6M184 44l7-6', O[0], 4)), ...four4);
/** Giving it to whoever asks. */
const giving = (thing: (w: Who) => string) => (_: unknown, n: number) => teller() + facing(at(44, 0.9, thing(told(n)))) + arr(116, 34, 96, 46, 4, INK, 8);
add('o pana e palisa', giving((w) => onPalm(0.42)(w, D.palisa)), ...four4);
add('o pana e mani', giving((w) => onPalm(0.42)(w, D.maniNote)), ...four4);
add('o weka e selo', does((w) => at(150, 1, inHands(0.54, 44)(w, D.selo)) + hook('M176 62Q194 56 192 36', 'M192 27L186.500 38H197z')), ...four4);
add('o weka e jaki', does((w) => at(138, 0.94, inHands(0.5, 45)(w, D.jaki)) + arr(170, 72, 192, 72, 6, INK, 10)), ...four4);
add('o pana e telo anu kili', (p, n) => {
  const w = told(n), [, s] = w;
  const arm = sleeve('M71 74L80 83L90 76', w[0][0], w[0][1], 9) + st('M94 72H108', s[0], 6) + c(94, 72, 5, s[0]);
  return teller() + at(146, 0.72, body(w) + arm + `<g transform="translate(100 0) scale(-1 1)">${arm}</g>` + g(80, 22, 0.5, noSh(D[p.telo])) + g(-30, 23, 0.5, noSh(D[p.kili]))) + Q(146, 28, 26);
}, 'telo kili 0', 'telo pear 1', 'telo tomato 2', 'telo kiwi 3');

/* Wanting: it's in their thought. */
const wants = (b: string, n: number, thing: string) => {
  const s = b + thought(thing);
  return n % 2 ? flip(s) : s;
};
const wantIt = (b: string) => g(103, 9, 0.6, noSh(b)) + heart(174, 40, 0.75);
/** Hands open and empty, in every other one. */
const empty = (k: string) => {
  const [t, s] = whoIs(k);
  const arm = sleeve('M72 72L84 82L92 74', t[0], t[1], 9) + st('M94 71l8-4', s[0], 5) + c(93, 72, 5, s[0]);
  return drawn(k) + arm + `<g transform="translate(100 0) scale(-1 1)">${arm}</g>`;
};
const me = (p: Record<string, string>, n: number) => at(46, n > 1 ? 0.8 : 1, (n > 1 ? empty : drawn)(p.mi));
add('mi wile e ilo', (p, n) => wants(me(p, n), n, wantIt(D[p.ilo])), 'mi ilo 0', 'mi scissors 1', 'mi wrench 2', 'mi ilo 3');
add('mi wile e len', (p, n) => wants(me(p, n), n, wantIt(D[p.len])), 'mi len 0', 'mi lenTrousers 1', 'mi lenHat 2', 'mi len 3');
add('mi wile e pan', (p, n) => wants(me(p, n), n, wantIt(D[p.pan])), 'mi pan 0', 'mi panRice 1', 'mi panPasta 2', 'mi pan 3');
add('soweli li wile e linja', (p, n) => wants(beast(p.soweli, 46, 0.86).b, n, wantIt(D[p.linja])), 'soweli linja 0', 'fox linjaSpool 1', 'panda linjaRope 0', 'cow linja 1');
const SNOW = (x: number, y: number) => g(x, y, 0.24, D.lete);
add('mi wile e telo lete', (p, n) => wants(me(p, n), n, g(100, 11, 0.56, noSh(D[p.telo])) + SNOW(138, 10) + SNOW(140, 44) + heart(178, 40, 0.65)), 'mi telo 0', 'mi telo 1', 'mi telo 2', 'mi telo 3');
/** At home, with the sign for awen. */
add('mi wile awen', (p, n) => wants(me(p, n), n, g(102, 8, 0.62, noSh(D.tomo)) + g(140, 32, 0.4, noSh(drawn(p.mi))) + g(171, 10, 0.2, D.awen)), 'mi 0', 'mi 1', 'mi 2', 'mi 3');

/* First, second: a line of people, the first of them at the front. */
const place = (x: number, i: number, on: boolean) => c(x, 13, 10, on ? Y[0] : '#c9bdd6') + txt(x, 19, 16, String(i));
/** The others in it, in grey: in colours, they changed what sina changes to when the learner wears the same (see `mine`). */
const GREY = ['#b9aec8', '#a196b3'];
const LINE: Who[] = [[GREY, S1, '#8a4a22'], [GREY, S3, INK, 1], [GREY, S2], [GREY, S3], [GREY, S4, '#d8602a', 1]];
const other = (i: number, n: number) => fade(body(LINE[(i + n) % 5]), 0.6);
add('sina nanpa wan', (p, n) => pointing(p.sina) + at(122, 0.8, drawn(p.sina)) + at(158, 0.6, other(0, n)) + at(184, 0.6, other(1, n)) + place(122, 1, true) + place(158, 2, false) + place(184, 3, false), 'sina 0', 'sina2 1', 'sina 2', 'sina2 3');
add('mi nanpa tu', (p, n) => at(46, 0.74, other(0, n)) + at(100, 0.84, drawn(p.mi)) + at(154, 0.74, other(1, n)) + place(46, 1, false) + place(100, 2, true) + place(154, 3, false), 'mi 0', 'mi 1', 'mi 2', 'mi 3');

/* Making a sound. */
add('soweli li mu', (p) => beast(p.soweli, 56, 0.94).b + g(104, 12, 0.82, D.mu), 'soweli 0', 'cow 0', 'fox 0', 'dog 0');
add('pipi li kalama', (p, n) => el(76, 98, 66, 7, '#5cc46d') + beast(p.pipi, 70, 0.92, 0, undefined, 98).b + waves(128, 52, 1.1) + (n % 2 ? note(168, 44, 0.9, P[0]) : ''), 'pipi 0', 'bee 1', 'ant 0', 'bee 0');

/* The body. */
const LEG2 = (x: number, d: number, s: string[]) => f(`M${x - 8} 56h16v14h-16z`, B[0]) + f(`M${x - 6} 69h12l-1 24h-10z`, s[0]) + st(`M${x} 97h${d * 9}`, s[0], 9);
add('mi jo e noka tu', (p, n) => {
  const s = person(p.mi)[1];
  const marks = [arr(66, 80, 82, 80, 5, INK, 8) + arr(136, 80, 120, 80, 5, INK, 8), place(74, 1, true).replace(/cy="13"/, 'cy="84"').replace('y="19"', 'y="90"') + place(128, 2, true).replace(/cy="13"/, 'cy="84"').replace('y="19"', 'y="90"')][n % 2];
  return (n > 1 ? el(101, 82, 34, 24, '#ffe9a8') : '') + sh(101, 32, 102) + LEG2(91, -1, s) + LEG2(111, 1, s) + g(66, -2, 0.7, drawn(p.mi)) + marks;
}, 'mi 0', 'mi 1', 'mi 2', 'mi 3');
/** Arrows to each of its legs. */
const LEGS: Record<string, [number, number, number][]> = {
  pipi: [[8, 34, 20], [4, 58, 0], [10, 84, -25], [92, 34, 160], [96, 58, 180], [90, 84, 205]],
  bee: [[36, 104, -90], [52, 106, -90], [68, 104, -90]],
  ant: [[36, 100, -90], [60, 104, -90], [84, 98, -90]],
};
add('pipi li jo e noka mute', (p, n) => {
  const k = p.pipi === 'bee' ? 0.84 : 0.92;
  return g(100 - 50 * k, p.pipi === 'pipi' ? 8 : p.pipi === 'bee' ? 2 : -8, k, noSh(D[p.pipi]) + LEGS[p.pipi].map(([x, y, a]) => rot(a, x, y, arr(x - 17, y, x - 3, y, 4.5, n % 2 ? O[1] : INK, 7))).join(''));
}, 'pipi 0', 'bee 0', 'ant 0', 'pipi 1');
const zig = (x: number, y: number, a: number) => rot(a, x, y, f(`M${x} ${y}l8-14 1 8 8-1-9 15-1-9z`, R[0]));
add('lawa mi li ike', (p, n) => {
  const [t, s] = whoIs(p.mi);
  const arm = sleeve('M27 74L14 58L30 36', t[0], t[1], 9) + c(32, 32, 5.6, s[0]);
  const over = [zig(22, 14, -30) + zig(72, 14, 20) + zig(46, 6, -5), zig(76, 22, 30) + zig(12, 22, -40), st('M50 4c-9-3-9-11 0-10s8 13-3 12', P[0], 3.4), zig(72, 14, 20) + zig(80, 34, 50)][n % 4];
  const both = arm + (n % 2 ? '' : `<g transform="translate(100 0) scale(-1 1)">${arm}</g>`);
  return at(100, 0.94, body([t, s, INK], SAD) + both + over);
}, 'mi 0', 'mi 1', 'mi 2', 'mi 3');
add('uta mi li ike', (p, n) => {
  const [t, s] = whoIs(p.mi);
  const TOOTH = g(134, 6, 1, bub(0, 0, 44, 40, 8, '#fff', INK, f('M12 12Q22 7 32 12Q36 18 31 26Q30 34 27 33Q25 26 22 26T17 33Q14 34 13 26Q8 18 12 12z', '#eef4fb', 'stroke="#8fb9d6" stroke-width="2"') + st('M24 13l-4 6 5 2-3 5', R[0], 2.6)));
  const sore = zig(66, 40, 60) + zig(68, 52, 90);
  return at(n % 2 ? 86 : 100, 1, body([t, s, INK], SAD) + sleeve('M27 74L12 66L33 50', t[0], t[1], 9) + c(36, 47, 5.6, s[0]) + sore + (n > 1 ? c(60, 41, 3.6, '#ff8f92', 'opacity=".7"') : '')) + (n % 2 ? TOOTH : '');
}, 'mi 0', 'mi 1', 'mi 2', 'mi 3');

/* Staying: by day and still there at night. */
add('soweli li awen lon tomo', (p) => {
  const moon = f('M184 12a17 17 0 1 0 10 28a14 14 0 0 1-10-28z', '#ffd84d');
  return c(20, 26, 11, Y[0]) + st('M20 8V5M20 47v-3M2 26h-1M39 26h-2M7 13l-2-2M33 13l2-2M7 39l-2 2M33 39l2 2', Y[1], 3.4) + moon + spark(166, 14, 4, '#ffb400') + inside(p.tomo, bedding(1, 88, 54) + noShadow(beast(p.soweli, 88, 0.48, 0, undefined, 86).b)) + arr(18, 74, 36, 74, 5, INK, 8) + arr(166, 74, 184, 74, 5, INK, 8);
}, 'soweli tomo 0', 'fox hut 0', 'panda flats 0', 'cow shop 0');
/** All eaten. */
const EMPTY: Record<string, string> = { moku: f('M108 56H188Q186 82 166 90V96H130V90Q110 82 108 56z', R[0]) + f('M168 56H188Q186 82 166 90V96H152Q170 80 168 56z', R[1]) + el(148, 56, 40, 8, R[1]) + el(148, 57, 33, 5.500, '#fff') + c(138, 57, 1.8, '#d8c9a0') + c(156, 58, 1.6, '#d8c9a0') };
const PLATE = el(148, 84, 44, 13, '#c9dcf0') + el(148, 81, 44, 13, '#fff') + el(148, 81, 28, 7, '#dfeaf5') + c(138, 80, 2, '#c4874f') + c(152, 83, 1.8, '#c4874f') + c(160, 79, 1.6, '#c4874f');
add('moku li pini', (p) => sh(148, 34, 101) + sh(42, 24, 100) + g(6, 28, 0.72, noSh(D[p.moku])) + arr(82, 66, 97, 66, 6, INK, 9) + (EMPTY[p.moku] ?? PLATE), 'moku 0', 'burger 0', 'cake 0', 'pizza 0');

/* Feeling. */
add('mi pilin pona', (p, n) => {
  const [t, s] = whoIs(p.mi);
  const why = [c(166, 34, 15, Y[0]) + st('M166 10V7M166 61v-3M142 34h-3M193 34h-3M149 17l-2-2M183 17l2-2M149 51l-2 2M183 51l2 2', Y[1], 4), sh(160, 20, 101) + g(122, 24, 0.84, noSh(D.flower)), note(150, 58, 1.5, P[0]) + note(176, 40, 1.2, B[0]), sh(158, 24, 101) + g(118, 24, 0.84, noSh(D.cake))][n % 4];
  return at(80, 1, drawn(p.mi) + sleeve('M74 74L74 88L58 78', t[0], t[1], 9) + c(55, 76, 5.4, s[0])) + g(18, 4, 0.34, D.pona) + heart(30, 58, 0.55) + why;
}, 'mi 0', 'mi 1', 'mi 2', 'mi 3');
const FACES = [['#ffc93c', 'M-6 4q6 6 12 0'], ['#8fc4ff', 'M-6 7q6-6 12 0'], ['#ff8f82', 'M-6 6h12'], ['#c6a4ea', 'M-3 5a3 3.500 0 0 0 6 0a3 3.500 0 0 0-6 0']];
add('sina pilin seme', (p, n) => pointing(p.sina) + at(132, 0.92, drawn(p.sina)) + FACES.map((_, i) => { const [x, y] = [[86, 26], [104, 12], [162, 14], [182, 30]][i], [col, mouth] = FACES[(i + n) % 4]; return c(x, y, 11, col) + c(x - 4, y - 2, 1.6, INK) + c(x + 4, y - 2, 1.6, INK) + g(x, y, 1, st(mouth, INK, 2)); }).join('') + Q(172, 74, 34), 'sina 0', 'sina2 1', 'sina 2', 'sina2 3');

/* This or that. */
add('mi moku e kili anu pan', (p) => twoPalms(p.mi, noSh(D[p.pan]), noSh(D[p.kili])) + Q(148, 30, 30) + Q(52, 30, 30), 'mi kili pan 0', 'mi pear panRice 0', 'mi tomato panPasta 0', 'mi kiwi pan 0');

/* pu: reading the book. */
const reads = (k: string) => { const w = whoIs(k); return drawn(k) + inHands(0.5, 46)(w, D.pu).slice(body(w).length); };
const BESIDE = [() => '', () => sh(164, 24, 101) + g(118, 10, 0.98, noSh(D.tree)), () => c(170, 26, 13, Y[0]) + st('M170 6V4M170 50v-2M148 26h-2M194 26h-2M154 11l-1-1M186 11l1-1M154 41l-1 1M186 41l1 1', Y[1], 3.6), () => asleep('soweli', 156, 0.5)];
add('mi pu', (p, n) => BESIDE[n % 4]() + at(n % 4 ? 74 : 100, 1.06, reads(p.mi)), 'mi 0', 'mi 1', 'mi 2', 'mi 3');
add('o pu', does((w) => at(150, 1, inHands(0.5, 46)(w, D.pu))), ...four4);
add('mi en sina li pu', (p, n) => { const [a, b] = n % 2 ? [142, 58] : [58, 142]; return (n > 1 ? g(-70, 0, 1, BESIDE[2]()) : '') + at(a, 0.98, reads(p.mi)) + at(b, 0.98, reads(p.sina)); }, 'mi sina 0', 'mi sina2 1', 'mi sina 2', 'mi sina2 3');
const CROWD: Who[] = [[R, S1], [Y, S3, INK, 1], [G, S1, '#8a4a22'], [P, S2], [B, S4, '#d8602a', 1], [O, S3]];
add('jan mute li pu', (_, n) => {
  const one = (i: number, x: number, y: number) => g(x - 26, y - 48, 0.52, inHands(0.52, 46)(CROWD[(i + n) % 6], D.pu));
  return [[0, 48, 50], [1, 100, 50], [2, 152, 50], [3, 26, 100], [4, 76, 100], [5, 126, 100], [6, 176, 100]].map(([i, x, y]) => one(i, x, y)).join('');
}, ...four4);
/* All of them are good: a smile for each, and nobody without one (Joe, 2027-01-01, couldn't tell what ale means). */
add('jan ale li pona', (_, n) =>
  [[30, 50], [80, 50], [130, 50], [30, 103], [80, 103], [130, 103]].map(([x, y], i) => g(x - 30, y - 45, 0.49, body(CROWD[(i + n) % 6])) + g(x + 6, y - 46, 0.24, noSh(D.pona))).join('') + every(176, 56, 15), ...four4);
