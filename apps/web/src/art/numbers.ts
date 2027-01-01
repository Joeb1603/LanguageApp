/* eslint-disable */
/* Numbers: wan, tu, mute, ale, nanpa and en, and how a sentence shows that many of a thing. */
import type { Count } from '@toki/core';
import { ball, every, one, sh } from './kit';
import { ALT, SENT_ALT } from './alts';
import { D, HP, VAR } from './pictures';

const INK = '#2a1636';
const RED = ['#ff5a5f', '#d63f48'], BLUE = ['#3aa0ff', '#1f78d6'], YEL = ['#ffc93c', '#e3a417'], GRN = ['#3cb371', '#2a9157'];
const g = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const box = (x: number, y: number, w: number, h: number, r: number, a: string, d: string, k = 0.26) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/><path d="M${x + w * (1 - k)} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + w * (1 - k)}z" fill="${d}"/>`;
const txt = (x: number, y: number, s: number, t: string, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="Fredoka,sans-serif" font-weight="700" fill="${c}">${t}</text>`;

/** How wide a picture of that many is, next to a picture of one. */
export const COUNT_W: Record<Count, number> = { wan: 1, tu: 1.5, mute: 1.6, ale: 1.7 };
/**
 * That many of a picture, in one: a 1 beside it, or two of it. Many is a crowd with no end to it. All is the same crowd with a ring round
 * every one, and 100%: the ring alone said a group (Joe, 2027-01-01: "I can't tell what ale means").
 */
export function counted(body: string, n: Count): string {
  if (n === 'tu') return g(-2, 24, 0.76, body) + g(76, 24, 0.76, body);
  const rows = (x: number, y: number, k: number, dx: number, m = 3) => Array.from({ length: m }, (_, i) => g(x + i * dx, y, k, body)).join('');
  // Enough that nobody counts them (Joe chose ×99+ over ×10, which read as exactly ten).
  if (n === 'mute') return rows(20, 0, 0.32, 44) + rows(0, 32, 0.34, 42, 4) + rows(20, 66, 0.34, 44);
  if (n === 'ale')
    return `<rect x="4" y="4" width="162" height="92" rx="38" fill="#fff" stroke="${GRN[0]}" stroke-width="6"/>` + rows(36, 9, 0.32, 34) + rows(29, 38, 0.34, 39) + every(85, 84, 22);
  // One of a thing looks like the thing by itself, so nothing said wan (Joe, 2026-12-31, of "jan wan li jo e kili mute":
  // "Where is the wan in the bottom picture"). A 1 goes beside it, where a colour's splash goes.
  return g(-9, 16, 0.84, body) + one(83, 36, 44);
}

/*
 * Each number's card is a collage (Joe, 2026-12-23: any picture that may be unclear is a few similar ones together): one
 * red ball could be "ball" or "red", and only being one is common to a ball, a cake's candle, a die and a star.
 */
const star = (x: number, y: number, k: number, c = YEL) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-10L3-3.4 10.2-2.7 4.7 2.1 6.3 9.2 0 5.5-6.3 9.2-4.7 2.1-10.2-2.7-3-3.4z" fill="${c[0]}" stroke="${c[0]}" stroke-width="2.5" stroke-linejoin="round"/>`;
const cube = (x: number, y: number, w: number) => box(x, y, w, w, w * 0.16, GRN[0], GRN[1]);

/*
 * wan, tu: that many balls, dots on a die, stars, and candles on a cake or fingers. One finger up "looks like it's pointing"
 * (Joe, 2027-01-01), however it's drawn; two can't be taken for that.
 */
const HAND2 =
  '<path d="M36 50L29 17M52 50L60 16" stroke="#f2b38a" stroke-width="12" stroke-linecap="round"/><path d="M25.5 19a3 3.5 0 0 1 5.5-1.3l.6 2.6-5.5 1.3zM57.5 17.6a3 3.5 0 0 1 5.7 1.2l-.7 2.8-5.6-1.3z" fill="#ffdcc4"/>' +
  '<path d="M28 50Q28 44 34 44H58Q66 44 66 52V62A18 18 0 0 1 48 80H46A18 18 0 0 1 28 62z" fill="#f2b38a"/><path d="M56 44H58Q66 44 66 52V62A18 18 0 0 1 48 80C58 74 60 60 56 44z" fill="#dd9468"/>' +
  '<path d="M30 60Q42 50 54 57" stroke="#dd9468" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M57 46v11M66 50" stroke="#c98158" stroke-width="1.8" stroke-linecap="round"/>' +
  box(30, 78, 34, 16, 4, RED[0], RED[1]);
const die = (dots: number[][]) => sh(50, 34) + box(16, 20, 68, 70, 14, BLUE[0], BLUE[1], 0.2) + dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"/>`).join('');
D.wan = sh(50, 24, 80) + ball(50, 50, 28, RED[0], RED[1]);
D.wanCake =
  sh(50, 42, 93) + box(13, 50, 74, 42, 8, '#a0673f', '#8a5a3b', 0.24) + '<path d="M13 68V58a8 8 0 0 1 8-8H79a8 8 0 0 1 8 8V68a6.2 6.2 0 0 1-12.3 0a6.2 6.2 0 0 1-12.4 0a6.2 6.2 0 0 1-12.3 0a6.2 6.2 0 0 1-12.3 0a6.2 6.2 0 0 1-12.4 0a6.2 6.2 0 0 1-12.3 0z" fill="#ff9ec3"/>' +
  box(44.5, 25, 11, 27, 2.5, BLUE[0], BLUE[1], 0.3) + '<path d="M50 3Q60 13 57.500 18.500A7.600 7.600 0 0 1 42.500 18.500Q40 13 50 3z" fill="#ff9f1c"/><path d="M50 11Q54.500 16 53 19A3.300 3.300 0 0 1 47 19Q45.500 16 50 11z" fill="#ffe27a"/>';
D.wanDie = die([[46, 55]]);
D.tu = sh(27, 17, 74) + sh(73, 17, 74) + ball(27, 50, 21, RED[0], RED[1]) + ball(73, 50, 21, RED[0], RED[1]);
D.tuHand = g(3, 0, 1, HAND2);
D.tuDie = die([[32, 38], [60, 72]]);

D.wanStar = star(50, 50, 3.4);
D.wanCube = sh(50, 28, 80) + cube(24, 28, 52);
D.tuStar = star(27, 50, 2.1) + star(73, 50, 2.1);
D.tuCube = sh(27, 18, 74) + sh(73, 18, 74) + cube(8, 34, 38) + cube(54, 34, 38);

/* mute: Joe's picks, with stars and tally marks */
D.mute = D.muteBalls = HP.mute;
D.muteStars = [[20, 16], [50, 12], [80, 18], [12, 44], [38, 40], [64, 42], [90, 46], [22, 70], [50, 68], [78, 72], [36, 92], [66, 93]].map(([x, y]) => star(x, y, 0.95)).join('');
D.muteTally = [[8, 12], [54, 12], [8, 56], [54, 56]].map(([x, y]) => `<path d="${[0, 10, 20, 30].map((d) => `M${x + 4 + d} ${y}v32`).join('')}M${x - 1} ${y + 26}L${x + 39} ${y + 6}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('');

/*
 * ale: all of them. Nothing alone shows that none is missing, so beside a full one there's the same thing with some missing,
 * small and faded, as suli and lili have (Joe, 2027-01-01: "I can't tell what ale means", of rings and trays of things).
 */
const COL = [RED, BLUE, YEL, GRN];
const dots = (r: number) => [[36, 24], [64, 24], [22, 47], [50, 47], [78, 47]].map(([x, y], i) => ball(x, y, r, COL[i % 4][0], COL[i % 4][1])).join('');
D.ale = `<circle cx="50" cy="48" r="43" fill="#fff" stroke="${GRN[0]}" stroke-width="7"/>` + dots(10) + every(50, 79, 24);
D.aleRing = D.ale;
/**
 * All of it, and beside it the same with some missing, small and faded under a "not this" sign. An arrow from one to the other
 * read as the first turning into the second (Joe, 2027-01-01: "a faded circle with line through over them to show it's not those").
 */
const notThis = `<g data-not="" opacity=".75"><circle cx="24" cy="25" r="20.5" fill="none" stroke="${RED[1]}" stroke-width="4.5"/><path d="M9.500 10.500L38.500 39.500" stroke="${RED[1]}" stroke-width="4.5"/></g>`;
const butNot = (some: string, all: string) => `<g opacity=".5">${g(7, 8, 0.34, some)}</g>` + notThis + g(33, 33, 0.66, all);
const tray = (n: number) =>
  box(2, 18, 96, 70, 10, '#a0673f', '#8a5a3b', 0.08) +
  [0, 1, 2, 3, 4, 5].map((i) => { const [x, y] = [22 + (i % 3) * 28, 37 + Math.floor(i / 3) * 32]; return `<circle cx="${x}" cy="${y}" r="13" fill="#5a3619"/>` + ([1, 3, 5, 0, 2, 4].indexOf(i) < n ? ball(x, y - 2, 12, YEL[0], YEL[1]) : ''); }).join('');
D.aleTray = butNot(tray(3), tray(6));
const pie = (cut: boolean) => {
  const p = ball(50, 50, 46, '#d98a3d', '#b96f2b') + ball(50, 50, 38, YEL[0], YEL[1]) + [[38, 30], [66, 36], [30, 56], [54, 54], [68, 66], [42, 74]].map(([x, y]) => ball(x, y, 7, RED[0], RED[1])).join('');
  return cut ? `<g><path d="M50 50L50 4A46 46 0 1 0 96 50z" fill="#d98a3d"/><path d="M50 50V12A38 38 0 1 0 88 50z" fill="${YEL[0]}"/>${[[38, 30], [30, 56], [54, 62], [68, 66], [42, 74]].map(([x, y]) => ball(x, y, 7, RED[0], RED[1])).join('')}</g>` : p;
};
D.alePizza = butNot(pie(true), pie(false));
D.aleTicks =
  box(12, 6, 76, 88, 7, '#fff', '#e9e2f0', 0.08) + `<rect x="12" y="6" width="76" height="88" rx="7" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
  [22, 41, 60, 79].map((y) => `<rect x="21" y="${y - 7}" width="14" height="14" rx="3" fill="${GRN[0]}"/><path d="M24.5 ${y}l3 3.2 5-6.2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 ${y}H76" stroke="#b9b1c4" stroke-width="5" stroke-linecap="round"/>`).join('');

/* nanpa: numbers you see every day, so it doesn't feel like maths (Joe, 2026-12-23); with wan or tu, a medal for that place */
D.nanpa = D.nanpaNum = HP.nanpa;
D.nanpa456 = txt(50, 67, 50, '456');
D.shirt7 =
  `<path d="M34 12L10 24 4 48l16 5 4-9v46h52V44l4 9 16-5-6-24-24-12q-16 12-32 0z" fill="${RED[0]}"/><path d="M66 12L90 24 96 48l-16 5-4-9v46H64q6-40 2-78z" fill="${RED[1]}"/>` + txt(49, 74, 44, '7', '#fff');
const rect = (x: number, y: number, w: number, h: number, r: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
D.door24 =
  sh(50, 46, 94) + rect(14, 2, 72, 88, 5, '#fff') + '<rect x="14" y="2" width="72" height="88" rx="5" fill="none" stroke="#d8cfe2" stroke-width="2"/>' + box(21, 9, 58, 81, 2, BLUE[0], BLUE[1], 0.1) +
  txt(47, 42, 32, '24', '#fff') + rect(35, 51, 24, 6, 3, YEL[0]) + rect(29, 65, 15, 19, 2, BLUE[1]) + rect(50, 65, 15, 19, 2, BLUE[1]) + `<circle cx="68" cy="57" r="4" fill="${YEL[0]}"/>` + rect(8, 87, 84, 7, 2.5, '#b9b1c4');
const pips = (at: number[][]) => at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#fff"/>`).join('');
D.dice =
  sh(34, 25, 93) + `<g transform="rotate(-8 32 64)">${box(8, 42, 46, 46, 9, RED[0], RED[1], 0.2)}${pips([[20, 54], [42, 54], [31, 65], [20, 76], [42, 76]])}</g>` +
  `<g transform="rotate(12 72 34)">${box(53, 14, 38, 38, 8, BLUE[0], BLUE[1], 0.2)}${pips([[63, 24], [72, 33], [81, 42]])}</g>`;
const medal = (t: string, a: string, d: string, e: string) =>
  `<path d="M24 4H44L58 42H40z" fill="${BLUE[1]}"/><path d="M76 4H56L42 42H60z" fill="${BLUE[0]}"/>` + ball(50, 64, 30, a, d) + `<circle cx="50" cy="64" r="22" fill="none" stroke="${e}" stroke-width="3"/>` + txt(50, 76, 34, t);
D['nanpa-wan'] = medal('1', '#ffc93c', '#f4b400', '#d99a12');
D['nanpa-tu'] = medal('2', '#d5dae4', '#b3bac8', '#8d95a6');

/*
 * en: one thing and another, twice over (Joe's picks, 2026-12-23; art/more.ts). Beside tu, which two things also are,
 * and in a sentence, it's only a plus.
 */
const plus = (r: number, w: number, c = '#d63f48') => `<path d="M50 ${50 - r}V${50 + r}M${50 - r} 50H${50 + r}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
D.en = plus(30, 15);
D.enKey = sh(50, 38, 93) + box(12, 10, 76, 80, 16, '#ff9f1c', '#e8820a', 0.14) + plus(20, 11, '#fff');

VAR.wan = ['wanBall', 'wanCake', 'wanDie', 'wanStar'];
VAR.tu = ['tuBalls', 'tuHand', 'tuDie', 'tuStar'];
VAR.mute = ['muteBalls', 'muteStars', 'ball99', 'muteTally'];
VAR.ale = ['aleRing', 'aleTicks', 'aleTray', 'alePizza'];
VAR.en = ['enPlus', 'enPets'];
VAR.nanpa = ['nanpaNum', 'door24', 'shirt7', 'dice'];
D.wanBall = D.wan;
D.tuBalls = D.tu;
D.aleDots = D.aleRing.replace('r="43" fill="#fff"', 'r="43" fill="#eafaf0"');
const own = (...ks: string[]) => Object.fromEntries(ks.map((k) => [k, [k]]));
Object.assign(ALT, {
  // Each word as one picture, then each picture of its collage: the first of them has another to swap to.
  wan: ['wan', 'wanCube'], tu: ['tu', 'tuCube'], ale: ['ale', 'aleTicks'], nanpa: ['nanpa', 'nanpa456'], en: ['en', 'enKey'], enPlus: ['enPlus', 'enKey'], enPets: ['enPets', 'en'],
  wanBall: ['wanBall', 'wanCube'], tuBalls: ['tuBalls', 'tuCube'], muteBalls: ['muteBalls', 'manydots'], aleRing: ['aleRing', 'aleDots'], nanpaNum: ['nanpaNum', 'nanpa456'],
  muteStars: ['muteStars', 'stack'],
  ...own('wanCake', 'wanDie', 'wanStar', 'tuHand', 'tuDie', 'tuStar', 'ball99', 'muteTally', 'aleTicks', 'aleTray', 'alePizza', 'door24', 'shirt7', 'dice'),
});
// Word by word under a scene, a cube or a hand would be one more thing.
Object.assign(SENT_ALT, own('wan', 'tu', 'mute', 'ale', 'nanpa', 'en'));
