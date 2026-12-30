/* eslint-disable */
/*
 * wile, ken, awen, pini, ilo and kepeken. Wanting and being able can't be shown by a row of pictures, so their sentences
 * are whole scenes (SCENES, 200 x 108), shown in pairs that differ in one thing. They come from the guessing game that
 * people who knew no toki pona played (Joe, 2026-12-23).
 */
import { ball, sh, sleeve } from './kit';
import { ALT, SENT_ALT } from './alts';
import './more';
import { B, G, INK, O, P, R, S1, S2, S3, Y, arr, box, c, cross, el, f, fr, g, hand, noSh, own, rot, st, who } from './pen';
import { D, KILI, VAR } from './pictures';

const SAD = '<path d="M45 42q5-4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
const WOOD = ['#c4874f', '#a0673f'];
const kili = noSh(KILI);
const happy = who(R, S1), sad = who(R, S1, INK, 0, SAD);
/** A thought: a cloud-shaped bubble with b in it. */
export const thought = (b: string) =>
  c(88, 62, 4, '#fff', 'stroke="#8f7fa3" stroke-width="3"') + c(98, 54, 6, '#fff', 'stroke="#8f7fa3" stroke-width="3"') +
  '<path d="M122 6h50a22 22 0 0 1 22 22v24a22 22 0 0 1-22 22h-50a22 22 0 0 1-22-22V28a22 22 0 0 1 22-22z" fill="#fff" stroke="#8f7fa3" stroke-width="3.5"/>' + b;
export const heart = (x: number, y: number, k: number) => g(x, y, k, f('M0 12C-22-3-17-17-8-17-3-17 0-12 0-12S3-17 8-17C17-17 22-3 0 12z', '#ff5a5f') + f('M0 12C16 0 18-8 14-14 8-2 4 6 0 12z', '#d63f48'));
const table = st('M112 102h80', WOOD[1], 6) + g(134, 74, 0.29, kili);
const me = (b = happy) => sh(50, 27, 101) + g(0, 9, 1, b);
/** A fence in front of the way out; open, its gate stands aside. */
const post = (x: number) => f(`M${x} 100V40l6-8 6 8v60z`, WOOD[0]) + f(`M${x + 7} 33l5 7v60h-5z`, WOOD[1]);
const fence = st('M112 56h76M112 84h76', WOOD[1], 6) + [112, 127, 142, 157, 172].map(post).join('');
const gate = st('M112 56h12M176 56h12M112 84h12M176 84h12', WOOD[1], 6) + [108, 180].map(post).join('') + f('M125 104V42l20-14v58z', '#e0b27a') + st('M125 58l20-13M125 92l20-14M135 98V35', WOOD[0], 4);
const cat = (x: number, k = 0.86) => g(x, 102 - 92 * k, k, D.soweli);
const shelf = (y: number) => f(`M122 ${y}h72v7h-72z`, WOOD[0]) + f(`M184 ${y + 7}h7v${95 - y}h-7z`, WOOD[1]);
const person = (b: string, k: number) => sh(46, 27 * k, 101) + g(46 - 50 * k, 101 - 92 * k, k, b);
const blindfold = f('M33.5 28q16.5-5 33 0v10q-16.5 5-33 0z', B[1]) + f('M66 30l12-5v15l-12-4z', '#1557a6');

/** Whole scenes, by sentence. The core's SCENED lists the same ones. */
export const SCENES: Record<string, string> = {
  'jan li moku': me() + g(110, 24, 0.82, D.moku) + sleeve('M76 94L98 88L116 68', R[0], R[1], 9) + hand(118, 66, 6),
  'jan li wile moku': me() + thought(g(115, 8, 0.64, noSh(D.moku))),
  'jan li lape': g(50, 4, 1, D.bed),
  'jan li wile lape': me() + thought(g(115, 6, 0.66, noSh(D.bed))),
  'jan li wile moku e kili': me() + thought(g(105, 10, 0.5, kili) + heart(170, 38, 0.95)) + table,
  'jan li wile ala moku e kili': me(sad) + thought(g(121, 12, 0.52, kili) + st('M122 16L172 64', '#ff5a5f', 7)) + table,
  'jan suli li ken moku e kili': shelf(38) + person(who(G, S2), 1.05) + sleeve('M72 86L98 66L118 34', G[0], G[1], 9) + hand(119, 30, 6, S2) + g(120, 5, 0.36, kili),
  'jan lili li ken ala moku e kili': shelf(38) + g(134, 5, 0.36, kili) + person(who(Y, S1, '#8a4a22', 0, SAD), 0.62) + sleeve('M60 84L76 78L86 68', Y[0], Y[1], 6) + hand(87, 66, 4) + st('M94 57l-1-6M99 60l5-4M100 66l6 1', INK, 3),
  'soweli li ken tawa': gate + cat(-4) + arr(94, 72, 166, 72, 7, '#22a45d', 12),
  'soweli li ken ala tawa': fence + cat(2) + arr(92, 72, 108, 72, 7, INK, 9) + cross(146, 24, 14),
  'jan li ken lukin': me() + g(104, 14, 0.86, D.lukin),
  'jan li ken ala lukin': me(who(R, S1, INK, 0, SAD) + blindfold) + g(104, 14, 0.86, D.lukin) + st('M112 92L184 20', '#ff5a5f', 8),
};
/** A scene in a square frame, for a word's card. */
const square = (s: string) => g(0, 23, 0.5, SCENES[s]);

/* wile: wanting something. On its own in a sentence, a thought with a heart. */
D.wileMoku = square('jan li wile moku');
D.wileLape = square('jan li wile lape');
D.wileKili = square('jan li wile moku e kili');
D.wileTawa = g(0, 23, 0.5, me(who(P, S3, INK, 1)) + thought(g(116, 7, 0.65, noSh(D.island))));
D.wile = g(-76, 12, 0.88, thought(heart(147, 41, 1.5)));

/* ken: being able to. On its own in a sentence, an open gate with the way through. */
D.kenKili = square('jan suli li ken moku e kili');
D.kenTawa = square('soweli li ken tawa');
D.kenLukin = square('jan li ken lukin');
D.ken = f('M6 92V22l7-9 7 9v70zM80 92V22l7-9 7 9v70z', WOOD[0]) + f('M14 14l6 8v70h-6zM88 14l6 8v70h-6z', WOOD[1]) + f('M20 95V26l19-12v66z', '#e0b27a') + st('M20 44l19-12M20 80l19-13M29.5 88V21', WOOD[0], 4) + arr(34, 58, 74, 58, 8, '#22a45d', 13);

/* awen: staying, waiting */
D.awen = ball(50, 50, 42, B[0], B[1]) + box(32, 29, 12, 42, 4, '#fff') + box(56, 29, 12, 42, 4, '#fff');
D.awenGlass = sh(50, 28) + box(20, 5, 60, 9, 4, WOOD[0], WOOD[1]) + box(20, 82, 60, 9, 4, WOOD[0], WOOD[1]) + f('M28 14H72C72 34 56 40 54 48C56 56 72 62 72 82H28C28 62 44 56 46 48C44 40 28 34 28 14z', '#d9f0ff') + f('M33 26H67C64 36 54 40 50 47C46 40 36 36 33 26z', Y[0]) + f('M34 82C36 72 46 70 50 66C54 70 64 72 66 82z', Y[0]) + st('M50 47V68', Y[1], 2.5);
D.awenBench =
  sh(46, 40) + g(4, 2, 0.8, noSh(who(G, S2))) + box(6, 66, 76, 8, 3, WOOD[0], WOOD[1]) + box(12, 74, 7, 17, 2, WOOD[1]) + box(69, 74, 7, 17, 2, '#8a5a3b') +
  ball(83, 21, 15, '#fff', '#e3dcec') + `<circle cx="83" cy="21" r="15" fill="none" stroke="${INK}" stroke-width="3.5"/>` + st('M83 12V21L89 25', INK, 3);

/* pini: finished, over */
const sq = (i: number) => { const x = 22 + (i % 6) * 11, y = 12 + Math.floor(i / 6) * 11; return (i + Math.floor(i / 6)) % 2 ? f(`M${x} ${y}h11v11h-11z`, INK) : ''; };
D.pini = sh(20, 12) + st('M17 8V90', WOOD[1], 6) + box(22, 12, 66, 44, 2, '#fff') + Array.from({ length: 24 }, (_, i) => sq(i)).join('') + `<rect x="22" y="12" width="66" height="44" rx="2" fill="none" stroke="${INK}" stroke-width="3"/>`;
D.piniCore = sh(50, 20) + st('M50 22q0-10 8-14', '#6b4226', 5) + fr('M34 24Q50 32 66 24Q64 34 56 42Q52 54 58 66Q66 74 68 82Q50 92 32 82Q34 74 42 66Q48 54 44 42Q36 34 34 24z', '#fff3d6', 3) + f('M34 24Q50 32 66 24Q64 30 60 35Q50 38 40 35Q36 30 34 24zM36 77Q50 84 64 77Q67 80 68 82Q50 92 32 82Q33 79 36 77z', R[0]) + el(50, 52, 3, 5, '#6b4226');
D.piniBar = box(6, 34, 88, 24, 12, '#d9cfe3') + box(6, 34, 88, 24, 12, '#22a45d', '#1b8a4c', 0.12) + st('M39 46l8 8 16-17', '#fff', 6);

/* ilo: tools */
D.hammerTool = rot(35, 48, 52, box(44, 30, 12, 64, 5, WOOD[0], WOOD[1], 0.4) + box(24, 10, 46, 22, 4, '#7a7f8c', '#5c6170', 0.3) + fr('M70 13L84 10V16L70 28z', '#5c6170', 3));
D.scissors = st('M34 72L68 12', '#9aa0ad', 9) + st('M66 72L32 12', '#c7ccd8', 9) + c(50, 42, 4, INK) + `<ellipse cx="28" cy="80" rx="11" ry="13" fill="none" stroke="${R[0]}" stroke-width="7"/><ellipse cx="72" cy="80" rx="11" ry="13" fill="none" stroke="${R[1]}" stroke-width="7"/>`;
D.phoneTool = box(26, 5, 48, 90, 8, INK) + box(31, 14, 38, 68, 2, B[0], B[1], 0.22) + [0, 1, 2, 3, 4, 5].map((i) => box(35 + (i % 3) * 11, 20 + Math.floor(i / 3) * 13, 8, 9, 2, [Y[0], R[0], '#fff', G[0], '#fff', O[0]][i])).join('') + c(50, 88, 3, '#fff');
D.wrench = rot(40, 50, 50, box(43, 34, 14, 60, 6, '#9aa0ad', '#7a7f8c', 0.4) + f('M30 8C22 20 26 38 42 42H58C74 38 78 20 70 8L62 14V26H38V14z', '#9aa0ad') + f('M58 42C74 38 78 20 70 8L62 14V26H54V42z', '#7a7f8c'));
D.forkTool = rot(20, 50, 50, box(45, 44, 10, 50, 5, '#9aa0ad', '#7a7f8c', 0.4) + f('M34 6h5v24h4V6h5v24h4V6h5v24h4V6h5v28q0 14-16 14T34 34z', '#9aa0ad'));
D.ilo = D.hammerTool;

/* kepeken: a hand with a tool at work. In a sentence, a hand round an empty space. */
const grip = (x: number, y: number, a: string[] = R) => sleeve(`M${x + 34} ${y + 30}L${x + 8} ${y + 6}`, a[0], a[1], 14) + el(x, y, 11, 10, S1[0], 30) + st(`M${x - 7} ${y - 4}l8 -4M${x - 8} ${y + 2}l9 -4M${x - 6} ${y + 7}l8 -3`, S1[1], 2.2);
D.kepekenNail = g(0, 3, 0.94, sh(24, 18) + box(4, 78, 60, 13, 3, WOOD[0], WOOD[1]) + st('M22 60V78M16 59H28', '#7a7f8c', 4) + g(6, 2, 0.62, rot(-58, 50, 50, box(44, 30, 12, 64, 5, WOOD[0], WOOD[1], 0.4) + box(24, 10, 46, 22, 4, '#7a7f8c', '#5c6170', 0.3))) + grip(62, 48) + st('M8 52l-4-5M36 54l5-3', '#ff9f1c', 3.5));
D.kepekenCut = g(0, 4, 0.92, box(4, 30, 46, 50, 3, '#ffe58a', '#f0cf4d') + st('M50 55H28', INK, 3, 'stroke-dasharray="4 5"') + g(16, 20, 0.68, rot(-90, 50, 50, D.scissors)) + grip(74, 56, B));
D.kepekenPhone = sh(50, 27, 93) + who(P, S2, '#3b2416', 1) + g(60, 50, 0.38, D.phoneTool) + sleeve('M70 84L82 78L76 68', P[0], P[1], 8) + hand(75, 67, 5, S2);
D.kepeken = '<rect x="12" y="10" width="42" height="42" rx="8" fill="none" stroke="#8f7fa3" stroke-width="4.5" stroke-dasharray="9 7" stroke-linecap="round"/>' + grip(50, 54);

Object.assign(VAR, {
  wile: ['wileMoku', 'wileKili', 'wileLape', 'wileTawa'],
  ken: ['kenKili', 'kenTawa', 'kenLukin'],
  awen: ['awen', 'awenBench', 'awenGlass'],
  pini: ['pini', 'piniBar', 'piniCore'],
  ilo: ['hammerTool', 'scissors', 'phoneTool', 'wrench'],
  kepeken: ['kepekenNail', 'kepekenCut', 'kepekenPhone'],
});
Object.assign(ALT, own('wile', 'ken', 'kepeken', 'wileMoku', 'wileKili', 'wileLape', 'wileTawa', 'kenKili', 'kenTawa', 'kenLukin', 'awen', 'awenGlass', 'awenBench', 'pini', 'piniBar', 'piniCore', 'hammerTool', 'scissors', 'phoneTool', 'wrench', 'kepekenNail', 'kepekenCut', 'kepekenPhone'), { ilo: ['ilo'], scissors: ['scissors', 'forkTool'] });
Object.assign(SENT_ALT, own('wile', 'ken', 'awen', 'pini', 'ilo', 'kepeken'));
