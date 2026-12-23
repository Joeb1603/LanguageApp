/* eslint-disable */
/* Places: lon, ma, insa, poka, sewi, anpa, sinpin, monsi, kama, tan and weka. */
import { ball, sh } from './kit';
import { ALT, SENT_ALT } from './alts';
import './more';
import { B, G, INK, R, S1, S2, S3, Y, arr, box, c, drop, el, f, fade, fr, g, noSh, own, st, who } from './pen';
import { D, KILI, VAR } from './pictures';

/*
 * Where something is: a red ball and a block, the same in all six, so only the place changes. These go in sentences
 * too: a cat or a person there would be one more thing.
 */
const RB = (x: number, y: number, r = 15) => ball(x, y, r, R[0], R[1]);
const BK = (x: number, y: number, w = 40) => box(x, y, w, w, 5, '#a99ab8', '#8f7fa3');
D.insa = `<rect x="14" y="14" width="72" height="72" rx="9" fill="#efe9f5" stroke="#8f7fa3" stroke-width="8"/>` + RB(50, 50, 19);
D.poka = sh(68, 22) + sh(22, 15) + BK(47, 48, 44) + RB(22, 76, 16);
D.sewi = sh(50, 23) + BK(28, 48, 44) + RB(50, 21, 16) + arr(86, 84, 86, 14, 5);
D.anpa = BK(28, 8, 44) + RB(50, 74, 16) + arr(86, 14, 86, 84, 5);
D.sinpin = sh(52, 32) + BK(24, 14, 58) + `<ellipse cx="42" cy="91" rx="20" ry="3.5" fill="#2a1636" opacity=".22"/>` + RB(42, 72, 19);
D.monsi = sh(54, 34) + RB(66, 28, 19) + BK(14, 33, 58);

D.lon = D.lonAt;

/* insa */
D.insaFruit = sh(50, 24) + f('M50 32C34 20 15 32 17 55C19 78 36 92 50 85C64 92 81 78 83 55C85 32 66 20 50 32z', R[0]) + f('M50 39C38 29 23 38 24.5 56C26 74 38 84 50 78C62 84 74 74 75.5 56C77 38 62 29 50 39z', '#fff3d6') + st('M50 31q0-12 8-17', '#6b4226', 5) + fr('M44 52q-8 6-4 15 7-4 7-13zM56 52q8 6 4 15-7-4-7-13z', '#6b4226', 1) + st('M50 40V46M50 72V78', '#e6cfa8', 3);
D.insaTomo = sh(50, 42) + fr('M50 8L92 42H8z', R[0], 4) + fr('M50 8L92 42H60z', R[1], 4) + box(14, 42, 72, 49, 2, '#fff3dc') + `<rect x="14" y="42" width="72" height="49" fill="none" stroke="#c4874f" stroke-width="5"/>` + g(33, 50, 0.41, noSh(D.soweli));

/* poka */
D.pokaTwo = g(-3, 22, 0.62, sh(50, 27, 93) + who(G, S1)) + g(41, 22, 0.62, sh(50, 27, 93) + who(Y, S3, INK, 1)) + arr(38, 12, 62, 12, 5, INK, 8) + st('M44.5 6.500L38 12L44.5 17.5', INK, 5);
D.pokaPets = g(-3, 34, 0.56, D.dog) + g(46, 34, 0.56, D.soweli) + arr(38, 14, 64, 14, 5, INK, 8) + st('M44.5 8.500L38 14L44.5 19.5', INK, 5);

/* sewi: up high, the sky, the top */
const CLOUD = (x: number, y: number, k: number, a = '#fff', d = '#d3dfea') => g(x, y, k, f('M14 34a11 11 0 0 1-1-22A16 16 0 0 1 43 9 13 13 0 0 1 50 34z', d) + f('M14 29.500a9 9 0 0 1-1-17A16 16 0 0 1 42 9C46 14 44 20 47 24C49 27 48 29.5 45 29.500z', a));
D.sewiSky = box(5, 5, 90, 90, 8, '#8fd0ff', '#74bff5', 0.2) + CLOUD(14, 14, 0.72) + CLOUD(50, 36, 0.72) + f('M5 78Q30 68 52 76T95 74V87a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z', '#5cc46d') + arr(32, 74, 32, 47, 6, INK, 10);
D.sewiTop = f('M4 92L42 26L52 42L62 30L96 92z', '#8f9bb0') + f('M42 26L52 42L62 30L96 92H56Q60 62 42 26z', '#74809a') + fr('M42 26L52 42L46 50L40 44L31 47z', '#fff', 2) + st('M42 26V6', '#8a5a3b', 4) + fr('M44 6L64 12L44 18z', R[0], 2) + arr(84, 52, 84, 14, 6, INK, 10);

/* anpa: under, down low */
D.anpaTable = sh(50, 42) + box(8, 34, 84, 11, 4, '#c4874f', '#a0673f') + box(14, 45, 9, 46, 2, '#a0673f') + box(77, 45, 9, 46, 2, '#8a5a3b') + g(28, 48, 0.44, noSh(D.soweli)) + arr(50, 6, 50, 26, 6, INK, 9);
D.anpaRoots = f('M4 48H96V84a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', '#a0673f') + f('M4 48H96V56H4z', '#5cc46d') + g(27, 4, 0.48, noSh(D.tree)) + st('M50 50V84M50 60Q38 64 32 80M50 60Q62 64 68 80M41 68Q32 68 22 74M59 68Q68 68 78 74', '#f0d9a8', 4.5);

/* sinpin and monsi: the front, the back */
const FRONT = who(B, S2, '#3b2416');
const BACK =
  f('M43 42h14v12a7 7 0 0 1-14 0z', S2[1]) + f('M24 88V77C24 63 32 56 43 54H57C68 56 76 63 76 77V88a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z', B[0]) + f('M57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H64C67 78 66 64 57 54z', B[1]) +
  c(35, 34, 3.4, S2[0]) + c(65, 34, 3.4, S2[1]) + ball(50, 30, 17.5, '#3b2416', '#2a1810') + st('M50 60V84', B[1], 2.4);
// The same person from both sides, the one meant in colour.
const sides = (front: boolean) => {
  const a = g(-11, 26, 0.68, FRONT), b = g(43, 26, 0.68, BACK);
  return (front ? a + fade(b, 0.25) : fade(a, 0.25) + b) + arr(front ? 23 : 77, 5, front ? 23 : 77, 25, 6, INK, 9);
};
D.sinpinJan = sides(true);
D.monsiJan = sides(false);
D.sinpinTree = sh(50, 40) + g(8, -4, 0.96, noSh(D.tree)) + g(4, 50, 0.44, D.soweli);
D.monsiTree = sh(50, 40) + g(48, 42, 0.5, noSh(D.soweli)) + g(0, -4, 0.96, noSh(D.tree));

/* tan: where something comes from, and what makes it happen */
D.tan = `<rect x="8" y="28" width="44" height="44" rx="8" fill="none" stroke="#8f7fa3" stroke-width="5" stroke-dasharray="9 7" stroke-linecap="round"/>` + arr(36, 50, 92, 50, 8, INK, 15);
D.tanTree = g(-8, 0, 0.92, D.tree) + g(68, 62, 0.3, KILI) + arr(58, 34, 80, 58, 5.5, INK, 9);
D.tanTomo = sh(28, 24) + g(-4, 26, 0.68, noSh(D.tomo)) + g(58, 44, 0.48, D.walk.replace(/<path d="M77 25h17[^>]+>/, '')) + arr(56, 30, 90, 30, 5.5, INK, 9);
D.tanCloud = g(0, 5, 0.95, f('M26 44a16 16 0 0 1-2.5-31.800A22 22 0 0 1 65 9.5 18.5 18.5 0 0 1 75 44z', '#a3b4c6') + drop(28, 52) + drop(72, 52) + arr(50, 48, 50, 74, 5.5, INK, 9) + el(50, 88, 30, 5, '#5bb8ff'));

/* weka: gone, away */
const GONE = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#8f7fa3" stroke-width="4.5" stroke-dasharray="8 6.5" stroke-linecap="round"/>`;
D.weka = GONE(24, 62, 18) + st('M46 54Q58 42 70 33', INK, 5.5, 'stroke-dasharray="1 10"') + ball(84, 22, 12, R[0], R[1]) + arr(58, 70, 90, 46, 6, INK, 10);
D.wekaShelf = box(5, 66, 90, 9, 3, '#c4874f', '#a0673f') + box(12, 75, 7, 14, 2, '#8a5a3b') + box(81, 75, 7, 14, 2, '#6b4226') + g(5, 38, 0.28, D.mug) + `<rect x="38.5" y="39" width="23" height="25" rx="5" fill="none" stroke="#8f7fa3" stroke-width="3.5" stroke-dasharray="6 5" stroke-linecap="round"/>` + g(67, 38, 0.28, D.mug);
D.wekaBoat = c(76, 26, 11, Y[0]) + f('M4 58H96V84a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', B[0]) + f('M4 72q11.5-5 23 0t23 0 23 0 23 0V84a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', B[1]) + g(52, 40, 0.3, f('M10 60H90L76 84H26z', '#8a5a3b') + fr('M48 8L48 52H18z', '#fff', 3) + fr('M54 14L82 52H54z', '#ffd3e0', 3)) + st('M22 82Q36 70 52 64', '#d5efff', 4, 'stroke-dasharray="6 6"');

Object.assign(VAR, {
  // The pin button sits on a card's top right corner, so nothing with an arrow up there goes last.
  insa: ['insa', 'insaTomo', 'insaFruit'],
  poka: ['poka', 'pokaTwo', 'pokaPets'],
  sewi: ['sewi', 'sewiSky', 'sewiTop'],
  anpa: ['anpa', 'anpaTable', 'anpaRoots'],
  sinpin: ['sinpin', 'sinpinJan', 'sinpinTree'],
  monsi: ['monsi', 'monsiJan', 'monsiTree'],
  tan: ['tan', 'tanTree', 'tanTomo', 'tanCloud'],
  weka: ['weka', 'wekaShelf', 'wekaBoat'],
});
Object.assign(ALT, own('insa', 'insaTomo', 'insaFruit', 'poka', 'pokaTwo', 'pokaPets', 'sewi', 'sewiSky', 'sewiTop', 'anpa', 'anpaTable', 'anpaRoots', 'sinpin', 'sinpinTree', 'sinpinJan', 'monsi', 'monsiTree', 'monsiJan', 'tan', 'tanTree', 'tanTomo', 'tanCloud', 'weka', 'wekaShelf', 'wekaBoat'));
// The ball and block again, and for lon only the pin, for kama only the arrow: a cat in a box, or someone at a door,
// would be one more in the sentence.
Object.assign(SENT_ALT, own('insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi', 'tan', 'weka', 'lon', 'kama'));
