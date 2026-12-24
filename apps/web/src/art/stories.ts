/* eslint-disable */
/*
 * pi, pu and two short stories. pi says which words belong together, so it's met in pairs drawn with and without it: big
 * boxes of small apples, a small box of big ones. The stories are whole scenes, told in order.
 */
import { ball, sh, sleeve } from './kit';
import { ALT, SENT_ALT } from './alts';
import './animals';
import './materials';
import './more';
import { B, G, INK, O, P, R, S1, S2, S3, Y, box, c, f, fade, fr, g, noSh, own, rot, st, who } from './pen';
import { D, KILI, VAR } from './pictures';
import { SCENES } from './scenes';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const apple = noSh(KILI);
const SAD = '<path d="M45 42q5-4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';

/* pi, each picture about 100 square */
const CAT = '#ff9f1c';
/** A cat's face, to print on a shirt. */
const face = (x: number, y: number, k: number) => g(x, y, k, fr('M-9 -4L-8 -13L-2 -8H2L8 -13L9 -4Q10 8 0 8T-9 -4z', CAT, 2) + c(-3.6, -1.5, 1.5, INK) + c(3.6, -1.5, 1.5, INK) + f('M-1.6 2h3.200L0 4z', INK) + st('M-13 1h5M-13 4h5M13 1h-5M13 4h-5', INK, 0.8));
const shirt = (x: number, y: number, k: number, a: string[], on: string) => g(x, y, k, fr('M34 14Q50 28 66 14L92 28L84 52L74 48V88H26V48L16 52L8 28z', a[0], 4) + fr('M66 14L92 28L84 52L74 48V88H64C69 64 69 38 63 17z', a[1], 4) + st('M34 14Q50 28 66 14', a[1], 4) + on);
const shirtsOfCat = [[0, 0], [50, 0], [0, 50], [50, 50]].map(([x, y]) => shirt(x + 1, y, 0.48, [B, G, P, B][(x + y * 2) / 50], face(49, 54, 1.9))).join('');
const shirtOfCats = shirt(0, 0, 1, B, [[38, 38], [58, 38], [38, 57], [58, 57], [38, 76], [58, 76]].map(([x, y]) => face(x, y, 0.85)).join(''));
const crate = (x: number, y: number, w: number, h: number) => box(x, y, w, h, 3, WOOD[0], WOOD[1]) + st(`M${x + 2} ${y + h / 3}H${x + w - 2}M${x + 2} ${y + (2 * h) / 3}H${x + w - 2}`, WOOD[2], 2.500);
const bigCrate = sh(50, 46, 97) + [14, 32, 50, 68].map((x) => g(x, 25, 0.2, apple)).join('') + [23, 41, 59].map((x) => g(x, 12, 0.2, apple)).join('') + crate(5, 42, 90, 54);
const bigApple = sh(50, 26, 95.5) + g(4, -8, 0.92, apple) + crate(26, 76, 48, 20);
/** A shop front: its walls and door, and the sign over it. */
const stall = (wall: string[], sign: string) => sh(50, 40, 95) + box(12, 42, 76, 54, 2, wall[0], wall[1]) + fr('M6 44L18 24H82L94 44z', wall[1], 3) + box(56, 62, 20, 34, 2, WOOD[2]) + c(72, 80, 1.800, Y[0]) + box(20, 62, 24, 18, 2, '#a9dcff', '#8fd0ff') + ball(50, 24, 22, '#fff', '#ece6f2') + `<circle cx="50" cy="24" r="22" fill="none" stroke="${WOOD[2]}" stroke-width="3"/>` + sign;
const pear = g(33, 6, 0.34, noSh(D.pear));
const redHouse = stall(R, pear);
const redFruit = stall(['#fff4dc', '#ead9b4'], g(32, 6, 0.36, apple));
const book = (k: number, on: string) => box(18, 8, 66, 84, 5, P[0], P[1], 0.14) + box(18, 8, 9, 84, 3, P[1]) + g(53, 50, k, on);
const bookOfBird = book(1, g(-27, -28, 0.54, noSh(D.waso)));

/* pu: the toki pona book, with toki pona's own sign on it: a smile under three rays */
const TP = (x: number, y: number, k: number, col = '#1c3f94') => g(x, y, k, `<circle r="14" cy="6" fill="none" stroke="${col}" stroke-width="5"/>` + st('M0 -15V-22M-13 -11L-18 -16M13 -11L18 -16', col, 5) + st('M-6 8q6 6 12 0', col, 3.500));
const puBook = (x: number, y: number, k: number) => g(x, y, k, box(18, 6, 66, 88, 4, '#fff6dd', '#f1e2b8', 0.12) + box(18, 6, 8, 88, 3, '#e0cd97') + TP(54, 48, 1.15));
D.pu = sh(50, 32, 95) + puBook(0, 0, 1);
D.puRead = sh(50, 30, 95) + who(Y, S3, INK) + puBook(27, 47, 0.46) + c(33, 74, 5, S3[0]) + c(68, 74, 5, S3[0]);
D.puOpen = sh(50, 44, 88) + fr('M50 26Q30 14 6 22V82Q30 74 50 86z', '#fff', 3) + fr('M50 26Q70 14 94 22V82Q70 74 50 86z', '#efe9f5', 3) + st('M50 26V86', '#c9bdd6', 3) + TP(28, 48, 0.8) + st('M60 38q14-6 26-3M60 50q14-6 26-3M60 62q14-6 26-3', '#b9adc8', 4);
D.puHand = sleeve('M8 98L36 84', G[0], G[1], 16) + rot(8, 50, 50, puBook(14, -2, 0.84)) + c(42, 80, 7, S2[0]) + c(40, 70, 4, S2[0]);

/** On its own beside a word: a ring round two things that go together. */
D.pi = c(14, 50, 11, INK) + `<rect x="36" y="22" width="60" height="56" rx="20" fill="#fff" stroke="${O[0]}" stroke-width="6"/>` + ball(54, 50, 10, B[0], B[1]) + box(70, 40, 19, 20, 3, R[0], R[1]);
D.piLen = shirtOfCats;
D.piPoki = bigApple;
D.piTomo = redFruit;
D.piLipu = bookOfBird;
const mid = (b: string, k = 1) => g(100 - 50 * k, 54 - 50 * k, k, b);
Object.assign(SCENES, {
  'len soweli mute': mid(shirtsOfCat),
  'len pi soweli mute': mid(shirtOfCats),
  'poki kili suli': mid(bigCrate),
  'poki pi kili suli': mid(bigApple),
  'tomo kili loje': mid(redHouse),
  'tomo pi kili loje': mid(redFruit),
});

for (const k of ['len soweli mute', 'len pi soweli mute', 'poki kili suli', 'poki pi kili suli', 'tomo kili loje', 'tomo pi kili loje']) SCENES[`ni li ${k}`] = SCENES[k];

/* The stories, 200 x 108 */
const day = (b = '') => box(2, 2, 196, 104, 12, '#c8eaff', '#b9e2fb', 0.12) + f('M2 84Q60 74 110 82T198 80V94a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12z', '#7fd08a') + b;
const night = (b = '') => box(2, 2, 196, 104, 12, '#2b2f66', '#262a5c', 0.12) + f('M2 84Q60 74 110 82T198 80V94a12 12 0 0 1-12 12H14a12 12 0 0 1-12-12z', '#191b45') + g(156, 6, 0.32, D.mun) + [[24, 14], [66, 22], [118, 12], [142, 34], [40, 40]].map(([x, y]) => c(x, y, 1.800, '#fff')).join('') + b;
const sunAt = (x: number, y: number) => c(x, y, 12, Y[0]) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rot(a, x, y, st(`M${x} ${y - 17}v-4`, Y[0], 4))).join('');
const cat = noSh(D.soweli);
const fish = (x: number, y: number, k: number) => g(x, y, k, noSh(D.kala));
const bubble = (x: number, y: number, b: string) => c(x - 8, y + 42, 3.500, '#fff', 'stroke="#8f7fa3" stroke-width="2.500"') + c(x + 1, y + 36, 5, '#fff', 'stroke="#8f7fa3" stroke-width="2.500"') + `<rect x="${x}" y="${y}" width="64" height="38" rx="17" fill="#fff" stroke="#8f7fa3" stroke-width="3"/>` + b;
const tank = (x: number, y: number, w: number, h: number, b: string) => box(x, y, w, h, 5, '#d6efff') + box(x, y + h * 0.18, w, h * 0.82, 5, '#7cc6f7') + b + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="#5c8fb5" stroke-width="3"/>`;
const pine = (x: number, y: number, k: number) => g(x, y, k, noSh(D.pine));
const two = (m?: string) => g(54, 38, 0.6, sh(50, 27, 93) + who(R, S1, INK, 0, m)) + g(90, 38, 0.6, sh(50, 27, 93) + who(Y, S3, INK, 1, m));
const house = box(18, 46, 64, 46, 2, '#fff4dc', '#ead9b4') + fr('M10 48L50 12L90 48z', R[0], 4) + box(42, 62, 18, 30, 2, WOOD[2]);
/** How they feel: a face in a bubble. Never hearts, which are olin's own picture (check, 2026-12-23). */
const feels = (x: number, y: number, b: string) => c(x + 6, y + 36, 3, '#fff', 'stroke="#8f7fa3" stroke-width="2.500"') + c(x + 34, y + 36, 3, '#fff', 'stroke="#8f7fa3" stroke-width="2.500"') + `<rect x="${x}" y="${y}" width="40" height="31" rx="15" fill="#fff" stroke="#8f7fa3" stroke-width="3"/>` + g(x + 7, y + 2.5, 0.26, b);
const tent = (x: number, y: number, k: number, lit = false) => g(x, y, k, fr('M50 10L94 84H6z', O[0], 4) + fr('M50 10L94 84H62z', O[1], 4) + f('M50 34L64 84H36z', lit ? Y[0] : '#5b3a1e'));
// In the line of words under a story, its poki is the tank.
D.tank = sh(50, 38, 92) + tank(12, 26, 76, 64, '');
Object.assign(SCENES, {
  'tenpo suno la soweli li wile moku': day(sunAt(24, 26)) + g(48, 26, 0.74, cat) + bubble(124, 8, g(138, 9, 0.36, noSh(D.moku))),
  'soweli li lukin e poki pi kala lili': day() + g(14, 26, 0.74, cat) + tank(112, 34, 68, 56, fish(118, 48, 0.2) + fish(146, 44, 0.2) + fish(130, 64, 0.2) + fish(154, 66, 0.2)),
  'soweli li wile e kala taso poki li suli': day() + g(6, 52, 0.46, cat) + bubble(42, 6, fish(58, 7, 0.36)) + tank(116, 6, 68, 88, fish(120, 26, 0.24) + fish(150, 42, 0.24) + fish(126, 62, 0.24)),
  'tenpo pimeja la jan li pana e moku': night() + g(-2, 12, 0.92, who(R, S1, INK)) + sleeve('M62 90L84 82L96 72', R[0], R[1], 9) + g(82, 42, 0.42, noSh(D.moku)) + c(98, 74, 5, S1[0]) + g(122, 36, 0.62, cat),
  'jan tu li lon ma pi kasi mute': day() + [[2, 14, 0.62], [34, 6, 0.55], [112, 6, 0.55], [140, 14, 0.62], [76, 2, 0.5]].map(([x, y, k]) => pine(x, y, k)).join('') + two(),
  'ona li wile lape taso tomo li weka': day() + pine(150, 34, 0.5) + g(6, 42, 0.56, sh(50, 27, 93) + who(R, S1, INK, 0, SAD)) + g(38, 42, 0.56, sh(50, 27, 93) + who(Y, S3, INK, 1, SAD)) + bubble(76, 4, g(90, 3, 0.36, noSh(D.bed))) + fade(g(102, 50, 0.48, house), 0.35) + st('M112 62L140 90M140 62L112 90', R[0], 5),
  'tenpo pimeja la ona li pali e tomo lili': night() + tent(80, 24, 0.8) + g(4, 34, 0.62, who(R, S1, INK)) + sleeve('M46 86L62 78L74 66', R[0], R[1], 8) + c(76, 64, 4.500, S1[0]) + g(140, 34, 0.62, who(Y, S3, INK, 1)) + sleeve('M160 86L146 78L132 66', Y[0], Y[1], 8) + c(130, 64, 4.500, S3[0]),
  'tenpo suno la ona li pilin pona': day(sunAt(24, 26)) + tent(118, 22, 0.8) + g(24, 34, 0.64, sh(50, 27, 93) + who(R, S1, INK)) + g(60, 34, 0.64, sh(50, 27, 93) + who(Y, S3, INK, 1)) + feels(63, 3, noSh(D.pona)),
});

Object.assign(VAR, {
  pi: ['piPoki', 'piLen', 'piTomo', 'piLipu'],
  pu: ['pu', 'puRead', 'puOpen', 'puHand'],
});
for (const k of ['pi', 'pu']) Object.assign(ALT, own(k, ...VAR[k]));
Object.assign(SENT_ALT, own('pi', 'pu'));
