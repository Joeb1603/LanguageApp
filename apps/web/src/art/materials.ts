/* eslint-disable */
/* Hot, cold, the moon, and what things are made of: seli, lete, mun, kon, kiwen, ko and jaki. */
import { PALM, ball, sh } from './kit';
import { ALT, SENT_ALT } from './alts';
import './more';
import { B, G, INK, O, R, S1, Y, box, c, el, f, fr, g, own, rot, side, spark, st } from './pen';
import { D, VAR } from './pictures';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const STEEL = ['#c7ccd8', '#9aa0ad', '#7a7f8c'];
const flame = (x: number, y: number, k: number) =>
  g(x, y, k, f('M0 0C-22 0-30-16-25-31C-21-42-13-44-13-57C-4-53-1-46-1-39C5-46 5-59-1-70C19-60 30-40 27-22C25-8 14 0 0 0z', O[0]) + f('M-1-70C19-60 30-40 27-22C25-8 14 0 0 0C14-10 18-26 13-40C11-50 5-60-1-70z', R[0]) + f('M0 0C-12 0-16-9-13-18C-10-25-3-28-2-37C7-31 14-22 13-13C12-5 7 0 0 0z', '#ffe07a'));

/* seli: fire, and hot things */
D.seli = sh(50, 38) + flame(50, 86, 1.12) + rot(14, 50, 84, box(14, 79, 72, 11, 5, WOOD[0], WOOD[1], 0.14)) + rot(-14, 50, 84, box(14, 79, 72, 11, 5, WOOD[1], WOOD[2], 0.14));
const thermo = (hot: boolean) => {
  const t = hot ? R : B;
  return `<path d="M38 18a12 12 0 0 1 24 0V60a19 19 0 1 1-24 0z" fill="#fff" stroke="#8f7fa3" stroke-width="4"/>` + ball(50, 75, 12.5, t[0], t[1]) + st(`M50 72V${hot ? 20 : 58}`, t[0], 9) + st('M70 20h9M70 32h9M70 44h9M70 56h9', '#8f7fa3', 3.5) +
    (hot ? g(20, 50, 0.4, flame(0, 0, 1)) : g(18, 34, 0.3, FLAKE));
};
const arm = st('M0 0V-42M0-30L-11-40M0-30L11-40M0-17L-9-25M0-17L9-25', '#3aa0ff', 6);
const FLAKE = [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})">${arm}</g>`).join('') + c(0, 0, 7, '#1f78d6');
D.seliThermo = thermo(true);
D.seliKettle = sh(50, 38) + flame(34, 91, 0.32) + flame(50, 91, 0.36) + flame(66, 91, 0.32) + f('M24 62C24 40 34 32 50 32S76 40 76 62V66H24z', B[0]) + f('M50 32C66 32 76 40 76 62V66H64C66 50 60 36 50 32z', B[1]) + st('M76 56L90 42', B[1], 8) + st('M30 36C28 10 72 10 70 36', INK, 5) + c(50, 30, 4, INK) + st('M91 34q-5-6 0-12t0-12', INK, 3, 'opacity=".35"');
D.seliHeater = sh(50, 40) + [12, 27, 42, 57, 72].map((x, i) => box(x, 44, 13, 44, 6, i > 2 ? '#e2dce9' : '#f6f3f9') + `<rect x="${x}" y="44" width="13" height="44" rx="6" fill="none" stroke="#8f7fa3" stroke-width="2.5"/>`).join('') + st('M24 34q-6-7 0-14t0-14M48 34q-6-7 0-14t0-14M72 34q-6-7 0-14t0-14', R[0], 5.5);

/* lete: cold things */
D.lete = g(50, 50, 1.02, FLAKE);
D.leteThermo = thermo(false);
D.leteSnowman = sh(50, 30) + ball(50, 70, 23, '#fff', '#d7e4f2') + `<circle cx="50" cy="70" r="23" fill="none" stroke="#9fb4c8" stroke-width="2.5"/>` + ball(50, 36, 16, '#fff', '#d7e4f2') + `<circle cx="50" cy="36" r="16" fill="none" stroke="#9fb4c8" stroke-width="2.5"/>` + box(32, 18, 36, 6, 3, INK) + box(38, 3, 24, 17, 3, INK) + c(44, 33, 2, INK) + c(56, 33, 2, INK) + fr('M50 37L66 41L50 42z', O[0], 1.5) + c(50, 63, 2.5, INK) + c(50, 74, 2.5, INK) + st('M28 62L10 48M72 62L90 48M14 51l-1-8M86 51l1-8', WOOD[2], 3.5) + box(35, 47, 30, 8, 4, R[0], R[1]);
const cube = (x: number, y: number, k: number) => g(x, y, k, fr('M0 12L22 0L44 12L22 24z', '#e8f6ff', 2) + fr('M0 12L22 24V50L0 38z', '#a9dcff', 2) + fr('M44 12L22 24V50L44 38z', '#6fc1f5', 2) + st('M7 22V32', '#fff', 4));
D.leteIce = el(52, 86, 42, 7, '#8fd0ff') + cube(6, 42, 0.95) + cube(50, 40, 0.98) + cube(27, 6, 1);

/* mun: the moon and stars */
D.mun = f('M62 8A43 43 0 1 0 92 68A36 36 0 0 1 62 8z', Y[0]) + f('M92 68A43 43 0 0 1 22 78A44 44 0 0 0 92 68z', Y[1]) + c(30, 50, 4.5, Y[1]) + c(44, 72, 3.5, '#cf9310') + c(36, 32, 3, Y[1]);
D.munFull = ball(50, 50, 43, '#e9e4f0', '#c9c1d8') + c(36, 34, 9, '#cfc7dc') + c(60, 56, 12, '#b9afca') + c(32, 64, 6, '#cfc7dc') + c(62, 28, 5, '#b9afca') + c(48, 80, 5, '#cfc7dc');
D.munStar = fr('M50 9L62 37L92 40L69 60L76 89L50 73L24 89L31 60L8 40L38 37z', Y[0], 5) + fr('M50 9L62 37L92 40L69 60L76 89L50 73z', Y[1], 2);
D.munNight = box(5, 5, 90, 90, 8, '#2b2f66', '#22265a', 0.2) + g(20, 13, 0.5, D.mun) + spark(80, 24, 9, '#ffe07a') + spark(22, 24, 6, '#fff') + spark(76, 52, 6, '#fff') + c(48, 16, 2, '#fff') + c(18, 50, 2, '#fff') + f('M5 82Q28 64 50 78T95 74V87a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z', '#15173d');

/* kon: air you can't see, by what it does */
const gust = (col: string, w: number) => st('M6 38H58Q74 38 74 25T60 13Q50 13 49 22M6 54H80Q94 54 94 42T82 31M6 70H50Q64 70 64 80T52 91Q44 91 43 84', col, w);
D.kon = gust('#7fc4f5', 8);
D.konBlow = g(-18, 4, 0.98, side(S1, INK, 'M65 25.500h3') + f('M20 88V62C20 44 34 36 49 34Q54 39 59 35C70 38 76 48 76 62V88z', G[0]) + f('M59 35C70 38 76 48 76 62V88H64C66 68 66 48 59 35z', G[1])) + st('M54 26H72Q82 26 82 18T73 11M54 34H92M56 42H74Q83 42 83 50T75 57', '#7fc4f5', 5.5);
D.konFan = sh(30, 18) + box(26, 60, 7, 26, 2, STEEL[2]) + box(14, 84, 32, 7, 3, STEEL[2], '#5c6170') + c(30, 38, 26, '#fff', 'stroke="#7a7f8c" stroke-width="4"') + [0, 120, 240].map((a) => rot(a, 30, 38, el(30, 26, 7, 11, B[0], 20))).join('') + c(30, 38, 5, INK) + st('M64 22H84Q94 22 94 15M64 38H92M64 54H84Q94 54 94 61', '#7fc4f5', 5.5);
D.konTree = sh(34, 22) + st('M34 90Q34 60 52 46', WOOD[2], 9) + f('M40 52C28 40 34 20 50 20C58 8 78 12 80 26C94 28 96 46 84 52C76 62 52 64 40 52z', G[0]) + f('M80 26C94 28 96 46 84 52C76 62 58 62 48 56C70 56 82 44 80 26z', G[1]) + el(90, 68, 5, 3, G[0], 20) + el(78, 80, 5, 3, G[1], -20) + st('M4 24H26M4 40H22M4 56H28', '#7fc4f5', 5.5);

/* kiwen: hard things */
D.kiwen = sh(50, 42) + fr('M10 84L16 52L38 26L66 24L88 50L92 84z', '#a5a0b5', 6) + fr('M66 24L88 50L92 84H64L58 52z', '#857f98', 4) + fr('M16 52L38 26L66 24L58 52L36 58z', '#c3bfd0', 3) + st('M26 72l10 5M44 70l8 8', '#857f98', 3.5);
D.kiwenBrick = sh(50, 42, 88) + fr('M8 50L34 34H94L70 50z', '#e88a63', 3) + fr('M70 50L94 34V66L70 84z', '#a84a30', 3) + fr('M8 50H70V84H8z', '#cc6544', 3) + el(38, 42, 6, 2.6, '#a84a30') + el(54, 42, 6, 2.6, '#a84a30') + el(70, 42, 6, 2.6, '#a84a30');
D.kiwenGem = fr('M26 18H74L94 42L50 90L6 42z', '#5fd0e8', 4) + f('M6 42H94L50 90z', '#36b3d6') + f('M34 42L50 18L66 42z', '#b9f0fa') + f('M66 42H94L50 90z', '#2793b8') + st('M6 42H94M26 18L34 42L50 90L66 42L74 18M34 42L50 18L66 42', '#e4fbff', 2.4);
D.kiwenBars = sh(50, 44) + [[8, 66], [50, 66], [29, 42]].map(([x, y]) => fr(`M${x + 6} ${y}H${x + 36}L${x + 42} ${y + 22}H${x}z`, STEEL[1], 2) + fr(`M${x + 6} ${y}H${x + 36}L${x + 32} ${y + 7}H${x + 10}z`, '#e6e9f0', 2)).join('');

/* ko: soft, and keeps the shape it's pushed into */
D.ko = sh(50, 40) + f('M10 78C6 60 20 52 28 48C30 30 46 26 56 34C72 28 86 42 84 56C96 64 96 88 78 90H24C16 90 11 86 10 78z', '#f58ab4') + f('M84 56C96 64 96 88 78 90H56C74 84 80 72 84 56z', '#d8658f') + el(46, 58, 10, 7, '#d8658f') + el(64, 52, 9, 6, '#d8658f') + el(34, 72, 9, 6, '#d8658f') + st('M24 58q3-5 8-6', '#ffc4da', 4);
D.koSand = sh(50, 44) + f('M6 90C22 84 34 50 50 36C66 50 78 84 94 90z', '#f0cf7a') + f('M50 36C66 50 78 84 94 90H64C68 74 62 52 50 36z', '#dbb254') + [[40, 66], [50, 56], [34, 80], [52, 76], [70, 78], [60, 66], [22, 86], [44, 84]].map(([x, y]) => c(x, y, 1.8, '#b98f35')).join('') + g(12, 9, 0.86, rot(28, 74, 30, box(70, -2, 8, 28, 4, R[0], R[1]) + fr('M64 26H84V40Q84 52 74 56Q64 52 64 40z', R[0], 2)));
D.koPaste = rot(-28, 40, 40, fr('M6 26H12V54H6z', B[1], 3) + f('M12 26L58 30V50L12 54z', B[0]) + f('M12 44L58 43V50L12 54z', B[1]) + st('M22 40h24', '#fff', 5) + box(57, 32, 10, 16, 2, '#fff', '#d3dbe6')) + f('M22 88C16 74 34 74 38 70C38 58 54 60 56 66C64 56 80 62 76 72C92 72 92 90 80 90H30C26 90 23 90 22 88z', '#8fe3d4') + f('M76 72C92 72 92 90 80 90H58C72 88 76 80 76 72z', '#62c9b8') + st('M34 80q8-6 14 0M56 76q7-6 12 0', '#fff', 3.5);
D.koButter = sh(50, 40) + el(50, 80, 44, 9, '#c7ccd8') + el(50, 77, 44, 9, '#f6f3f9') + fr('M16 52L30 40H86L74 52z', '#fff0b0', 3) + fr('M74 52L86 40V62L74 74z', Y[1], 3) + fr('M16 52H74V74H16z', '#ffe07a', 3) + st('M30 40C40 32 48 48 58 40', '#fff7d6', 6) + g(6, 6, 0.9, rot(30, 74, 26, box(70, -4, 8, 22, 3, INK) + f('M69 18h10v26q-10 0-10-10z', STEEL[0])));

/* jaki: dirty */
const fly = (x: number, y: number, k: number) => g(x, y, k, el(-5, -4, 6, 3.500, '#c3d9e8', 30) + el(5, -4, 6, 3.500, '#c3d9e8', -30) + el(0, 1, 4, 5, INK));
const muck = '#7a5a2c';
D.jaki = sh(50, 36) + f('M40 32C10 44 8 90 22 91H78C92 90 90 44 60 32z', '#4a5a4a') + f('M60 32C90 44 92 90 78 91H62C74 74 72 48 60 32z', '#364436') + fr('M40 32L34 18L44 22L50 14L56 22L66 18L60 32z', '#4a5a4a', 3) + st('M38 32H62', Y[0], 5) + st('M30 56q-6 12-3 22M46 52v12', '#6b7d6b', 4) + fly(16, 24, 1) + fly(84, 20, 1.1) + fly(88, 46, 0.8) + st('M72 90q8-8 14 1z', '#8fae3a', 6);
D.jakiShirt = fr('M34 14Q50 28 66 14L92 28L84 52L74 48V88H26V48L16 52L8 28z', '#f6f3f9', 4) + `<path d="M34 14Q50 28 66 14L92 28L84 52L74 48V88H26V48L16 52L8 28z" fill="none" stroke="#a99ab8" stroke-width="3" stroke-linejoin="round"/>` + f('M34 42C42 34 52 42 56 40C64 44 58 54 52 56C46 64 32 56 34 42z', muck) + f('M54 66C62 60 72 66 68 74C64 82 50 78 54 66z', '#8fae3a') + c(38, 72, 4.500, muck) + c(68, 48, 3.500, muck) + c(24, 34, 4, muck) + c(46, 78, 2.500, muck);
D.jakiHand = g(0, 0, 1, PALM) + f('M36 60C42 52 52 60 58 56C66 60 62 74 54 76C46 84 34 76 36 60z', muck) + c(46, 36, 4.500, muck) + c(60, 30, 3.500, muck) + c(31, 32, 3.500, muck) + el(24, 64, 5, 3.500, muck, 40) + c(66, 80, 3, muck) + c(70, 48, 3, muck);
D.jakiMud = box(6, 6, 88, 88, 8, '#fff3dc', '#f0dfbd', 0.14) + [[26, 78, -12], [48, 58, 10], [40, 30, -6], [66, 18, 14]].map(([x, y, a]) => rot(a + 24, x, y, el(x, y - 4, 7.500, 10, muck) + el(x, y + 11, 6, 5, muck))).join('') + f('M58 88C54 78 66 76 70 72C78 68 90 74 88 82C86 90 64 92 58 88z', muck) + c(80, 62, 3, muck) + c(18, 48, 2.500, muck);

Object.assign(VAR, {
  seli: ['seli', 'seliThermo', 'seliKettle', 'seliHeater'],
  lete: ['lete', 'leteThermo', 'leteSnowman', 'leteIce'],
  mun: ['mun', 'munFull', 'munStar', 'munNight'],
  kon: ['kon', 'konBlow', 'konFan', 'konTree'],
  kiwen: ['kiwen', 'kiwenBrick', 'kiwenGem', 'kiwenBars'],
  ko: ['ko', 'koSand', 'koPaste', 'koButter'],
  jaki: ['jaki', 'jakiShirt', 'jakiHand', 'jakiMud'],
});
for (const k of ['seli', 'lete', 'mun', 'kon', 'kiwen', 'ko', 'jaki']) Object.assign(ALT, own(...VAR[k]));
// One plain thing each in a sentence.
Object.assign(SENT_ALT, own('seli', 'lete', 'mun', 'kon', 'kiwen', 'ko', 'jaki'));
