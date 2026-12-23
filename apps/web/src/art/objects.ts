/* eslint-disable */
/* Objects and shapes: len, lipu, poki, supa, sike, palisa, linja, lupa, nena and selo. */
import { ball, sh } from './kit';
import { ALT, SENT_ALT } from './alts';
import './more';
import { B, G, INK, O, P, R, S1, Y, arr, box, c, el, eye, f, fade, fr, own, rot, st } from './pen';
import { D, VAR } from './pictures';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const CARD = ['#e0b27a', '#c4925a', '#a87643'];

/* len: clothes, and the cloth they're made of */
D.len = fr('M34 14Q50 28 66 14L92 28L84 52L74 48V88H26V48L16 52L8 28z', R[0], 4) + fr('M66 14L92 28L84 52L74 48V88H62C68 64 68 38 62 18z', R[1], 4) + st('M34 14Q50 28 66 14', R[1], 4) + st('M26 48V38', R[1], 3);
D.lenTrousers = fr('M26 10H74L82 90H58L50 40L42 90H18z', B[0], 4) + fr('M62 10H74L82 90H66z', B[1], 4) + st('M25 20H75', '#1557a6', 4) + st('M50 20V40', '#1557a6', 3) + box(46, 15, 8, 9, 2, Y[0]);
const fold = (x: number, y: number, w: number, a: string[], l: string) => box(x, y, w, 24, 12, a[0], a[1], 0.16) + st(`M${x + 14} ${y + 12}H${x + w - 3}`, a[1], 2.6) + st(`M${x + 16} ${y + 6}h${w - 40}M${x + 16} ${y + 18}h${w - 40}`, l, 2.4, 'stroke-dasharray="5 5"');
D.lenFold = sh(50, 42) + fold(8, 67, 84, P, '#d9c2f5') + fold(12, 43, 76, Y, '#fff0b0') + fold(10, 19, 80, G, '#b9ecd0');
D.lenHat = sh(50, 38, 84) + f('M20 66C20 30 34 18 50 18S80 30 80 66z', G[0]) + f('M50 18C66 18 80 30 80 66H64C66 44 62 26 50 18z', G[1]) + box(12, 60, 76, 20, 9, '#8fdcae', '#6cc792', 0.22) + st('M26 65v10M38 65v10M50 65v10M62 65v10M74 65v10', G[0], 3) + ball(50, 14, 9, '#8fdcae', '#6cc792');

/* lipu: a book, a page, a newspaper, a card: flat things to read or write on */
const lines = (x: number, w: number, ys: number[], col = '#8f7fa3') => ys.map((y) => st(`M${x} ${y}h${w}`, col, 3.4)).join('');
D.lipu = sh(50, 42, 88) + fr('M6 26Q30 14 50 28Q70 14 94 26V84Q70 72 50 86Q30 72 6 84z', B[1], 4) + f('M9 24Q32 12 50 27V80Q32 67 9 78z', '#fff') + f('M91 24Q68 12 50 27V80Q68 67 91 78z', '#efe9f5') + st('M17 34q14-5 25 2M17 45q14-5 25 2M17 56q14-5 25 2M58 36q12-7 25-2M58 47q12-7 25-2M58 58q12-7 25-2', '#8f7fa3', 3);
D.lipuPage = f('M20 6H64L82 24V90a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z', '#fff', 'stroke="#8f7fa3" stroke-width="3.5"') + fr('M64 6V24H82z', '#d9cfe3', 3) + lines(27, 28, [24]) + lines(27, 44, [38, 50, 62]) + lines(27, 26, [74]);
D.lipuNews = rot(-6, 50, 50, box(8, 14, 84, 74, 3, '#f3eee4', '#ddd4c4', 0.12) + box(15, 21, 63, 11, 1, INK) + box(15, 38, 28, 24, 1, '#9fb4c8') + f('M15 62V54l9-9 8 8 4-4 7 7v6z', '#6d8299') + lines(49, 28, [41, 49, 57]) + lines(15, 62, [70, 78]));
D.lipuBooks = sh(50, 40) + box(12, 70, 76, 21, 4, R[0], R[1], 0.2) + box(20, 74, 60, 13, 1, '#fff') + box(18, 49, 70, 21, 4, G[0], G[1], 0.2) + box(26, 53, 54, 13, 1, '#fff') + box(10, 28, 72, 21, 4, Y[0], Y[1], 0.2) + box(18, 32, 56, 13, 1, '#fff') + st('M24 78h52M24 83h52M30 57h46M30 62h46M22 36h48M22 41h48', '#d9cfe3', 2);

/* poki: anything that holds things, open and empty */
D.poki = sh(50, 38) + f('M22 42L50 34L78 42L50 52z', CARD[2]) + fr('M18 44L50 54V90L18 80z', CARD[0], 2) + fr('M82 44L50 54V90L82 80z', CARD[1], 2) + fr('M18 44L4 34L36 24L50 34z', '#efc893', 2) + fr('M82 44L96 34L64 24L50 34z', CARD[0], 2) + f('M22 43L50 34.500L78 43L50 52z', '#8f6236');
D.pokiJar = sh(50, 27) + f('M30 24H70Q80 32 80 44V82a9 9 0 0 1-9 9H29a9 9 0 0 1-9-9V44Q20 32 30 24z', '#d3ecfb', 'stroke="#7fb4d6" stroke-width="3.5"') + st('M30 44V74', '#fff', 6) + box(27, 14, 46, 12, 5, '#d3ecfb') + `<rect x="27" y="14" width="46" height="12" rx="5" fill="none" stroke="#7fb4d6" stroke-width="3.5"/>`;
D.pokiBasket = sh(50, 34) + st('M18 48C18 4 82 4 82 48', WOOD[1], 6) + f('M12 46H88L80 88a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z', CARD[0]) + f('M72 46H88L80 88a4 4 0 0 1-4 3H66z', CARD[1]) + st('M17 60H83M19 74H81M32 50L35 88M50 50V88M68 50L65 88', CARD[2], 3) + box(8, 42, 84, 9, 4, WOOD[0], WOOD[1]);
D.pokiBag = sh(50, 32) + st('M36 36V22a14 14 0 0 1 28 0V36', G[1], 5) + f('M18 32H82L88 88a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z', G[0]) + f('M66 32H82L88 88a3 3 0 0 1-3 3H70z', G[1]) + c(36, 41, 3, '#fff') + c(64, 41, 3, '#fff');

/* supa: flat on top, to put things on, sit on or lie on; the top in colour */
D.supa = sh(50, 42) + box(14, 44, 9, 47, 2, WOOD[1]) + box(77, 44, 9, 47, 2, WOOD[2]) + box(6, 34, 88, 13, 4, WOOD[0], WOOD[1], 0.16);
D.supaBed = sh(50, 44) + box(6, 28, 8, 62, 3, WOOD[1]) + box(86, 48, 8, 42, 3, WOOD[2]) + box(10, 66, 80, 14, 2, WOOD[0], WOOD[1], 0.12) + box(14, 52, 72, 16, 5, '#fff', '#e2dce9', 0.12) + f('M40 50H82a5 5 0 0 1 5 5V70H40z', B[0]) + f('M74 50H82a5 5 0 0 1 5 5V70H74z', B[1]) + box(16, 43, 21, 13, 6, '#ffd3e0', '#f2b6c8');
D.supaBench = sh(50, 44) + box(8, 30, 84, 9, 3, G[0], G[1], 0.12) + box(8, 43, 84, 9, 3, G[0], G[1], 0.12) + box(17, 30, 6, 60, 2, '#5c6170') + box(77, 30, 6, 60, 2, '#474b58') + box(4, 60, 92, 10, 4, G[0], G[1], 0.12);
D.supaSofa = sh(50, 45) + box(14, 26, 72, 44, 12, O[0], O[1], 0.16) + box(18, 84, 8, 8, 2, WOOD[2]) + box(74, 84, 8, 8, 2, WOOD[2]) + box(16, 54, 34, 18, 6, '#ffbd63') + box(50, 54, 34, 18, 6, '#ffbd63', O[0], 0.2) + box(12, 68, 76, 18, 5, O[0], O[1], 0.14) + box(4, 44, 16, 42, 8, O[0]) + box(80, 44, 16, 42, 8, O[1]);

/* sike: round things */
D.sike = sh(50, 28) + ball(50, 49, 40, R[0], R[1]) + st('M22 40Q28 22 42 18', '#ffb3b6', 6);
D.sikeWheel = c(50, 50, 44, '#3b3547') + c(50, 50, 31, '#c7ccd8') + c(50, 50, 25, '#f6f3f9') + st('M50 25V75M25 50H75M32.500 32.500L67.500 67.500M67.500 32.500L32.500 67.500', '#9aa0ad', 4) + c(50, 50, 8, '#7a7f8c');
D.sikeCoin = ball(50, 50, 43, Y[0], Y[1]) + `<circle cx="50" cy="50" r="33" fill="none" stroke="#b97a08" stroke-width="3.5"/>` + f('M50 28L56 43L72 44L59.500 54L64 70L50 61L36 70L40.500 54L28 44L44 43z', '#b97a08');
D.sikeRing = `<circle cx="50" cy="50" r="37" fill="none" stroke="${P[0]}" stroke-width="13"/>`;

/* palisa: long and hard */
D.palisa = rot(38, 50, 50, box(44, 4, 12, 92, 6, WOOD[0], WOOD[1], 0.4) + st('M50 40L66 28', WOOD[0], 7) + st('M48 60v12M49 18v8', WOOD[2], 2.6));
D.palisaPencil = rot(38, 50, 50, box(42, 4, 16, 12, 4, '#ff8fa3', '#e87089', 0.35) + box(42, 13, 16, 7, 0, '#c7ccd8', '#9aa0ad', 0.35) + f('M42 20h16v56H42z', Y[0]) + f('M52 20h6v56h-6z', Y[1]) + fr('M42 76h16L50 95z', '#f6d7ae', 1) + fr('M47 88h6L50 95z', INK, 1));
D.palisaMatch = rot(38, 50, 50, box(45, 18, 10, 78, 2, '#efc893', '#d9a766', 0.4) + `<ellipse cx="50" cy="16" rx="9" ry="13" fill="${R[0]}"/>` + f('M50 3a9 13 0 0 1 0 26a5 13 0 0 0 0-26z', R[1]));
D.palisaPole = rot(38, 50, 50, box(44, 3, 12, 94, 6, '#fff', '#e2dce9', 0.4) + [12, 36, 60, 84].map((y) => box(44, y - 7, 12, 13, y === 12 || y === 84 ? 3 : 0, R[0], R[1], 0.4)).join('') + `<rect x="44" y="3" width="12" height="94" rx="6" fill="none" stroke="#8f7fa3" stroke-width="2"/>`);

/* linja: long and bendy */
D.linja = st('M8 76C28 98 44 84 38 62S38 20 58 26S62 62 80 58S92 32 88 14', P[1], 11) + st('M8 76C28 98 44 84 38 62S38 20 58 26S62 62 80 58S92 32 88 14', P[0], 6.500);
D.linjaRope = [66, 50, 34].map((y) => `<ellipse cx="46" cy="${y}" rx="34" ry="15" fill="none" stroke="${CARD[2]}" stroke-width="12"/><ellipse cx="46" cy="${y}" rx="34" ry="15" fill="none" stroke="${CARD[0]}" stroke-width="7.500"/>`).join('') + st('M78 42Q92 58 86 90', CARD[2], 12) + st('M78 42Q92 58 86 90', CARD[0], 7.500);
D.linjaSpool = sh(34, 24) + box(12, 12, 44, 12, 4, WOOD[0], WOOD[1]) + box(12, 78, 44, 12, 4, WOOD[0], WOOD[1]) + box(17, 24, 34, 54, 3, R[0], R[1]) + st('M18 33L50 29M18 43L50 39M18 53L50 49M18 63L50 59M18 73L50 69', R[1], 2.4) + st('M50 70C70 74 66 44 78 42S92 58 84 68 74 84 92 86', R[0], 5);
D.linjaCable = st('M26 34C26 70 6 62 10 80S46 92 50 70S44 34 62 30S88 48 82 90', INK, 7) + box(14, 14, 24, 22, 5, '#5c6170', '#474b58') + st('M20 14V5M32 14V5', '#9aa0ad', 5);

/* lupa: a hole; the arrow goes to it */
D.lupa = f('M4 42H96V84a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z', '#a0673f') + f('M4 42H96V54H4z', '#5cc46d') + el(50, 64, 34, 15, '#7a4b2c') + el(50, 67, 31, 12, '#2a1810') + arr(50, 5, 50, 46, 6, INK, 11);
D.lupaSock = f('M34 6H68V52Q68 60 74 66L84 76Q90 86 80 92Q72 96 62 90L38 72Q32 66 34 56z', B[0]) + f('M58 6H68V52Q68 60 74 66L84 76Q90 86 80 92C76 78 56 70 58 50z', B[1]) + box(32, 6, 38, 13, 4, '#fff', '#e2dce9') + el(50, 60, 10, 9, '#1557a6') + el(50, 60, 7.500, 6.500, S1[0]) + arr(8, 60, 34, 60, 6, INK, 10);
D.lupaWall = box(4, 8, 92, 70, 4, '#ffe9b8', '#f5d893', 0.14) + box(4, 74, 92, 17, 3, WOOD[0], WOOD[1], 0.14) + f('M32 91V66a18 18 0 0 1 36 0V91z', WOOD[2]) + f('M37 91V67a13 13 0 0 1 26 0V91z', '#2a1810') + arr(50, 14, 50, 41, 6, INK, 10);
D.lupaKey = ball(50, 60, 34, Y[0], Y[1]) + c(50, 52, 9.500, INK) + f('M46 54h8l5 24H41z', INK) + arr(50, 4, 50, 34, 6, INK, 10);

/* nena: a bump; the arrow goes to it */
D.nena = f('M3 92C22 90 28 44 50 44S78 90 97 92z', '#5cc46d') + f('M50 44C72 44 78 90 97 92H70C70 74 64 52 50 44z', '#45a857') + arr(50, 5, 50, 36, 6, INK, 11);
D.nenaNose = f('M22 92V74C6 58 10 10 46 8C66 7 72 22 71 34L88 54Q90 62 76 62Q78 78 64 80L56 80V92z', S1[0]) + f('M71 34L88 54Q90 62 76 62Q66 60 66 48z', '#ff8a5c') + f('M46 8C10 10 6 58 22 74C26 60 30 58 28 46C40 42 46 30 46 24C56 28 66 26 70 26C68 14 60 7 46 8z', INK) + c(60, 38, 2.8, INK) + st('M66 70q5 1 8-1', INK, 2.4) + arr(94, 14, 84, 40, 5, INK, 9);
D.nenaRoad = f('M4 66H28Q50 40 72 66H96V88a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z', '#5c6170') + f('M28 66Q50 40 72 66z', Y[0]) + f('M36 58.500L42 55L40 66H32zM50 53L58 55.500L60 66H50z', INK) + st('M10 80H22M34 80H46M58 80H70M82 80H90', '#fff', 4) + arr(50, 8, 50, 44, 6, INK, 11);
D.nenaCamel = sh(50, 38) + [24, 34, 60, 70].map((x, i) => box(x, 60, 7, 31, 2, i % 2 ? '#d9a766' : '#c4925a')).join('') + f('M16 70C14 54 26 54 32 52C40 24 58 24 64 52C72 54 74 56 77 44L78 26Q80 16 90 18L98 24Q98 32 88 32Q88 62 76 72z', '#e8bf85') + f('M32 52C40 24 58 24 64 52Q48 58 32 52z', '#ff8a5c') + c(87, 23, 2, INK) + st('M16 66q-6 6-4 14', '#c4925a', 3.500) + arr(48, 2, 48, 24, 5.500, INK, 9);

/* selo: the outside of something: peel, shell, bark. It's in colour, the rest faded. */
const PEEL = f('M50 20A31 31 0 0 0 20 60A31 31 0 0 0 80 60C66 66 58 54 60 44C61 34 56 26 50 20z', O[0]) + f('M80 60C66 66 58 54 60 44C64 58 72 58 80 60A31 31 0 0 1 58 81Q74 74 80 60z', O[1]);
D.selo = sh(46, 28) + fade(c(50, 51, 27, '#ffb347') + st('M50 51L62 28M50 51L76 46M50 51L70 66', '#fff', 3), 0.45) + PEEL + st('M60 44C68 30 92 34 90 54S74 72 80 84', '#fff1dc', 11) + st('M60 44C68 30 92 34 90 54S74 72 80 84', O[0], 7) + c(36, 48, 1.6, O[1]) + c(32, 60, 1.6, O[1]) + c(46, 68, 1.6, O[1]) + c(44, 36, 1.6, O[1]);
D.seloEgg = sh(50, 34) + fade(el(50, 58, 25, 10, '#fff') + c(50, 54, 12, Y[0]), 0.6) + f('M20 58L30 66L40 57L50 67L60 57L70 66L80 58C80 80 66 91 50 91S20 80 20 58z', '#e8bf85') + f('M70 66L80 58C80 80 66 91 50 91C62 86 68 78 70 66z', '#d0a060') + rot(-20, 42, 28, f('M18 42L27 33L37 42L46 33L55 42L62 36C60 14 48 6 40 6S20 16 18 42z', '#e8bf85') + f('M55 42L62 36C60 14 48 6 40 6C50 14 55 26 55 42z', '#d0a060'));
D.seloLog = sh(50, 42) + box(8, 32, 68, 58, 26, WOOD[2], '#6b4226', 0.02) + st('M20 44h26M30 56h30M18 70h22M50 76h20M52 42h14', '#5a3620', 4) + el(74, 61, 20, 29, '#6b4226') + fade(el(74, 61, 14.500, 23, '#ffe2b8') + `<ellipse cx="74" cy="61" rx="8.500" ry="14" fill="none" stroke="#c4925a" stroke-width="3"/>` + el(74, 61, 2.500, 4, '#c4925a'), 0.75);
// The turtle from animals.ts, its shell alone in colour.
D.seloTurtle =
  sh(50, 40) + fade(fr('M84 72L96 76L84 80z', G[0], 3) + f('M20 70h16v14a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6zM62 70h16v14a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z', G[1]) + st('M26 68Q14 64 14 50', G[0], 13) + c(16, 46, 11, G[0]) + eye(12, 44, 2.7) + st('M7 51q4 2 8 0', INK, 1.9), 0.3) +
  f('M22 74C22 44 38 30 55 30S88 44 88 74z', '#8a5a3b') + f('M60 30.4C78 33 88 48 88 74H70C74 58 72 40 60 30.4z', '#6b4226') + fr('M55 38L68 48L63 62H47L42 48z', '#c4874f', 2) + st('M42 48L31 46M47 62L42 73M63 62L69 73M68 48L79 47', '#c4874f', 3.4) + box(19, 71, 72, 8, 4, '#e0b27a', '#c4874f');

Object.assign(VAR, {
  len: ['len', 'lenTrousers', 'lenFold', 'lenHat'],
  lipu: ['lipu', 'lipuPage', 'lipuNews', 'lipuBooks'],
  poki: ['poki', 'pokiJar', 'pokiBasket', 'pokiBag'],
  supa: ['supa', 'supaBed', 'supaBench', 'supaSofa'],
  sike: ['sike', 'sikeWheel', 'sikeCoin', 'sikeRing'],
  palisa: ['palisa', 'palisaPencil', 'palisaMatch', 'palisaPole'],
  linja: ['linja', 'linjaRope', 'linjaSpool', 'linjaCable'],
  lupa: ['lupa', 'lupaSock', 'lupaWall', 'lupaKey'],
  nena: ['nena', 'nenaRoad', 'nenaNose', 'nenaCamel'],
  selo: ['selo', 'seloEgg', 'seloLog', 'seloTurtle'],
});
for (const k of ['len', 'lipu', 'poki', 'supa', 'sike', 'palisa', 'linja', 'lupa', 'nena', 'selo']) Object.assign(ALT, own(...VAR[k]));
// One plain thing each in a sentence.
Object.assign(SENT_ALT, own('len', 'lipu', 'poki', 'supa', 'sike', 'palisa', 'linja', 'lupa', 'nena', 'selo'));
