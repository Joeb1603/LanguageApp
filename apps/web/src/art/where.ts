/* eslint-disable */
/* Sentences about where something is, or where it comes from, each in one picture. See together.ts for how they're used. */
import { MOUTH, add, beast, bedding, drawn, sees, sight, looking, noShadow } from './acts';
import { sh, sleeve } from './kit';
import { INK, R, Y, arr, box, c, el, f, fade, fr, g, noSh, spark, st } from './pen';
import { D } from './pictures';
import { at, person } from './together';

/** A building k times the usual size, its middle at x, standing on the ground. */
const building = (t: string, x: number, k: number, y = 101) => sh(x, 34 * k, y) + g(x - 50 * k, y - 92 * k, k, noSh(D[t]));
/** How high each one's roof is, in its own picture. */
const ROOF: Record<string, number> = { tomo: 18, flats: 7, hut: 14, shop: 14, castle: 14, tent: 14 };
/** Its walls and roof, for looking inside: roof, its dark side, wall. */
const WALLS: Record<string, [string, string, string]> = { tomo: [R[0], R[1], '#fff3dc'], flats: ['#c4604f', '#a34a3b', '#ffd9d2'], hut: ['#e3a417', '#b98212', '#f0dcab'], shop: [R[0], R[1], '#ffe9c8'] };
/** A building cut open, with b on its floor. */
export const inside = (t: string, b: string) => {
  const [r, d, w] = WALLS[t];
  const flat = t === 'flats' || t === 'shop';
  return sh(100, 62, 102) + box(46, 34, 108, 67, 2, w) + `<rect x="46" y="34" width="108" height="67" fill="none" stroke="${d}" stroke-width="5"/>` +
    (flat ? box(38, 22, 124, 14, 4, r, d) : fr('M100 4L166 36H34z', r, 4) + fr('M100 4L166 36H118z', d, 4)) + box(116, 46, 22, 20, 2, '#a9dcff') + st('M127 46V66M116 56H138', '#fff', 2.4) + b;
};
const CLOUD = (x: number, y: number, k: number) => g(x, y, k, f('M14 34a11 11 0 0 1-1-22A16 16 0 0 1 43 9 13 13 0 0 1 50 34z', '#fff'));
/** High up, the ground far below. */
const sky = (b: string, x = 2, w = 196, a = '#a9dcff') => box(x, 2, w, 104, 9, a) + CLOUD(x + 8, 10, 0.6) + CLOUD(x + w - 46, 34, 0.62) + f(`M${x} 94q${w / 4} -9 ${w / 2} -2t${w / 2} -1V97a9 9 0 0 1-9 9H${x + 9}a9 9 0 0 1-9-9z`, '#5cc46d') + b;
const night = (x: number, w: number, b: string) => box(x, 2, w, 104, 9, '#2f2a63') + [[12, 18], [w - 14, 30], [22, 74], [w - 22, 84], [w / 2, 10]].map(([a, y]) => spark(x + a, y, 4, '#ffe58a')).join('') + b;
/** An animal in the air: no shadow under it. */
const flying = (k: string, x: number, y: number, s: number, left = 0) => noShadow(beast(k, x, s, left, undefined, y).b);

/* Being in, on or beside a place. */
add('soweli li lon tomo', (p) => inside(p.tomo, bedding(1, 88, 54) + noShadow(beast(p.soweli, 88, 0.48, 0, undefined, 86).b)), 'soweli tomo 0', 'fox hut 0', 'panda flats 0', 'cow shop 0');
add('soweli li lon insa tomo', (p) => inside(p.tomo, noShadow(beast(p.soweli, 82, 0.6, 0, undefined, 98).b)), 'soweli tomo 0', 'panda flats 0', 'fox hut 0', 'cow shop 0');
add('kasi li lon ma', (p) => {
  if (p.ma === 'ma') return f('M6 102V84Q54 58 100 66T194 80V102z', '#5cc46d') + f('M6 102V92Q70 78 194 92V102z', '#a0673f') + g(70, 4, 0.72, noSh(D[p.kasi]));
  if (p.ma === 'globe') return g(53, 18, 0.9, noSh(D.globe)) + g(78, 1, 0.4, noSh(D[p.kasi]));
  // The island without its own palm tree, which stood right behind the plant.
  return g(44, 0, 1.08, D.island.slice(0, D.island.indexOf('<path d="M43 71Q44'))) + g(69, 16, 0.62, noSh(D[p.kasi]));
}, 'kasi ma 0', 'cactus ma 0', 'monstera ma 0', 'bush ma 0');
/** Side by side, either way round. */
add('mi lon poka sina', (p, n) => at(n % 2 ? 134 : 68, 1, drawn(p.mi)) + at(n % 2 ? 68 : 134, 1, drawn(p.sina)) + arr(101, 12, 113, 12, 4.5, INK, 7) + arr(101, 12, 89, 12, 4.5, INK, 7), 'mi sina 0', 'mi sina2 1', 'mi sina 1', 'mi sina2 0');
add('waso li lon poka tomo', (p) => building(p.tomo, 66, 1.06) + beast(p.waso, 146, 0.6, 1).b, 'waso tomo 0', 'duck hut 0', 'flamingo shop 0', 'owl flats 0');
add('pipi li lon insa kili', (p) => sh(100, 30, 101) + g(48, 3, 1.05, noSh(D[p.kili])) + el(100, 63, 23, 20, '#6b4226') + el(100, 65, 20, 17, '#fff3d6') + g(82, 45, 0.36, noSh(D[p.pipi])), 'pipi kili 0', 'ant pear 0', 'bee tomato 0', 'pipi kiwi 0');
add('jan li lon sinpin tomo', (p) => building(p.tomo, 100, 1.1, 96) + at(122, 0.62, drawn(p.jan)), 'jan tomo 0', 'jan5 hut 0', 'janBeard shop 0', 'janGlasses flats 0');
add('soweli li lon monsi kasi', (p) => noShadow(beast(p.soweli, MOUTH[p.soweli][2] ? 74 : 82, 0.86, 1, undefined, 94).b) + sh(118, 30, 104) + g(70, 14, 0.96, noSh(D[p.kasi])), 'soweli kasi 0', 'fox monstera 0', 'panda cactus 0', 'cow bush 0');
add('mi lon monsi sina', (p, n) => at(122, 0.94, drawn(p.mi))+ g(0, 4, 1, at(84, 1.06, drawn(p.sina))) + (n % 2 ? arr(150, 10, 134, 20, 5, INK, 9) : ''), 'mi sina 0', 'mi sina2 1', 'mi sina 1', 'mi sina2 0');
/** Up on a roof, with an arrow to where it is. */
add('soweli li lon sewi tomo', (p) => {
  const k = 0.72, y = 101 - 92 * k + ROOF[p.tomo] * k + 3;
  return building(p.tomo, 100, k) + noShadow(beast(p.soweli, 100, 0.42, 0, undefined, y).b) + arr(150, 92, 150, 22, 5, INK, 9);
}, 'soweli tomo 0', 'fox hut 0', 'panda flats 0', 'cow shop 0');

/* Up high and down low. */
add('waso li lon sewi', (p) => sky(CLOUD(62, 44, 1.2) + flying(p.waso, 100, 66, 0.6, 1) + arr(160, 88, 160, 14, 5, INK, 9)), 'waso 0', 'owl 0', 'flamingo 0', 'flyer 0');
add('waso li lon kon', (p) => box(2, 2, 196, 104, 9, '#d3eeff') + sh(112, 18, 101) + flying(p.waso, 112, 80, 0.7, 1) + st('M68 44q-6 8-2 18M156 44q6 8 2 18', INK, 2.8) + st('M12 34H62a10 10 0 1 0-10-10M20 52H54M12 70H66a9 9 0 1 1-9 9M150 28h30M160 84h26', '#7fbdf0', 5), 'waso 0', 'owl 0', 'flamingo 0', 'flyer 0');
add('kala li lon anpa', (p) => box(2, 2, 196, 104, 9, '#e3f4ff') + f('M2 26q12-6 24 0t24 0 24 0 25 0 25 0 25 0 25 0 24 0V97a9 9 0 0 1-9 9H11a9 9 0 0 1-9-9z', '#5bb8ff') + f('M2 60h196V97a9 9 0 0 1-9 9H11a9 9 0 0 1-9-9z', '#2f8fe0') + f('M4 100q50-10 98-3t94-3v3a9 9 0 0 1-9 9H11a9 9 0 0 1-7-6z', '#e8cf95') +
  g(114, 2, 0.32, fr('M10 60H90L76 84H26z', '#8a5a3b') + fr('M48 8V52H18z', R[0], 3) + fr('M54 14L82 52H54z', '#fff', 3)) + g(64, 52, 0.46, D[p.kala]) + arr(168, 38, 168, 88, 5, '#fff', 9), 'kala 0', 'kalaBlue 0', 'shark 0', 'puffer 0');
add('mi lukin e sewi', (p, n) => at(46, 1, looking(p.mi)) + sight(70, 38, 100, 22) + (n % 4 === 3 ? night(108, 88, '') : sky(n % 4 === 1 ? c(176, 20, 10, Y[0]) : n % 4 === 2 ? g(112, 26, 0.8, f('M4 78A46 46 0 0 1 96 78H86A36 36 0 0 0 14 78z', R[0]) + f('M14 78A36 36 0 0 1 86 78H76A26 26 0 0 0 24 78z', Y[0]) + f('M24 78A26 26 0 0 1 76 78H66A16 16 0 0 0 34 78z', '#3aa0ff')) : '', 108, 88)), 'mi 0', 'mi 1', 'mi 2', 'mi 3');
add('mun li lon sewi', (p, n) => night(2, 196, g(68, 12, 0.64, noSh(D[p.mun])) + (n % 2 ? f('M2 90q50-24 98-6t98-6V97a9 9 0 0 1-9 9H11a9 9 0 0 1-9-9z', '#1b8a4c') : '')), 'mun 0', 'munFull 1', 'munStar 0', 'mun 1');
add('mi lukin e mun', (p, n) => sees(p.mi, n % 2 ? `<g><rect x="110" y="8" width="86" height="90" rx="4" fill="#8a5a3b"/>${box(116, 14, 74, 78, 2, '#2f2a63')}${g(124, 22, 0.58, noSh(D[p.mun]))}${st('M153 14V92M116 53H190', '#8a5a3b', 3.4)}</g>` : night(110, 86, g(122, 16, 0.64, noSh(D[p.mun])))), 'mi mun 0', 'mi munFull 0', 'mi munStar 0', 'mi mun 1');

/* Coming and going. */
const trail = (d: string, tip: string) => st(d, INK, 4.4, 'stroke-dasharray=".5 9"') + f(tip, INK, `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`);
add('waso li kama', (p) => fade(noShadow(beast(p.waso, 28, 0.36, 0, undefined, 44).b), 0.35) + trail('M50 30Q86 20 102 44', 'M106 54L95 45L108 41z') + beast(p.waso, 140, 0.92, 0).b, 'waso 0', 'duck 0', 'flamingo 0', 'parrot 0');
add('mi kama tan tomo', (p) => building(p.tomo, 50, 0.98) + arr(92, 28, 124, 28, 6, INK, 10) + at(154, 0.9, drawn(p.mi)), 'mi tomo 0', 'mi flats 0', 'mi hut 0', 'mi shop 0');
add('waso li kama tan kasi', (p) => sh(48, 24, 101) + g(4, 13, 0.94, noSh(D[p.kasi])) + trail('M72 24Q96 4 118 24', 'M124 32L112 29L123 19z') + beast(p.waso, 150, 0.8).b, 'waso kasi 0', 'owl bush 0', 'flamingo monstera 0', 'parrot cactus 0');
add('soweli li weka', (p) => box(14, 92, 74, 11, 5, '#3aa0ff', '#1f78d6') + `<ellipse cx="51" cy="60" rx="25" ry="29" fill="none" stroke="#8f7fa3" stroke-width="4.5" stroke-dasharray="8 7" stroke-linecap="round"/>` + arr(92, 54, 126, 54, 6, INK, 10) + beast(p.soweli, 162, 0.6).b, 'soweli 0', 'fox 0', 'panda 0', 'cow 0');

/* On and in things. */
const TABLE = (x: number, w: number, y: number) => box(x, y, w, 8, 3, '#c4874f', '#a0673f') + box(x + 8, y + 8, 8, 93 - y, 2, '#a0673f') + box(x + w - 16, y + 8, 8, 93 - y, 2, '#8a5a3b');
/** Something on a table, a bench or a bed. */
const onTop = (supa: string, b: string) => sh(100, 56, 102) + (supa === 'supa' ? TABLE(46, 108, 64) : g(supa === 'supaBench' ? 48 : 44, 3, supa === 'supaBench' ? 1.04 : 1.12, noSh(D[supa]))) + b;
const TOP: Record<string, number> = { supa: 65, supaBench: 59, supaSofa: 66 };
add('soweli li lon supa', (p) => onTop(p.supa, noShadow(beast(p.soweli, 100, 0.62, 0, undefined, TOP[p.supa]).b)), 'soweli supa 0', 'fox supaBench 0', 'panda supaSofa 0', 'cow supa 0');
add('moku li lon supa', (p) => onTop(p.supa, p.moku === 'moku' ? g(68, 8, 0.62, noSh(D.moku)) : g(72, 12, 0.57, noSh(D[p.moku]))), 'moku supa 0', 'burger supa 0', 'cake supa 0', 'pizza supa 0');
add('kili li lon insa poki', (p) => sh(100, 44, 102) + f('M56 48L68 38H132L144 48z', '#8a5a3b') + g(56, 22, 0.42, noSh(D[p.kili])) + g(102, 22, 0.42, noSh(D[p.kili])) + g(76, 14, 0.5, noSh(D[p.kili])) + box(56, 54, 88, 48, 3, '#d99a5b', '#b97a40') + fr('M56 54L38 66L42 72L60 58zM144 54L162 66L158 72L140 58z', '#e8b27a', 2) + box(90, 54, 20, 16, 1, '#f3d2a4'), 'kili poki 0', 'pear poki 0', 'tomato poki 0', 'kiwi poki 0');
const GROUND = f('M4 40H70Q74 88 100 90Q126 88 130 40H196V96a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', '#a0673f') + f('M4 40H70Q70 46 71.5 52H4zM196 40H130Q130 46 128.500 52H196z', '#5cc46d') + f('M70 40Q74 88 100 90Q126 88 130 40z', '#3a2015');
add('pipi li lon insa lupa', (p, n) => GROUND + g(80, 42, 0.42, noSh(D[p.pipi])) + (n % 2 ? g(22, 1, 0.42, noSh(D.flower)) + g(142, 1, 0.42, noSh(D.grass)) : arr(100, 6, 100, 30, 5, INK, 9)), 'pipi lupa 0', 'bee lupa 0', 'ant lupa 0', 'pipi lupa 1');
add('soweli li lon sewi nena', (p) => sh(100, 80, 102) + f('M14 102Q60 96 76 66Q100 32 124 66Q140 96 186 102z', '#5cc46d') + f('M108 50Q118 54 124 66Q140 96 186 102H120Q132 70 108 50z', '#3cb371') + noShadow(beast(p.soweli, 100, 0.5, 0, undefined, 52).b), 'soweli nena 0', 'fox nena 0', 'panda nena 0', 'cow nena 0');
add('mi lon esun', (p, n) => g(66, 6, 1.04, noSh(D[p.esun])) + sh(118, 40, 102) + at(48, 0.86, drawn(p.mi)) + (n % 2 ? sleeve('M64 84L76 80L78 66', person(p.mi)[0][0], person(p.mi)[0][1], 8) + g(64, 46, 0.24, D.tomato) + c(78, 66, 4.6, person(p.mi)[1][0]) : ''), 'mi esun 0', 'mi esun 1', 'mi shop 0', 'mi shop 1');
