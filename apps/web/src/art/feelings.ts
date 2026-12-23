/* eslint-disable */
/* Feelings and what happens: pilin, olin, musi, wawa, utala, pakala, nasa and moli. */
import { ball, point, sh, sleeve, turn } from './kit';
import { ALT, SENT_ALT } from './alts';
import './animals';
import './materials';
import './more';
import { B, G, INK, O, P, R, S1, S2, S3, Y, box, c, el, f, fr, g, noSh, own, rot, spark, st, who } from './pen';
import { D, VAR } from './pictures';

const WOOD = ['#c4874f', '#a0673f', '#8a5a3b'];
const STEEL = ['#c7ccd8', '#9aa0ad', '#7a7f8c'];
const heart = (x: number, y: number, k: number, a = R) => g(x, y, k, f('M0 12C-22-3-17-17-8-17-3-17 0-12 0-12S3-17 8-17C17-17 22-3 0 12z', a[0]) + f('M0 12C16 0 18-8 14-14 8-2 4 6 0 12z', a[1]));
const face = (x: number, y: number, r: number, t: string[], m: string) => ball(x, y, r, t[0], t[1]) + g(x, y, r / 20, m);
const dots = c(-7, -4, 2.6, INK) + c(7, -4, 2.6, INK);
const GLAD = dots + st('M-9 4Q0 14 9 4', INK, 3), SORRY = dots + st('M-8 11Q0 3 8 11', INK, 3) + el(-9, 5, 2.6, 4.5, '#3aa0ff'), CROSS = c(-7, -2, 2.6, INK) + c(7, -2, 2.6, INK) + st('M-12-9L-3-5M12-9L3-5M-7 10Q0 5 7 10', INK, 3), FRIGHT = c(-7, -4, 4, '#fff') + c(7, -4, 4, '#fff') + c(-7, -4, 2, INK) + c(7, -4, 2, INK) + el(0, 9, 4, 5, INK);

/* pilin: feelings, and feeling with a hand or the heart */
D.pilin = face(28, 28, 21, Y, GLAD) + face(72, 28, 21, ['#8fc4f5', '#69a6df'], SORRY) + face(28, 73, 21, ['#ff8a7a', '#e36558'], CROSS) + face(72, 73, 21, ['#c3a4e8', '#a27fce'], FRIGHT);
D.pilinHeart = sh(50, 27, 93) + who(B, S2, '#3b2416') + c(50, 74, 13, '#fff', 'opacity=".9"') + heart(50, 76, 0.6) + st('M29 66l-7-4M71 66l7-4M28 80h-8M72 80h8', '#ff5a5f', 3.5);
D.pilinTouch = sh(34, 26) + g(-16, 14, 0.86, noSh(D.cactus)) + rot(-90, 74, 46, g(58, 24, 0.62, point(G[0], G[1]))) + st('M50 30l-3-8M57 28l3-8M62 34l8-4', O[0], 3.5);
D.pilinTear = sh(50, 27, 93) + who(P, S1, INK, 1, st('M45 42q5-4.5 10 0', INK, 1.9)) + el(43, 40, 2.4, 4, '#3aa0ff') + el(57, 41, 2.4, 4, '#3aa0ff') + g(82, 28, 1, f('M0 14C-18 1-14-11-7-11-2-11 0-7 0-7L-4 0 3 4z', R[0]) + f('M4 12C20 1 17-11 10-11 5-11 3-7 3-7L-1-1 7 4z', R[1]));

/* olin: love */
D.olin = heart(40, 58, 1.75) + heart(76, 30, 1.05, ['#ff8fb0', '#e56f95']);
D.olinPair = g(-10, 20, 0.74, sh(50, 27, 93) + who(B, S3)) + g(36, 20, 0.74, sh(50, 27, 93) + who(Y, S1, '#8a4a22', 1)) + heart(50, 17, 0.95);
D.olinChild = g(-4, 4, 0.94, sh(50, 27, 93) + who(G, S2, '#3b2416', 1)) + g(41, 42, 0.52, who(O, S2, '#3b2416')) + sleeve('M66 66Q84 74 70 86L58 88', G[0], G[1], 8) + c(56, 88, 4.5, S2[0]) + heart(82, 24, 0.9);
D.olinPet = g(-10, 6, 0.9, sh(50, 27, 93) + who(R, S1)) + g(45, 45, 0.48, noSh(D.soweli)) + sleeve('M54 74Q74 90 86 80', R[0], R[1], 8) + c(87, 79, 4.5, S1[0]) + heart(74, 26, 0.95);

/* musi: games and fun */
D.musi = f('M26 28H74C90 28 97 54 95 72C93 86 80 84 72 72L66 64H34L28 72C20 84 7 86 5 72C3 54 10 28 26 28z', P[0]) + f('M74 28C90 28 97 54 95 72C93 86 80 84 72 72C84 68 86 44 74 28z', P[1]) + st('M28 38V56M19 47H37', '#fff', 7) + c(72, 38, 4.5, Y[0]) + c(72, 56, 4.5, R[0]) + c(63, 47, 4.5, G[0]) + c(81, 47, 4.5, B[0]);
D.musiCat = sh(38, 28) + g(-4, 12, 0.86, noSh(D.soweli)) + ball(80, 76, 15, R[0], R[1]) + st('M68 70Q80 62 92 72M67 78Q80 70 94 80M74 89Q82 80 93 84', '#ffb3b6', 2.6) + st('M80 91Q66 97 62 90', R[0], 3.5);
D.musiCards = [[-24, '#fff', R[0]], [0, '#fff', INK], [24, '#fff', R[0]]].map(([a, bg, col], i) => rot(+a, 50, 92, box(32, 18, 36, 54, 5, bg as string) + `<rect x="32" y="18" width="36" height="54" rx="5" fill="none" stroke="#8f7fa3" stroke-width="3"/>` + (i === 1 ? f('M50 32C40 42 36 46 36 51a7 7 0 0 0 12 4l-3 8h10l-3-8a7 7 0 0 0 12-4C64 46 60 42 50 32z', col as string) : i ? f('M50 32L61 47L50 62L39 47z', col as string) : heart(50, 48, 0.75)))).join('');
D.musiKite = fr('M56 6L86 26L62 66L36 34z', Y[0], 3) + fr('M56 6L86 26L62 66z', O[0], 3) + st('M56 6L62 66M36 34L86 26', '#fff', 2.6) + st('M62 66C50 76 72 82 56 90S34 86 20 94', WOOD[1], 3) + fr('M52 72l10 3-9 6zM66 82l-9-4 1 9z', R[0], 2);

/* wawa: strong, powerful */
D.wawa = sh(48, 30) + f('M12 90V64C12 52 22 48 34 52L44 56C46 46 50 40 52 34L46 30C40 24 44 10 56 9L72 10C82 12 82 28 74 32C80 44 84 56 82 68C80 86 60 92 40 90z', S1[0]) + f('M74 32C80 44 84 56 82 68C80 86 60 92 40 90C60 86 72 70 64 34z', S1[1]) + st('M42 60Q52 50 64 58M54 12V20M62 11V20M70 12V19', S1[1], 3) + box(6, 56, 12, 36, 3, R[0], R[1]) + st('M88 26l7-5M90 38h8M84 14l3-8', O[0], 4.5);
D.wawaLift = sh(50, 27, 93) + sleeve('M30 66L16 48L20 22', S2[1], S2[1], 8) + sleeve('M70 66L84 48L80 22', S2[1], S2[1], 8) + who(R, S2, '#3b2416') + st('M8 16H92', STEEL[2], 5) + box(6, 3, 8, 26, 3, INK) + box(14, 6, 5, 20, 2, STEEL[2]) + box(86, 3, 8, 26, 3, INK) + box(81, 6, 5, 20, 2, STEEL[2]) + c(24, 17, 5, S2[0]) + c(76, 17, 5, S2[1]);
D.wawaBolt = fr('M58 5L18 56H46L38 95L82 40H54z', Y[0], 5) + f('M58 5L54 40H82L38 95L52 52H40z', O[0], 'opacity=".55"');
D.wawaTruck = sh(50, 44) + box(4, 40, 22, 30, 4, B[0], B[1]) + box(8, 45, 12, 11, 2, '#d5efff') + box(26, 58, 8, 6, 1, STEEL[2]) + g(30, 6, 0.68, noSh(D.kiwen)) + box(30, 66, 66, 8, 2, STEEL[1], STEEL[2]) + [14, 44, 62, 84].map((x) => c(x, 80, 10, INK) + c(x, 80, 4.5, STEEL[0])).join('');

/* utala: fighting */
const sword = f('M46 6L50 0L54 6V62H46z', STEEL[0]) + f('M50 0L54 6V62H50z', STEEL[1]) + box(36, 60, 28, 7, 3, Y[0], Y[1]) + box(46, 66, 8, 18, 3, WOOD[1], WOOD[2]) + c(50, 87, 5, Y[1]);
D.utala = rot(-42, 50, 50, g(5, 6, 0.95, sword)) + rot(42, 50, 50, g(0, 6, 0.95, sword)) + st('M50 12V3M39 15l-4-7M61 15l4-7', O[0], 4);
const glove = (t: string[]) => f('M4 34C4 22 14 18 24 18H36C48 18 52 28 50 40C49 50 40 54 30 54H10C5 50 4 42 4 34z', t[0]) + f('M36 18C48 18 52 28 50 40C49 50 40 54 30 54H24C40 50 44 34 36 18z', t[1]) + st('M18 32Q26 40 38 34', t[1], 3.5) + box(-8, 24, 14, 28, 4, '#fff', '#e2dce9');
D.utalaBox = g(8, 20, 0.84, glove(R)) + `<g transform="translate(92 34) scale(-.84 .84)">${glove(B)}</g>` + st('M50 20V8M40 24l-7-9M60 24l7-9M50 84V94M42 80l-6 8M60 82l6 8', O[0], 4.5);
D.utalaCats = c(30, 62, 20, '#e2dce9') + c(50, 48, 22, '#efe9f5') + c(70, 62, 20, '#d9cfe3') + c(50, 72, 22, '#e2dce9') + g(0, 22, 0.44, noSh(D.soweli)) + g(54, 22, 0.44, noSh(D.dog)) + spark(50, 26, 11, Y[0]) + spark(30, 84, 8, O[0]) + spark(72, 84, 8, O[0]) + st('M42 58l6 6-6 6 6 6M58 56l-5 7 6 5-5 7', '#8f7fa3', 3);
D.utalaArms = sh(50, 44) + box(4, 76, 92, 14, 4, WOOD[0], WOOD[1], 0.14) + sleeve('M12 74L30 70L46 40', B[0], B[1], 13) + sleeve('M88 74L70 70L54 40', R[0], R[1], 13) + ball(50, 32, 14, S2[0], S2[1]) + st('M42 28L56 24M42 35L57 31', S2[1], 3) + f('M50 18a14 14 0 0 1 12 20C56 34 52 28 50 18z', S1[0]) + st('M26 26l-7-7M74 26l7-7M50 10V2', O[0], 4);

/* pakala: broken */
D.pakala = sh(50, 42) + f('M8 44C12 22 32 12 50 12L44 30L54 42L42 58L48 88C24 86 6 68 8 44z', '#fff', 'stroke="#8f7fa3" stroke-width="3" stroke-linejoin="round"') + f('M60 14C80 18 94 34 92 54C90 74 76 86 58 88L54 60L66 44L56 32z', '#efe9f5', 'stroke="#8f7fa3" stroke-width="3" stroke-linejoin="round"') + st('M20 44C22 32 32 25 41 24M66 26Q80 34 80 52', B[0], 4) + st('M38 77C28 74 21 65 20 56M66 76Q76 71 79 62', B[0], 4) + fr('M46 4l5-3 1 6zM74 92l8-2-3 6z', '#d9cfe3', 2);
D.pakalaPhone = rot(-8, 50, 50, box(25, 5, 50, 90, 8, INK) + box(30, 14, 40, 68, 2, '#8fd0ff', '#5fb1ee', 0.25) + st('M44 34L30 18M44 34L56 14M44 34L70 30M44 34L64 58M44 34L38 62M44 34L30 46M52 24L62 32M54 46L40 50M36 26L33 40M64 58L70 70M38 62L46 82', '#fff', 2.6) + c(50, 88, 3, '#fff'));
D.pakalaPencil = rot(-28, 30, 60, box(22, 40, 14, 9, 0, Y[0], Y[1]) + f('M22 46h14V80H22z', Y[0]) + f('M31 46h5V80h-5z', Y[1]) + fr('M22 80h14L29 95z', '#f6d7ae', 1) + fr('M26.500 89h5L29 95z', INK, 1) + fr('M22 44l4-9 3 6 3-8 4 11z', '#f6d7ae', 1)) + rot(24, 70, 40, box(63, 6, 14, 10, 4, '#ff8fa3', '#e87089') + box(63, 14, 14, 6, 0, STEEL[0], STEEL[1]) + f('M63 20h14V54H63z', Y[0]) + f('M72 20h5V54h-5z', Y[1]) + fr('M63 54l4 9 3-6 3 7 4-10z', '#f6d7ae', 1)) + st('M42 34l-6-6M50 30V20M34 44H26', R[0], 4);
D.pakalaTomo = sh(50, 44) + fr('M14 54H44L50 66L44 76L50 90H14z', '#fff3dc', 3) + fr('M58 90L54 76L60 64L56 56H84V90z', '#efdcb6', 3) + fr('M6 50L46 16L42 32L50 44L46 54H8z', R[0], 4) + fr('M58 22L95 58H62L54 46L60 36z', R[1], 4) + box(22, 64, 14, 26, 2, WOOD[1]) + box(66, 64, 12, 12, 2, '#8fd0ff') + fr('M46 90l8-7 7 7zM86 92l5-7 6 7z', '#c9b48c', 2);

/* nasa: strange, silly */
const swirl = (x: number, y: number) => c(x, y, 9, '#fff') + st(`M${x} ${y}c2-3 5 0 3 3s-7 2-7-2 4-7 8-5`, INK, 2.2);
D.nasa = ball(50, 52, 41, Y[0], Y[1]) + swirl(35, 42) + swirl(65, 42) + st('M28 66q5-6 10 0t11 0 11 0 11 0', INK, 4) + turn(50, 14, 11, 4, 200, 470, P[0]);
D.nasaTomo = sh(50, 34, 94) + st('M36 66V88M36 88l-10 4M36 88l0 5M36 88l9 4M64 66V88M64 88l-9 4M64 88l0 5M64 88l10 4', O[0], 5) + g(14, -2, 0.72, noSh(D.tomo));
D.nasaFish = sh(48, 24) + st('M40 66V84l-7 5M56 66V84l-7 5', O[0], 6) + g(4, 4, 0.92, noSh(D.kala)) + box(28, 20, 26, 5, 2, INK) + box(32, 3, 18, 18, 2, INK) + box(32, 14, 18, 5, 0, R[0]);
D.nasaCow = box(4, 4, 92, 12, 3, WOOD[0], WOOD[1], 0.14) + `<g transform="translate(8 95) scale(.86 -.86)">${noSh(D.cow)}</g>`;

/* moli: dead */
D.moli = sh(50, 40) + f('M22 90V40C22 14 78 14 78 40V90z', '#b9b3c6') + f('M62 23C72 26 78 32 78 40V90H64V40C64 32 64 28 62 23z', '#958ea6') + st('M50 36V66M39 46H61', '#6d6780', 6) + f('M8 92Q14 80 26 84Q38 78 50 85Q62 78 74 84Q88 80 92 92z', '#5cc46d') + st('M84 84V66', G[1], 3) + c(84, 62, 6, '#ff8fb0') + c(84, 62, 2.4, Y[0]);
D.moliFlower = sh(50, 28) + f('M32 64H68L63 91H37z', '#cc6544') + f('M56 64H68L63 91H54z', '#a84a30') + box(28, 58, 44, 10, 3, '#e07a56', '#cc6544') + st('M50 58C50 30 58 16 74 18Q84 22 82 36', '#8b8a4a', 5) + el(82, 44, 5, 9, '#a5824e') + el(75, 43, 4, 8, '#8d6c3c', 28) + el(89, 43, 4, 8, '#b8935c', -28) + c(82, 36, 5, '#6b4f2a') + st('M50 48Q36 40 30 52', '#8b8a4a', 4) + el(29, 55, 4, 8, '#a5824e', 20) + el(20, 90, 7, 3, '#a5824e') + el(84, 90, 6, 3, '#8d6c3c');
D.moliBone = fr('M8 50C12 34 26 32 32 50C26 68 12 66 8 50z', '#e4deee', 3) + c(18, 46, 3.5, INK) + st('M32 50H78', '#b5adc6', 6) + st('M42 34V66M52 37V63M62 40V60M71 43V57', '#b5adc6', 5) + fr('M78 50L94 34L90 50L94 66z', '#cfc7dc', 3);
D.moliSkull = f('M50 8C26 8 12 24 12 46C12 58 18 66 28 70V84a6 6 0 0 0 6 6H66a6 6 0 0 0 6-6V70C82 66 88 58 88 46C88 24 74 8 50 8z', '#f6f3f9', 'stroke="#8f7fa3" stroke-width="3.5"') + f('M66 12C80 18 88 30 88 46C88 58 82 66 72 70V84a6 6 0 0 1-6 6H60V68C74 60 78 34 66 12z', '#e2dce9') + el(34, 47, 10, 11, INK) + el(66, 47, 10, 11, INK) + fr('M50 58l5 9H45z', INK, 2) + st('M42 76V88M50 76V88M58 76V88', '#8f7fa3', 3);

Object.assign(VAR, {
  pilin: ['pilin', 'pilinHeart', 'pilinTouch', 'pilinTear'],
  olin: ['olin', 'olinPair', 'olinChild', 'olinPet'],
  musi: ['musi', 'musiCat', 'musiCards', 'musiKite'],
  wawa: ['wawa', 'wawaLift', 'wawaBolt', 'wawaTruck'],
  utala: ['utala', 'utalaBox', 'utalaCats', 'utalaArms'],
  pakala: ['pakala', 'pakalaPhone', 'pakalaPencil', 'pakalaTomo'],
  nasa: ['nasa', 'nasaFish', 'nasaTomo', 'nasaCow'],
  moli: ['moli', 'moliFlower', 'moliBone', 'moliSkull'],
});
for (const k of ['pilin', 'olin', 'musi', 'wawa', 'utala', 'pakala', 'nasa', 'moli']) Object.assign(ALT, own(...VAR[k]));
// One plain picture each in a sentence, with no one in it.
Object.assign(SENT_ALT, own('pilin', 'olin', 'musi', 'wawa', 'utala', 'pakala', 'nasa', 'moli'));
