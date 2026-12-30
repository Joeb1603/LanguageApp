/* eslint-disable */
/* Animals, their sounds, and the body: kala, pipi, akesi, mu, kalama, kute, uta, lawa, noka and sijelo. */
import { ball, oval, sh, sleeve } from './kit';
import { ALT, NOT_FOR, SENT_ALT } from './alts';
import './more';
import { B, G, INK, O, P, R, S1, S2, S3, Y, box, bub, c, el, eye, f, fade, fr, g, head, noSh, own, st, waves, who } from './pen';
import { D, VAR } from './pictures';

/* kala: fish, and what else swims */
const bubbles = c(8, 30, 3, 'none', 'stroke="#8accff" stroke-width="2.5"') + c(14, 18, 4.5, 'none', 'stroke="#8accff" stroke-width="2.5"');
D.kala =
  fr('M70 52L93 30Q87 52 93 76z', O[1], 4) + fr('M40 26Q56 10 70 32z', O[1], 3) + fr('M44 78Q54 92 62 76z', O[1], 3) +
  f('M8 54C18 30 44 20 62 32C70 38 75 46 77 53C75 62 70 70 62 76C44 88 18 78 8 54z', O[0]) + f('M62 32C70 38 75 46 77 53C75 62 70 70 62 76C50 84 36 83 25 76C50 78 66 60 62 32z', O[1]) +
  st('M34 34Q43 54 34 74', '#fff6d6', 5) + st('M53 32Q61 54 53 76', '#fff6d6', 5) + fr('M42 56Q54 52 56 62Q48 68 42 60z', '#ffc93c', 2) + eye(22, 47, 4) + st('M10 58q5 3 9 0', INK, 2.2) + bubbles;
D.kalaBlue =
  fr('M72 50L94 34L89 51L94 68z', B[1], 3) + fr('M36 34L52 20L64 34z', B[1], 3) + fr('M42 66L52 79L60 66z', B[1], 3) +
  f('M6 50Q30 26 56 32Q70 36 78 50Q70 64 56 68Q30 74 6 50z', B[0]) + f('M8 52Q40 62 78 50Q70 64 56 68Q30 74 8 52z', '#d5efff') + st('M31 38Q37 50 31 62', B[1], 3) +
  st('M43 42q4 4 0 8M53 42q4 4 0 8M63 44q3 3 0 6', B[1], 2.4) + eye(20, 45, 3.6);
D.shark =
  fr('M46 34L58 10L68 38z', '#7a8798', 3) + fr('M78 52L96 28L90 54L95 76L78 58z', '#7a8798', 3) + fr('M42 66L36 86L58 68z', '#5f6b7b', 3) +
  f('M4 50C20 34 46 30 66 38C74 42 80 48 84 54C78 64 62 70 42 70C28 70 14 66 10 58L18 56z', '#93a1b3') + f('M18 56C40 62 62 62 84 54C78 64 62 70 42 70C28 70 14 66 10 58z', '#eef3f8') +
  st('M38 46v9M43 45v10M48 45v10', '#5f6b7b', 2.4) + eye(21, 46, 2.8) + st('M12 58l4 3 4-3 4 3 4-3', INK, 1.8);
D.puffer =
  fr('M80 52L95 40V66z', Y[1], 3) + Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return st(`M${(48 + 30 * Math.cos(a)).toFixed(1)} ${(52 + 30 * Math.sin(a)).toFixed(1)}L${(48 + 39 * Math.cos(a)).toFixed(1)} ${(52 + 39 * Math.sin(a)).toFixed(1)}`, Y[1], 5); }).join('') +
  ball(48, 52, 33, Y[0], Y[1]) + f('M19 62Q48 74 77 62A33 33 0 0 1 19 62z', '#fff6d6') + c(33, 44, 6.5, '#fff') + c(58, 44, 6.5, '#fff') + c(33, 44, 3.4, INK) + c(58, 44, 3.4, INK) + el(45.5, 57, 5, 3.6, '#c46a08') + el(45.5, 57, 2.4, 1.6, INK);

/* pipi: insects and the like */
const legs = (y: number[], x1: number, x2: number, col = INK) => st(y.map((v, i) => `M50 ${v}L${x1} ${v + (i - 1) * 5}L${x1 - 7} ${v + (i - 1) * 14 + 3}M50 ${v}L${x2} ${v + (i - 1) * 5}L${x2 + 7} ${v + (i - 1) * 14 + 3}`).join(''), col, 4);
D.pipi =
  legs([46, 58, 70], 20, 80) + st('M42 22Q38 10 30 8M58 22Q62 10 70 8', INK, 3.5) + ball(50, 28, 14, '#4a3658', INK) + c(44, 23, 3.2, '#fff') + c(56, 23, 3.2, '#fff') +
  ball(50, 60, 31, R[0], R[1]) + st('M50 30V91', INK, 4) + c(36, 48, 5.5, INK) + c(33, 67, 5.5, INK) + c(42, 80, 4, INK) + c(64, 48, 5.5, INK) + c(67, 67, 5.5, INK) + c(58, 80, 4, INK) + f('M27 41Q50 26 73 41Q50 34 27 41z', INK);
D.bee =
  el(48, 26, 13, 20, '#cfeaff', -24) + el(66, 27, 12, 18, '#a9d6f5', 18) + fr('M88 58l8 3-8 4z', INK, 2) + el(56, 60, 33, 23, Y[0]) + f('M44 38.5h11v43h-11zM64 38.2h10v43h-10z', INK) + f('M56 83A33 23 0 0 0 89 60Q74 76 40 80Q48 83 56 83z', Y[1], 'opacity=".55"') +
  ball(24, 56, 15, '#4a3658', INK) + st('M18 43Q14 32 7 31M27 42Q26 30 19 24', INK, 3.2) + c(19, 54, 4, '#fff') + c(18, 54.5, 2, INK) + st('M17 63q4 3 8 0', '#fff', 2) + st('M44 82l-3 8M56 83v8M68 81l3 8', INK, 3.2);
D.ant =
  st('M46 58L36 76L26 82M50 60V80L44 90M54 58L66 76L76 84M47 52L38 40L27 34M53 52L62 40L70 30', '#7a2f1c', 3.6) + oval(76, 56, 18, 14, '#a8452a', '#7a2f1c') + oval(50, 55, 11, 8.5, '#a8452a', '#7a2f1c') + ball(25, 53, 13.5, '#a8452a', '#7a2f1c') +
  st('M19 42Q16 28 7 27M27 40Q28 25 20 19', '#7a2f1c', 3.2) + c(21, 51, 3.8, '#fff') + c(20, 51.5, 1.9, INK) + st('M14 59q4 3 8 1', INK, 2);
D.spider =
  st('M50 4V34', '#a99ab8', 2.4) + st('M40 48L22 32L10 42M38 55L18 50L6 62M38 62L20 68L12 84M42 68L30 82L28 94M60 48L78 32L90 42M62 55L82 50L94 62M62 62L80 68L88 84M58 68L70 82L72 94', INK, 3.6) +
  ball(50, 48, 18, '#8f7fa3', '#6f5f84') + ball(50, 66, 13, '#8f7fa3', '#6f5f84') + c(44.5, 65, 4.6, '#fff') + c(55.5, 65, 4.6, '#fff') + c(45, 66, 2.2, INK) + c(55, 66, 2.2, INK) + st('M46 73q4 2.5 8 0', INK, 1.8);

/* akesi: lizards, turtles, frogs, snakes */
D.akesi =
  sh(46, 36) + st('M66 70Q90 74 92 56Q93 42 80 42Q72 43 74 51', G[1], 8) + st('M36 72L30 84L20 88M58 74L66 85L76 88', G[1], 7.5) +
  f('M24 50C36 48 50 54 62 62C72 68 74 76 64 78C50 81 34 80 28 72C24 66 22 58 24 50z', G[0]) + f('M62 62C72 68 74 76 64 78C50 81 38 80 30 74C46 76 58 72 62 62z', G[1]) +
  fr('M34 50l5-7 3 10zM44 54l6-6 2 10zM54 59l7-5 0 10z', Y[0], 2) + f('M6 44C6 32 18 26 30 28C40 30 44 40 38 48C34 56 20 58 12 54C8 52 6 48 6 44z', G[0]) + st('M8 49Q20 53 32 48', INK, 2.2) + c(27, 36, 6.4, '#fff6d6') + c(26, 36, 3.2, INK) + c(11, 41, 1.5, INK) +
  st('M38 74L42 86L36 91M54 76L52 87L58 91', G[0], 7) + c(36, 62, 2.6, '#c9efd8') + c(46, 68, 2.6, '#c9efd8') + c(56, 71, 2.2, '#c9efd8');
D.turtle =
  sh(50, 40) + fr('M84 72L96 76L84 80z', G[0], 3) + f('M20 70h16v14a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6zM62 70h16v14a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z', G[1]) + st('M26 68Q14 64 14 50', G[0], 13) + c(16, 46, 11, G[0]) + eye(12, 44, 2.7) + st('M7 51q4 2 8 0', INK, 1.9) +
  f('M22 74C22 44 38 30 55 30S88 44 88 74z', '#8a5a3b') + f('M60 30.4C78 33 88 48 88 74H70C74 58 72 40 60 30.4z', '#6b4226') + fr('M55 38L68 48L63 62H47L42 48z', '#c4874f', 2) + st('M42 48L31 46M47 62L42 73M63 62L69 73M68 48L79 47', '#c4874f', 3.4) + box(19, 71, 72, 8, 4, '#e0b27a', '#c4874f');
D.frog =
  sh(50, 38) + el(22, 76, 16, 13, G[1], -20) + el(78, 76, 16, 13, G[1], 20) + oval(50, 66, 31, 25, G[0], G[1]) + el(50, 74, 19, 15, '#dff5c8') + c(33, 32, 12, G[0]) + c(67, 32, 12, G[1]) + oval(50, 45, 33, 19, G[0], G[1]) +
  c(33, 31, 8, '#fff') + c(67, 31, 8, '#fff') + c(33, 32, 4, INK) + c(67, 32, 4, INK) + st('M28 50Q50 62 72 50', INK, 2.8) + st('M20 89h16M64 89h16', G[0], 6) + el(26, 52, 3.4, 2, '#ff9aa2') + el(74, 52, 3.4, 2, '#ff9aa2');
D.snake =
  sh(52, 40) + st('M18 84H74Q90 84 90 72T74 61H36Q24 61 24 50T36 38H50', '#8e5bd0', 14) + st('M24 84H74Q90 84 90 72T74 61H36Q24 61 24 50T36 38H50', '#ffc93c', 4, 'stroke-dasharray="1 12"') +
  f('M44 26C54 18 72 20 78 30C82 38 74 46 62 47C54 48 44 46 42 40z', '#8e5bd0') + f('M50 45Q66 46 79 35Q78 46 62 47.5Q55 48 50 45z', '#6f3fb3') + c(62, 30, 4.6, '#fff') + c(63, 30, 2.4, INK) + st('M79 37l8 2 6-4M87 39l6 4', R[0], 2.8);

/* mu: an animal's sound. In a sentence, a bubble with a paw in it: the animal is already there. */
const PAW = (x: number, y: number, k: number, col: string) => g(x, y, k, el(0, 7, 11, 9, col) + el(-13, -4, 4.6, 6.4, col, -22) + el(-5, -11, 4.8, 7, col, -6) + el(5, -11, 4.8, 7, col, 6) + el(13, -4, 4.6, 6.4, col, 22));
const flip = (b: string) => `<g transform="matrix(-1 0 0 1 100 0)">${b}</g>`;
D.muDog = g(-4, 14, 0.8, flip(noSh(D.dog))) + waves(80, 34, 0.8, '#ff9f1c');
D.muCow = g(0, 14, 0.8, flip(noSh(D.cow))) + waves(82, 36, 0.8, '#ff9f1c');
D.muBird = g(-2, 14, 0.8, flip(noSh(D.chicken))) + waves(80, 34, 0.8, '#ff9f1c');
D.muFrog = g(0, 18, 0.74, noSh(D.frog)) + waves(80, 42, 0.8, '#ff9f1c');
D.mu = bub(6, 12, 64, 58, 24, '#fff', INK, PAW(38, 43, 1.25, '#ff9f1c')) + waves(79, 40, 0.9, '#ff9f1c');

/* kute: an ear, and someone listening */
const EAR = (a: string[]) =>
  f('M52 10C30 10 20 28 22 46C23 58 32 62 33 74C34 86 44 94 54 90C64 86 62 76 66 68C70 60 82 52 82 36C82 20 70 10 52 10z', a[0]) + f('M52 10C70 10 82 20 82 36C82 52 70 60 66 68C62 76 64 86 54 90C50 91.5 47 91.5 44 90C56 86 54 74 60 64C66 54 72 48 72 34C72 22 64 12 52 10z', a[1]) +
  st('M36 46C32 28 44 22 54 23C66 24 70 36 64 46C60 53 54 54 53 62', a[1], 5) + st('M46 44Q52 38 56 44T48 58', a[1], 5);
D.kute = g(-13, 0, 1, EAR(S1)) + waves(78, 46, 0.95).replace('<g transform="translate(78 46) scale(0.95)">', '<g transform="translate(96 46) scale(-0.95 0.95)">');
D.kuteHand = sh(46, 27, 93) + g(-4, 0, 1, who(G, S2)) + sleeve('M68 78L82 62L70 44', G[0], G[1], 9) + fr('M60 28Q74 26 74 38Q72 46 63 45', S2[0], 3) + st('M62 32Q68 31 68 37', S2[1], 2.4) + waves(97, 34, 0.5).replace('scale(0.5)', 'scale(-0.62 0.62)');
D.headphones = sh(50, 27, 93) + who(P, S1, '#8a4a22', 1) + st('M31 34C30 8 70 8 69 34', INK, 5.5) + box(25, 27, 11, 18, 5, R[0], R[1]) + box(64, 27, 11, 18, 5, R[0], R[1]) + g(82, 30, 0.8, el(0, 0, 5.5, 4.2, B[0], -20) + st('M5 -1V-22L12 -17', B[0], 3)) + g(12, 46, 0.7, el(0, 0, 5.5, 4.2, B[0], -20) + st('M5 -1V-22L12 -17', B[0], 3));

/* uta: a mouth */
D.uta = f('M6 46C18 34 34 24 42 24Q50 24 50 29Q50 24 58 24C66 24 82 34 94 46C82 70 66 80 50 80S18 70 6 46z', '#ff5a5f') + f('M58 24C66 24 82 34 94 46C82 70 66 80 50 80C70 74 80 60 80 46C74 36 66 28 58 24z', '#d63f48') +
  f('M14 46Q32 39 50 42Q68 39 86 46Q70 66 50 66T14 46z', '#7a2230') + f('M20 44.700Q34 40 50 42Q66 40 80 44.700Q66 53 50 53T20 44.700z', '#fff') + f('M32 60Q50 52 68 60Q60 66 50 66T32 60z', '#ff8a8d');
D.utaOpen = f('M12 34Q50 20 88 34Q92 84 50 88Q8 84 12 34z', '#ff5a5f') + f('M70 28Q80 30 88 34Q92 84 50 88Q80 78 80 44Q78 34 70 28z', '#d63f48') + f('M20 39Q50 29 80 39Q82 77 50 80Q18 77 20 39z', '#7a2230') + f('M21 39Q50 29 79 39L78 49Q50 42 22 49z', '#fff') + st('M36 35.500V45M50 34V43.500M64 35.500V45', '#d5cfdc', 1.6) + f('M28 68Q50 50 72 68Q64 80 50 80T28 68z', '#ff8a8d') + st('M50 62V78', '#e0575c', 2);
D.utaLips = f('M5 50C18 40 32 26 41 26Q50 26 50 31Q50 26 59 26C68 26 82 40 95 50C78 74 64 76 50 76S22 74 5 50z', '#ff6b8a') + f('M59 26C68 26 82 40 95 50C78 74 64 76 50 76C68 70 78 62 82 50C76 40 68 32 59 26z', '#d9486b') + st('M10 50Q30 46 42 49Q50 53 58 49Q70 46 90 50', '#8f2444', 3.4) + el(36, 63, 10, 3, '#ffb3c5', 6);
D.utaTongue = f('M10 34Q50 44 90 34Q86 66 50 66T10 34z', '#7a2230') + f('M14 36Q50 45 86 36L84 45Q50 53 16 45z', '#fff') + st('M10 34Q50 44 90 34', '#ff5a5f', 6) + f('M34 56Q50 48 66 56V76a16 16 0 0 1-32 0z', '#ff8a8d') + f('M54 51Q61 52 66 56V76a16 16 0 0 1-16 16Q60 86 58 70z', '#e0707a') + st('M50 58V76', '#d9565f', 2.4) + st('M14 38Q18 64 36 66M86 38Q82 64 64 66', '#ff5a5f', 6);

/* The body's parts: the part in colour, the rest faded. */
/** Someone standing, whole: head at (50, 15), feet at 92. */
const whole = (t: string[], tr: string[], s: string[], h = INK) =>
  st('M43 58V84', tr[0], 10) + st('M57 58V84', tr[1], 10) + st('M42 89.500h-4M58 89.500h4', INK, 6.5) + g(23.5, 1.5, 0.53, noSh(head(s, h))) + st('M38 36L27 47L24 58', t[0], 7.5) + st('M62 36L73 47L76 58', t[1], 7.5) + c(23.5, 61, 4.2, s[0]) + c(76.5, 61, 4.2, s[1]) +
  f('M40 28.500h20a7 7 0 0 1 7 7L64 60a3 3 0 0 1-3 3H39a3 3 0 0 1-3-3L33 35.500a7 7 0 0 1 7-7z', t[0]) + f('M56 28.500h4a7 7 0 0 1 7 7L64 60a3 3 0 0 1-3 3h-8Q61 50 56 28.500z', t[1]);
const manBody = whole(R, B, S1);
/* lawa: a head, and the one in charge */
const HEAD = noSh(head(S1));
D.lawa = fade(noSh(who(R, S1)), 0.28) + HEAD;
const CAT = D.soweli.indexOf('<path d="M32 32');
D.lawaCat = fade(noSh(D.soweli.slice(0, CAT)), 0.28) + D.soweli.slice(CAT);
D.lawaKing = sh(50, 27, 93) + g(0, 6, 0.95, noSh(who(P, S2, '#3b2416'))).replace('translate(0 6)', 'translate(2.5 8)') + fr('M33 24L29 5L41 13L50 2L59 13L71 5L67 24z', Y[0], 3) + fr('M59 13L71 5L67 24H57z', Y[1], 2) + c(50, 17, 2.8, R[0]) + c(40, 18.5, 2.2, B[0]) + c(60, 18.5, 2.2, B[0]);

D.lawaCaptain =
  sh(50, 27, 93) + g(2.5, 8, 0.95, noSh(who(['#2f4a78', '#22365a'], S3, INK))) + f('M28 27C26 14 38 6 50 6S74 14 72 27Q50 19 28 27z', '#fff') + f('M56 6.5C68 9 73 17 72 27Q66 24.5 60 23.5Q62 14 56 6.5z', '#d9d3e2') + fr('M29 27Q50 18 71 27L69 33Q50 25 31 33z', '#22365a', 2) + c(50, 19, 5, Y[0]) + c(50, 19, 2.3, Y[1]);
// Just the head, for a sentence: a faded body beside "mi" read as someone else.
D.lawaHead = g(-37.5, -10.5, 1.75, HEAD);

/* noka: a leg and its foot */
const LEG = (s: string[]) =>
  f('M30 6H62L58 44C58 56 60 64 60 72L84 80C92 83 93 92 84 92H40C35 92 34 88 35 82C37 66 33 58 32 44z', s[0]) + f('M50 6H62L58 44C58 56 60 64 60 72L84 80C92 83 93 92 84 92H70C60 84 50 82 48 70C47 58 52 48 50 6z', s[1]) + st('M40 45q7 4 13 0', s[1], 2.6) + st('M74 88v3M80 88.500v2.500M86 88v3', s[0], 1.6);
D.noka = sh(60, 30) + f('M27 4H65L63 24H29z', B[0]) + f('M52 4H65L63 24H52z', B[1]) + LEG(S1).replace(/M30 6H62/, 'M31 22H60').replace(/M50 6H62/, 'M50 22H60');
D.nokaJan = fade(manBody, 0.28) + st('M43 62V84', B[0], 10) + st('M57 62V84', B[1], 10) + st('M42 89.500h-4M58 89.500h4', INK, 6.5);
const FLAMINGO = D.flamingo.indexOf('<path d="M36 54');
D.nokaBird = fade(D.flamingo.slice(FLAMINGO), 0.28) + noSh(D.flamingo.slice(0, FLAMINGO)).split('stroke-width="3"').join('stroke-width="4.5"');

/* sijelo: a whole body, with one line round all of it */
const LINE = '#ffb400';
export const around = (b: string) => {
  const flat = b
    .replace(/ opacity="[^"]+"/g, '')
    .replace(/ stroke-width="([\d.]+)"/g, (_m, w) => ` stroke-width="${+w + 8}"`)
    .replace(/ stroke="#\w+"/g, ` stroke="${LINE}"`)
    .replace(/<(path|circle|ellipse|rect)((?:(?! stroke=)[^>])*)>/g, `<$1 stroke="${LINE}" stroke-width="8" stroke-linejoin="round"$2>`)
    .replace(/ fill="#\w+"/g, ` fill="${LINE}"`);
  return g(4, 3.5, 0.92, flat + b);
};
D.sijelo = around(manBody);
D.sijeloHer = around(whole(P, ['#5c6170', '#3f4350'], S3, '#1d0f28'));
D.sijeloCat = around(noSh(D.soweli));
// An X-ray: all of someone, from the inside.
D.sijeloXray =
  box(20, 3, 60, 94, 5, '#25405e', '#1c3249', 0.2) + c(50, 17, 9.5, '#eaf6ff') + f('M44 23h12v6h-12z', '#eaf6ff') + c(46.3, 17, 2.4, '#25405e') + c(53.7, 17, 2.4, '#25405e') + st('M47 26.5v2M50 26.5v2M53 26.5v2', '#25405e', 1.3) +
  st('M50 31V58', '#eaf6ff', 3.6) + st('M39 35H61M40 41Q50 37 60 41M41 47Q50 43 59 47M43 53Q50 49.5 57 53', '#eaf6ff', 2.8) + st('M38 35L31 47L29 60M62 35L69 47L71 60', '#eaf6ff', 3.4) + fr('M41 58Q50 62 59 58L57 65Q50 69 43 65z', '#eaf6ff', 2) +
  st('M44 66L42 78L42 90M56 66L58 78L58 90', '#eaf6ff', 3.8) + st('M41 91.5h-4M59 91.5h4', '#eaf6ff', 3.4);

Object.assign(VAR, {
  // Several animals making their sound, so it's the sound that's the same.
  mu: ['muDog', 'muCow', 'muBird', 'muFrog'],
  // A person's head, an animal's, and the one in charge, which is lawa too.
  lawa: ['lawa', 'lawaCat', 'lawaKing', 'lawaCaptain'],
  sijelo: ['sijelo', 'sijeloXray', 'sijeloHer', 'sijeloCat'],
  // Different kinds of each, so it isn't "a ladybird" (Joe, 2026-12-24).
  kala: ['kala', 'kalaBlue', 'shark', 'puffer'],
  pipi: ['pipi', 'bee', 'ant', 'spider'],
  akesi: ['akesi', 'turtle', 'frog', 'snake'],
  kute: ['kute', 'kuteHand', 'headphones'],
  uta: ['uta', 'utaOpen', 'utaLips', 'utaTongue'],
  noka: ['noka', 'nokaJan', 'nokaBird'],
});
Object.assign(ALT, {
  mu: ['mu'],
  lawa: ['lawa'],
  sijelo: ['sijelo'],
  ...own(...['kala', 'pipi', 'akesi', 'kute', 'uta', 'noka'].flatMap((k) => VAR[k])),
  ...own('muDog', 'muCow', 'muBird', 'muFrog', 'lawaCat', 'lawaKing', 'lawaCaptain', 'sijeloXray', 'sijeloHer', 'sijeloCat'),
});
Object.assign(SENT_ALT, {
  kala: ['kala', 'kalaBlue'], pipi: ['pipi', 'bee', 'ant'], akesi: ['akesi', 'frog'], // not the turtle, which walks about like a soweli
  // The rest of these show an animal or someone, who would be one more in the sentence.
  ...own('mu', 'kalama', 'kute', 'uta', 'noka', 'sijelo'), lawa: ['lawaHead'],
});
NOT_FOR.jan.push('kuteHand', 'headphones', 'nokaJan', 'nokaBird');
Object.assign(NOT_FOR, {
  kala: ['fish'], pipi: ['butterfly', 'beeLoud'],
  kalama: ['headphones', 'phoneCall'],
  // Anyone shown has a head and a body.
  lawa: [...NOT_FOR.jan, 'headBrain', 'sona'], sijelo: NOT_FOR.jan,
  noka: ['trail'],
});
NOT_FOR.waso.push('nokaBird');
