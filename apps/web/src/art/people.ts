/* eslint-disable */
/* People, food and buying: mama, meli, mije, kulupu, pan, suwi, alasa, esun and mani. */
import { ball, oval, sh, sleeve, turn } from './kit';
import { ALT, SENT_ALT } from './alts';
import './animals';
import './more';
import { B, G, INK, O, P, R, S1, S2, S3, Y, arr, box, c, el, f, fr, g, hand, noSh, own, rot, spark, st, who } from './pen';
import { D, KILI, VAR } from './pictures';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const STEEL = ['#c7ccd8', '#9aa0ad', '#7a7f8c'];
const GOLD = ['#ffc93c', '#e3a417', '#b97a08'];
const GREY = '#b9b3c6';
const at = (x: number, y: number, k: number, b: string) => g(x, y, k, sh(50, 27, 93) + b);
const BEARD = '<path d="M35 33C35 50 43 53 50 53S65 50 65 33C62 39 58 38 50 38S38 39 35 33z" fill="#3b2416"/><path d="M45.500 43q4.500 3 9 0" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/>';
const TASH = '<path d="M41 41Q46 36 50 39Q54 36 59 41Q54 43 50 41Q46 43 41 41z" fill="#8d8798"/>';
const female = (x: number, y: number, k: number, w = 9) => g(x, y, k, `<circle cx="0" cy="-14" r="20" fill="none" stroke="#e0559a" stroke-width="${w}"/>` + st('M0 7V38M-14 23H14', '#e0559a', w));
const male = (x: number, y: number, k: number, w = 9) => g(x, y, k, `<circle cx="-7" cy="8" r="20" fill="none" stroke="#3a7bd5" stroke-width="${w}"/>` + st('M8 -7L28 -27M11 -28H29V-10', '#3a7bd5', w));

/* mama: whoever brings up the little one */
D.mama = at(-8, 0, 1, who(P, S1, '#8a4a22', 1)) + at(46, 41, 0.54, who(Y, S1, '#8a4a22')) + sleeve('M62 66Q82 72 78 84', P[0], P[1], 8) + c(77, 86, 4.500, S1[0]);
D.mamaDad = at(-6, 0, 1, who(B, S3)) + g(22, 51, 0.5, f('M20 60C20 40 34 34 50 34S80 40 80 60C80 82 66 90 50 90S20 82 20 60z', '#fff') + c(50, 44, 17, S3[0]) + c(44, 45, 2, INK) + c(56, 45, 2, INK) + st('M45 51q5 4 10 0', INK, 2)) + sleeve('M20 72Q24 92 60 88', B[0], B[1], 8) + c(62, 87, 4.500, S3[0]);
D.mamaBird = sh(50, 38) + st('M14 70Q50 100 86 70Q84 92 50 92T14 70z', WOOD[1], 4) + f('M14 70Q50 98 86 70Q84 92 50 92T14 70z', WOOD[0]) + st('M22 78l20 8M40 88l24-6M60 90l18-10', WOOD[2], 3) + [58, 76].map((x) => ball(x, 63, 9, Y[0], Y[1]) + c(x - 2, 60, 1.800, INK) + fr(`M${x - 8} 58l-7-5 1 8z`, O[0], 1.500)).join('') + g(-2, 4, 0.62, noSh(D.waso));
D.mamaCat = g(-6, 2, 0.98, D.soweli) + g(52, 48, 0.46, D.soweli);

/* meli and mije: each with its sign, so it isn't just one more person */
D.meli = at(-6, 4, 0.96, who(R, S1, '#3b2416', 1)) + female(82, 30, 0.42, 11);
D.meliTwo = at(0, 0, 1, who(G, S3, INK, 1) + c(35, 40, 2.600, Y[0]) + c(65, 40, 2.600, Y[0]));
D.meliGran = at(0, 0, 1, c(50, 9, 8, GREY) + who(P, S1, GREY) + '<g fill="none" stroke="#2a1636" stroke-width="1.800"><circle cx="44" cy="34" r="5"/><circle cx="56" cy="34" r="5"/><path d="M49 34h2"/></g>');
D.meliSign = female(50, 41, 1.12, 10);
D.mije = at(-6, 4, 0.96, who(B, S1, '#3b2416', 0, BEARD)) + male(80, 26, 0.44, 11);
D.mijeTwo = at(0, 0, 1, who(O, S3, INK, 0));
D.mijeGramps = at(0, 0, 1, who(G, S2, GREY, 0, TASH));
D.mijeSign = male(47, 56, 1.35, 9.500);

/* kulupu: together in one group */
const RING = `<ellipse cx="50" cy="54" rx="46" ry="41" fill="#efe9f5" stroke="#8e5bd0" stroke-width="4"/>`;
D.kulupu = RING + g(28, 14, 0.44, who(G, S3)) + g(8, 36, 0.48, who(R, S1)) + g(45, 36, 0.48, who(B, S2, '#3b2416', 1));
D.kulupuSheep = sh(50, 44) + g(-2, 14, 0.5, noSh(D.sheep)) + g(46, 10, 0.5, noSh(D.sheep)) + g(4, 46, 0.5, noSh(D.sheep)) + g(50, 44, 0.5, noSh(D.sheep));
D.kulupuFish = [[2, 12], [38, 2], [60, 26], [22, 32], [4, 56], [44, 54]].map(([x, y]) => g(x, y, 0.38, noSh(D.kala))).join('');
D.kulupuTeam = sh(50, 46) + [[-2, 16, R, S1], [30, 10, R, S3], [62, 16, R, S2], [12, 53, R, S2], [48, 53, R, S1]].map(([x, y, t, s], i) => g(x as number, y as number, 0.4, who(t as string[], s as string[], i % 2 ? '#3b2416' : INK, i === 2 || i === 3 ? 1 : 0) + st('M38 66V90M50 63V90M62 66V90', '#fff', 3))).join('');

/* pan: bread, rice, pasta, and what they're made from */
D.pan = D.bread;
D.panRice = sh(50, 27) + f('M18 50C20 32 34 24 50 24S80 32 82 50z', '#fff', 'stroke="#c9c1d8" stroke-width="2.5"') + [[34, 40], [46, 32], [58, 36], [68, 44], [50, 44], [28, 47], [40, 47], [62, 28]].map(([x, y], i) => el(x, y, 4, 2, '#d9d3e3', i * 40)).join('') + f('M12 50H88C88 74 72 88 60 88H40C28 88 12 74 12 50z', B[0]) + f('M70 50H88C88 74 72 88 60 88H52C64 80 70 66 70 50z', B[1]) + box(38, 86, 24, 6, 2, B[1]);
D.panPasta = sh(50, 40) + el(50, 76, 46, 13, '#c7ccd8') + el(50, 73, 46, 13, '#fff') + f('M20 70C18 50 34 40 50 40S82 50 80 70C70 80 30 80 20 70z', '#ffd86b') + st('M24 66Q34 48 48 60T74 56M28 72Q42 58 54 68T78 66M34 52Q50 42 62 50M40 74Q56 64 70 73', '#e0a52a', 2.800) + f('M36 44C38 34 62 34 64 44C66 52 56 54 50 52C42 54 34 52 36 44z', R[0]) + rot(18, 78, 30, box(75, 4, 6, 38, 3, STEEL[1]) + st('M71 40v12M78 40v14M85 40v12M71 41H85', STEEL[1], 3));
D.panWheat = st('M50 94V30M30 94Q34 66 28 40M70 94Q66 66 72 40', '#c98f1d', 4) + [[50, 8, 0], [28, 20, -10], [72, 20, 10]].map(([x, y, a]) => rot(a, x, y, [0, 1, 2, 3].map((i) => el(x - 6, y + 10 + i * 9, 4.500, 7.500, Y[0], -28) + el(x + 6, y + 10 + i * 9, 4.500, 7.500, Y[1], 28)).join('') + el(x, y + 2, 4.500, 8, Y[0]))).join('');

/* suwi: sweet to eat, and sweet to look at */
D.suwi = fr('M26 50L6 32L10 50L6 68z', '#ff8fb0', 4) + fr('M74 50L94 32L90 50L94 68z', '#e56f95', 4) + ball(50, 50, 27, '#ff8fb0', '#e56f95') + st('M34 34Q50 46 40 72M52 24Q70 46 58 76', '#fff', 5);
D.suwiHoney = sh(50, 30) + f('M24 34H76Q86 44 84 62Q82 88 66 90H34Q18 88 16 62Q14 44 24 34z', O[0]) + f('M66 34H76Q86 44 84 62Q82 88 66 90H56C70 80 74 56 66 34z', O[1]) + box(22, 24, 56, 12, 5, '#fff3d6', '#e6cfa8') + f('M24 36H76V44Q72 58 66 46Q60 40 56 52Q50 66 44 50Q38 42 34 54Q28 62 24 46z', '#ffd84d') + rot(24, 70, 14, box(67, 1, 6, 25, 3, WOOD[0], WOOD[1]));
D.suwiIce = D.iceCream;
D.suwiChick = sh(50, 26) + oval(50, 60, 29, 28, '#ffe05c', '#f5c52c') + ball(50, 34, 22, '#ffe05c', '#f5c52c') + c(41, 34, 5, INK) + c(59, 34, 5, INK) + c(39.500, 32, 1.700, '#fff') + c(57.500, 32, 1.700, '#fff') + fr('M46 41h8l-4 6z', O[0], 2) + el(34, 42, 4, 2.600, '#ff9fb0') + el(66, 42, 4, 2.600, '#ff9fb0') + st('M42 88v4M58 88v4', O[0], 4) + g(84, 22, 0.55, f('M0 12C-22-3-17-17-8-17-3-17 0-12 0-12S3-17 8-17C17-17 22-3 0 12z', '#ff8fb0')) + g(16, 26, 0.42, f('M0 12C-22-3-17-17-8-17-3-17 0-12 0-12S3-17 8-17C17-17 22-3 0 12z', '#ff8fb0'));

/* alasa: going after something and getting it: hunting, gathering, fishing */
D.alasa = rot(38, 50, 50, box(46, 44, 7, 54, 3, WOOD[0], WOOD[1])) + `<g transform="rotate(38 50 50)"><path d="M24 22C24 60 76 60 76 22z" fill="#cfe7ff" opacity=".9"/><path d="M34 26V44M44 26V50M56 26V50M66 26V44M27 34H73M33 43H67" stroke="#7fb4d6" stroke-width="2.200"/><ellipse cx="50" cy="22" rx="27" ry="9" fill="#fff" stroke="${R[0]}" stroke-width="5"/></g>` + st('M12 46Q8 28 20 14M22 52Q20 40 26 30', '#8f7fa3', 4);
D.alasaBow = st('M30 6C70 18 82 40 94 70', WOOD[1], 7) + st('M30 6L46 54L94 70', '#8f7fa3', 2.600) + st('M20 80L78 22', WOOD[0], 5) + fr('M88 12L84 30L70 16z', STEEL[1], 3) + fr('M20 80L8 80L14 86L20 92z', R[0], 3);
D.alasaPick = g(26, -6, 0.86, noSh(D.tree)) + g(28, 26, 0.17, KILI) + g(62, 14, 0.17, KILI) + g(66, 34, 0.17, KILI) + g(-14, 38, 0.6, who(R, S2, '#3b2416')) + sleeve('M26 80L38 66L42 52', R[0], R[1], 6) + hand(42, 50, 4, S2) + g(40, 34, 0.22, KILI);
D.alasaFish = f('M4 66H96V84a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', B[0]) + st('M4 66q11.500 5 23 0t23 0 23 0 23 0', '#8fd0ff', 4) + st('M10 56Q30 14 66 10', WOOD[1], 6) + st('M66 10V60', '#8f7fa3', 2.400) + g(48, 46, 0.36, `<g transform="rotate(-60 50 50)">${noSh(D.kala)}</g>`) + c(16, 48, 6, STEEL[2]);

/* esun: a shop, buying and selling */
const awning = (x: number, y: number, w: number, n: number) => Array.from({ length: n }, (_, i) => f(`M${x + (w / n) * i} ${y}h${w / n}v18a${w / n / 2} ${w / n / 2} 0 0 1-${w / n} 0z`, i % 2 ? '#fff' : R[0])).join('') + box(x - 2, y - 5, w + 4, 8, 3, R[1]);
D.esun = sh(50, 44) + box(12, 26, 6, 64, 2, WOOD[1]) + box(82, 26, 6, 64, 2, WOOD[2]) + box(8, 62, 84, 29, 3, WOOD[0], WOOD[1], 0.14) + g(22, 42, 0.2, KILI) + g(36, 42, 0.2, KILI) + g(50, 41, 0.22, noSh(D.carrot)) + g(66, 40, 0.22, noSh(D.bread)) + awning(8, 12, 84, 6) + box(30, 70, 26, 14, 2, '#fff') + c(37, 77, 4.5, Y[0]) + c(48, 77, 4.5, Y[0]);

D.esunCart = sh(54, 32) + st('M6 16H20L34 66H80', STEEL[2], 6) + fr('M24 28H92L82 58H33z', '#e6e9f0', 3) + st('M27 38H89M30 48H86M42 28L46 58M56 28V58M70 28L67 58', STEEL[1], 2.600) + g(40, 6, 0.26, KILI) + g(60, 4, 0.28, noSh(D.bread)) + c(42, 80, 8, INK) + c(42, 80, 3, STEEL[0]) + c(74, 80, 8, INK) + c(74, 80, 3, STEEL[0]);
D.esunTrade = g(-6, 34, 0.56, who(B, S1)) + g(50, 34, 0.56, who(G, S3, INK, 1)) + turn(50, 34, 26, 5, 210, 318, INK) + ball(50, 9, 8, GOLD[0], GOLD[1]) + g(39, 52, 0.22, KILI) + arr(64, 46, 38, 46, 4.500, INK, 8);
D.esunTill = sh(50, 40) + box(14, 48, 72, 42, 5, P[0], P[1], 0.2) + fr('M22 48L30 24H78L84 48z', '#a978e0', 3) + box(36, 8, 36, 18, 3, INK) + box(40, 12, 28, 10, 1, '#8fe3d4') + [34, 46, 58, 70].map((x) => box(x - 4, 31, 8, 5, 1.500, '#fff') + box(x - 4, 39, 8, 5, 1.500, '#fff')).join('') + box(20, 66, 60, 18, 3, '#e6e9f0', STEEL[0]) + c(50, 75, 4, STEEL[2]);

/* mani: money */
const note = (x: number, y: number) => box(x, y, 62, 34, 3, '#6cc792', '#4fae79', 0.16) + `<rect x="${x + 4}" y="${y + 4}" width="54" height="26" rx="2" fill="none" stroke="#2a9157" stroke-width="2"/>` + c(x + 31, y + 17, 8.500, '#c9efd8') + c(x + 31, y + 17, 3.500, '#2a9157');
const coin = (x: number, y: number, r: number) => ball(x, y, r, GOLD[0], GOLD[1]) + `<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="none" stroke="${GOLD[2]}" stroke-width="${(r * 0.12).toFixed(1)}"/>` + spark(x, y, r * 0.45, GOLD[2]);
D.mani = rot(-8, 46, 40, note(22, 12) + note(12, 30)) + coin(70, 72, 20) + coin(36, 80, 14);
// One note for a sentence, so "mani mute" can show many.
D.maniNote = g(3, 26, 1.5, note(0, 0));
D.maniCoins = sh(50, 40) + [[24, 3], [50, 6], [76, 4]].map(([x, n]) => Array.from({ length: n }, (_, i) => el(x, 87 - i * 11, 13, 5.500, GOLD[2]) + box(x - 13, 80 - i * 11, 26, 7, 0, GOLD[0], GOLD[1]) + el(x, 80 - i * 11, 13, 5.500, '#ffdb70')).join('')).join('');
D.maniPurse = sh(50, 38) + g(24, 2, 0.6, note(10, 6)) + g(42, 6, 0.6, note(10, 6)) + fr('M10 38Q8 34 14 34H84Q90 34 90 40V82Q90 88 84 88H16Q10 88 10 82z', WOOD[0], 2) + f('M74 34H84Q90 34 90 40V82Q90 88 84 88H70z', WOOD[1]) + st('M16 40H84M16 82H84', '#e0b27a', 2.400, 'stroke-dasharray="5 4"') + fr('M66 54H92V70H66Q58 70 58 62T66 54z', WOOD[2], 2) + c(67, 62, 4, GOLD[0]);
D.maniPig = sh(50, 32) + box(28, 72, 10, 19, 3, '#e56f95') + box(62, 72, 10, 19, 3, '#d65f86') + oval(50, 56, 38, 27, '#ff9fbf', '#e56f95') + fr('M30 34L24 20L42 29z', '#e56f95', 3) + el(16, 58, 7, 10, '#e56f95') + c(14, 55, 1.700, INK) + c(14, 61, 1.700, INK) + c(30, 48, 3, INK) + st('M86 48q8-4 6-12', '#e56f95', 4) + box(44, 29, 18, 4, 2, INK) + coin(53, 14, 12);

Object.assign(VAR, {
  mama: ['mama', 'mamaBird', 'mamaDad', 'mamaCat'],
  meli: ['meli', 'meliTwo', 'meliGran', 'meliSign'],
  mije: ['mije', 'mijeTwo', 'mijeGramps', 'mijeSign'],
  kulupu: ['kulupu', 'kulupuFish', 'kulupuSheep', 'kulupuTeam'],
  pan: ['pan', 'panRice', 'panPasta', 'panWheat'],
  suwi: ['suwi', 'suwiIce', 'suwiHoney', 'suwiChick'],
  alasa: ['alasa', 'alasaBow', 'alasaPick', 'alasaFish'],
  esun: ['esun', 'esunCart', 'esunTill', 'esunTrade'],
  mani: ['mani', 'maniCoins', 'maniPurse', 'maniPig'],
});
for (const k of ['mama', 'meli', 'mije', 'kulupu', 'pan', 'suwi', 'alasa', 'esun', 'mani']) Object.assign(ALT, own(...VAR[k]));
// One plain picture each in a sentence.
Object.assign(SENT_ALT, own('mama', 'meli', 'mije', 'kulupu', 'pan', 'suwi', 'alasa', 'esun'), { mani: ['maniNote'] });
