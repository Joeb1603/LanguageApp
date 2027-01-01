/* eslint-disable */
/*
 * Time and stories: tenpo, anu, sama, ante, la and taso. la and taso join a sentence to when it happens, or to what's in the
 * way of it, so theirs are whole scenes, met in pairs, as for wile and ken (scenes.ts).
 */
import { ball, one, sh, sleeve, turn } from './kit';
import { ALT, SENT_ALT } from './alts';
import './animals';
import './materials';
import './more';
import { B, G, INK, O, P, R, S1, S2, Y, arr, box, c, el, f, fade, fr, g, noSh, own, rot, st, txt, who } from './pen';
import { D, KILI, VAR } from './pictures';
import { SCENES } from './scenes';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const kili = noSh(KILI);
const SAD = '<path d="M45 42q5-4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
const mark = (x: number, y: number, k = 1) => ball(x, y, 13 * k, O[0], O[1]) + txt(x, y + 7.500 * k, 21 * k, '?', '#2a1636');

/* tenpo: time */
const clock = (x: number, y: number, r: number, h = [0, -0.5], m = [0.36, 0.2]) =>
  ball(x, y, r, '#fff', '#e8e2f0') + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${B[1]}" stroke-width="${r * 0.17}"/>` +
  [0, 90, 180, 270].map((a) => rot(a, x, y, st(`M${x} ${y - r * 0.74}v${r * 0.12}`, INK, r * 0.08))).join('') + st(`M${x + h[0] * r} ${y + h[1] * r}L${x} ${y}L${x + m[0] * r} ${y + m[1] * r}`, INK, r * 0.12) + c(x, y, r * 0.09, R[0]);
D.tenpo = clock(50, 50, 40);
D.tenpoCal = sh(50, 38) + box(12, 14, 76, 76, 7, '#fff', '#efe9f5', 0.14) + f('M19 14H81a7 7 0 0 1 7 7V34H12V21a7 7 0 0 1 7-7z', R[0]) + box(28, 6, 7, 16, 3, INK) + box(65, 6, 7, 16, 3, INK) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => box(20 + (i % 4) * 16, 42 + Math.floor(i / 4) * 15, 11, 10, 2, i === 6 ? R[0] : '#d9cfe3')).join('');
D.tenpoWatch = box(35, 2, 30, 96, 6, WOOD[1], WOOD[2]) + c(50, 14, 1.800, INK) + c(50, 86, 1.800, INK) + c(50, 93, 1.800, INK) + clock(50, 50, 28) + box(80, 46, 7, 8, 2, B[1]);
D.tenpoDay = `<g clip-path="inset(0 50% 0 0)">${c(50, 50, 44, '#8fd0ff')}</g><g clip-path="inset(0 0 0 50%)">${c(50, 50, 44, '#2b2f66')}</g>` + c(29, 50, 10, Y[0]) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rot(a, 29, 50, st('M29 35V31', Y[0], 3.400))).join('') + g(58, 36, 0.28, D.mun) + c(62, 24, 1.800, '#fff') + c(80, 34, 1.800, '#fff') + c(66, 74, 1.800, '#fff') + turn(50, 50, 44, 5, 200, 335, INK);

/* anu: this one or that one */
D.anu = st('M50 94V72', INK, 9) + arr(50, 72, 14, 40, 9, INK, 17) + arr(50, 72, 86, 40, 9, INK, 17) + mark(50, 26, 1.25);
D.anuFood = g(0, 42, 0.44, KILI) + g(56, 42, 0.44, D.bread) + mark(50, 24, 1.15) + st('M50 50V88', '#c9bdd6', 4);
const door = (x: number, a: string[]) => box(x, 38, 34, 54, 3, WOOD[2]) + box(x + 4, 42, 26, 50, 2, a[0], a[1]) + c(x + 25, 68, 2.600, Y[0]);
D.anuDoors = door(6, R) + door(60, B) + mark(50, 18, 1.05);
const shirt = (x: number, y: number, k: number, a: string[]) => g(x, y, k, fr('M34 14Q50 28 66 14L92 28L84 52L74 48V88H26V48L16 52L8 28z', a[0], 4) + fr('M66 14L92 28L84 52L74 48V88H62C68 64 68 38 62 18z', a[1], 4) + st('M34 14Q50 28 66 14', a[1], 4));
D.anuShirts = shirt(-3, 42, 0.52, G) + shirt(51, 42, 0.52, Y) + mark(50, 24, 1.1);

/* sama and ante: the same, and different */
const EQ = (y = 50, k = 1) => st(`M${50 - 8 * k} ${y - 6 * k}h${16 * k}M${50 - 8 * k} ${y + 6 * k}h${16 * k}`, INK, 5.500 * k);
const NEQ = (y = 50, k = 1) => EQ(y, k) + st(`M${50 + 6 * k} ${y - 14 * k}L${50 - 6 * k} ${y + 14 * k}`, R[0], 5 * k);
D.sama = ball(20, 50, 18, B[0], B[1]) + ball(80, 50, 18, B[0], B[1]) + EQ();
D.samaTwins = g(-12, 18, 0.72, sh(50, 27, 93) + who(Y, S2, '#3b2416', 1)) + g(40, 18, 0.72, sh(50, 27, 93) + who(Y, S2, '#3b2416', 1)) + EQ(12, 0.8);
D.samaCats = g(-3, 32, 0.56, D.soweli) + g(48, 32, 0.56, D.soweli) + EQ(18, 0.9);
D.samaShirts = shirt(-3, 36, 0.52, R) + shirt(51, 36, 0.52, R) + EQ(20, 0.9);
D.ante = ball(20, 50, 18, B[0], B[1]) + fr('M80 32L98 67H62z', Y[0], 3) + fr('M80 32L98 67H84z', Y[1], 3) + NEQ();
D.anteOdd = [[26, 26], [74, 26], [26, 74]].map(([x, y]) => ball(x, y, 19, G[0], G[1])).join('') + box(56, 56, 37, 37, 5, P[0], P[1]);
const sock = (a: string[]) => f('M34 6H68V52Q68 60 74 66L84 76Q90 86 80 92Q72 96 62 90L38 72Q32 66 34 56z', a[0]) + f('M58 6H68V52Q68 60 74 66L84 76Q90 86 80 92C76 78 56 70 58 50z', a[1]) + box(32, 6, 38, 13, 4, '#fff', '#e2dce9');
D.anteSocks = g(-10, 34, 0.62, sock(R) + st('M36 34H66M36 48H66', '#fff', 5)) + g(40, 34, 0.62, sock(B) + c(50, 34, 4.500, Y[0]) + c(48, 54, 4.500, Y[0]) + c(66, 74, 4.500, Y[0])) + NEQ(16, 0.85);
D.anteHair = g(-14, 24, 0.7, sh(50, 27, 93) + who(R, S1, INK)) + g(44, 24, 0.7, sh(50, 27, 93) + who(R, S1, '#e0559a', 1)) + arr(34, 14, 66, 14, 5.500, INK, 9);

/* Whole scenes, 200 x 108. The learner is the same person in red throughout. */
const me = (m?: string) => who(R, S1, INK, 0, m);
const at = (x: number, y: number, k: number, b: string) => g(x, y, k, sh(50, 27, 93) + b);
const thought = (b: string) =>
  c(80, 56, 4, '#fff', 'stroke="#8f7fa3" stroke-width="3"') + c(90, 47, 5.500, '#fff', 'stroke="#8f7fa3" stroke-width="3"') +
  '<rect x="98" y="4" width="98" height="52" rx="22" fill="#fff" stroke="#8f7fa3" stroke-width="3.500"/>' + b;
const bed = g(122, 4, 0.52, noSh(D.bed)), bowl = g(124, 6, 0.48, noSh(D.moku));
const meal = at(66, 10, 0.98, me()) + g(142, 40, 0.58, D.moku) + sleeve('M136 92L148 86L152 74', R[0], R[1], 8) + c(153, 72, 5, S1[0]);
/** When: a clock with an arrow back, down to now, or on. */
const when = (w: 'pini' | 'ni' | 'kama') =>
  clock(36, w === 'ni' ? 66 : 58, 26) + (w === 'pini' ? arr(60, 16, 12, 16, 7, INK, 12) : w === 'kama' ? arr(12, 16, 60, 16, 7, INK, 12) : arr(36, 4, 36, 30, 7, INK, 12)) + st('M76 14V94', '#c9bdd6', 3);
const sky = (night: boolean) => box(2, 2, 196, 104, 12, night ? '#2b2f66' : '#c8eaff', night ? '#262a5c' : '#b9e2fb', 0.12) + f('M2 88Q60 78 110 86T198 84V94a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12z', night ? '#191b45' : '#7fd08a');

// Its Zs are light, to show on the night sky.
const nightBed = noSh(D.bed).replace('font-weight="700" fill="#2a1636"', 'font-weight="700" fill="#fff"');
Object.assign(SCENES, {
  'tenpo suno la mi pali': sky(false) + c(34, 30, 15, Y[0]) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rot(a, 34, 30, st('M34 8V3', Y[0], 4.500))).join('') + g(74, 4, 0.94, me()) + box(82, 80, 104, 8, 3, WOOD[0], WOOD[1]) + box(90, 88, 7, 16, 1, WOOD[2]) + box(172, 88, 7, 16, 1, WOOD[2]) + fr('M138 50H172L166 78H132z', '#5c6170', 2) + f('M142 54H168L163 74H137z', '#8fd0ff') + sleeve('M142 74L134 82L126 76', R[0], R[1], 7) + c(125, 75, 4.500, S1[0]),
  'tenpo pimeja la mi lape': sky(true) + g(16, 8, 0.4, D.mun) + c(74, 18, 2, '#fff') + c(104, 12, 2, '#fff') + c(184, 24, 2, '#fff') + c(62, 48, 2, '#fff') + g(88, 8, 0.96, nightBed),
  'tenpo pini la mi lili': when('pini') + at(82, 44, 0.6, me()) + fade(g(118, 14, 0.94, me()), 0.22),
  'tenpo ni la mi suli': when('ni') + fade(g(82, 44, 0.6, me()), 0.22) + at(118, 14, 0.94, me()),
  'tenpo kama la mi moku': when('kama') + meal,
  'tenpo ni la mi moku': when('ni') + meal,
  'mi jo e kili mute': at(0, 9, 1, me()) + [[102, 62], [128, 62], [154, 62], [115, 40], [141, 40], [128, 18]].map(([x, y]) => g(x, y, 0.33, kili)).join('') + el(144, 98, 52, 5, '#dcd3e6'),
  'mi jo e kili wan taso': at(0, 9, 1, me()) + el(144, 98, 52, 5, '#dcd3e6') + g(120, 58, 0.4, kili) + one(168, 80, 30) + [[96, 62], [108, 31], [134, 31], [160, 31]].map(([x, y]) => st(`M${x + 11} ${y + 13}l12 12M${x + 23} ${y + 13}l-12 12`, '#c9bdd6', 4)).join(''),
  'mi wile lape': at(-6, 9, 1, me()) + thought(bed),
  'mi wile lape taso waso li mu': at(-6, 9, 1, me(SAD)) + thought(bed) + g(134, 54, 0.52, noSh(D.waso)) + st('M130 66l-9-6M126 77h-11M130 88l-9 6', O[0], 5),
  'mi wile moku': at(-6, 9, 1, me()) + thought(bowl),
  'mi wile moku taso moku li weka': at(-6, 9, 1, me(SAD)) + thought(bowl) + box(94, 92, 102, 7, 3, WOOD[0], WOOD[1]) + el(145, 87, 30, 7, '#c7ccd8') + el(145, 84, 30, 7, '#fff') + el(145, 84, 19, 3.800, '#e2dce9'),
  'pipi li lili': g(48, 58, 0.36, D.ant) + fade(g(92, 14, 0.9, noSh(D.ant)), 0.22),
  'pipi li lili taso ona li wawa': sh(100, 40, 101) + g(72, 50, 0.54, noSh(D.ant)) + g(62, 0, 0.72, noSh(D.kiwen)) + st('M48 34l-12-5M46 52H33M152 34l12-5M154 52h13', O[0], 5.500),
});
/** The same moments drawn square, since a wide scene is tiny in a grid. */
const skyBox = (night: boolean) => box(2, 2, 96, 96, 12, night ? '#2b2f66' : '#c8eaff', night ? '#262a5c' : '#b9e2fb', 0.12) + f('M2 84Q50 74 98 82V86a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12z', night ? '#191b45' : '#7fd08a');
const whenTop = (back: boolean) => clock(24, 24, 20) + (back ? arr(90, 24, 54, 24, 8, INK, 13) : arr(54, 24, 90, 24, 8, INK, 13));
const idea = (b: string) => c(33, 47, 3.500, '#fff', 'stroke="#8f7fa3" stroke-width="2.500"') + '<rect x="28" y="3" width="69" height="40" rx="17" fill="#fff" stroke="#8f7fa3" stroke-width="3"/>' + b;
D.laPali = skyBox(false) + c(22, 22, 10, Y[0]) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rot(a, 22, 22, st('M22 8V5', Y[0], 3.500))).join('') + g(20, 10, 0.78, me()) + box(20, 76, 72, 7, 3, WOOD[0], WOOD[1]) + fr('M58 52H86L81 75H54z', '#5c6170', 2) + f('M61 55H83L79 72H58z', '#8fd0ff');
D.laLape = skyBox(true) + g(4, 6, 0.34, D.mun) + c(52, 14, 1.800, '#fff') + c(88, 20, 1.800, '#fff') + g(16, 22, 0.76, nightBed);
D.laLili = whenTop(true) + at(4, 58, 0.4, me()) + fade(g(40, 40, 0.58, me()), 0.25);
D.laMoku = whenTop(false) + at(-4, 42, 0.56, me()) + g(48, 48, 0.5, D.moku);
D.tasoWan = g(29, 28, 0.42, kili) + [[2, 6], [70, 6], [2, 66], [70, 66]].map(([x, y]) => st(`M${x + 5} ${y + 5}l18 18M${x + 23} ${y + 5}l-18 18`, '#bfb2cd', 5.500)).join('');
D.tasoLape = idea(g(43, 3, 0.4, noSh(D.bed))) + at(-10, 44, 0.54, me(SAD)) + g(54, 52, 0.45, noSh(D.waso)) + st('M54 58l-7-4M51 67h-8M54 76l-7 4', O[0], 4);
D.tasoMoku = idea(g(44, 4, 0.37, noSh(D.moku))) + at(-10, 44, 0.54, me(SAD)) + el(72, 83.500, 26, 8, '#aeb4c4') + el(72, 81, 24, 6, '#fff') + el(72, 81, 15, 3.800, '#e2dce9');
D.tasoPipi = sh(50, 30, 95) + g(26, 52, 0.46, noSh(D.ant)) + g(16, 2, 0.68, noSh(D.kiwen)) + st('M14 30l-9-4M12 46H3M86 30l9-4M88 46h9', O[0], 4.500);
/** On their own beside a word: what comes first opens onto the rest; a way on, with something across it. */
D.la = clock(27, 50, 22) + st('M56 14Q76 50 56 86', INK, 8) + arr(74, 50, 95, 50, 7, INK, 12);
D.taso = st('M6 50H44', INK, 9) + box(50, 14, 12, 72, 4, R[0], R[1]) + fade(arr(70, 50, 94, 50, 9, INK, 15), 0.3);

Object.assign(VAR, {
  tenpo: ['tenpo', 'tenpoCal', 'tenpoDay', 'tenpoWatch'],
  anu: ['anuFood', 'anuDoors', 'anuShirts', 'anu'],
  sama: ['sama', 'samaTwins', 'samaCats', 'samaShirts'],
  ante: ['ante', 'anteHair', 'anteOdd', 'anteSocks'],
  la: ['laPali', 'laLape', 'laLili', 'laMoku'],
  taso: ['tasoWan', 'tasoLape', 'tasoMoku', 'tasoPipi'],
});
for (const k of ['tenpo', 'anu', 'sama', 'ante', 'la', 'taso']) Object.assign(ALT, own(k, ...VAR[k]));
Object.assign(SENT_ALT, own('tenpo', 'anu', 'sama', 'ante', 'la', 'taso'));
