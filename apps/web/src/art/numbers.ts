/* eslint-disable */
/* Numbers: wan, tu, mute, ale, nanpa and en, and how a sentence shows that many of a thing. */
import type { Count } from '@toki/core';
import { ball, point, sh } from './kit';
import { ALT } from './alts';
import { D, HP } from './pictures';

const INK = '#2a1636';
const RED = ['#ff5a5f', '#d63f48'], BLUE = ['#3aa0ff', '#1f78d6'], YEL = ['#ffc93c', '#e3a417'], GRN = ['#3cb371', '#2a9157'];
const g = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const box = (x: number, y: number, w: number, h: number, r: number, a: string, d: string, k = 0.26) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/><path d="M${x + w * (1 - k)} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + w * (1 - k)}z" fill="${d}"/>`;
const txt = (x: number, y: number, s: number, t: string, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="Fredoka,sans-serif" font-weight="700" fill="${c}">${t}</text>`;

/** How wide a picture of that many is, next to a picture of one. */
export const COUNT_W: Record<Count, number> = { wan: 1, tu: 1.5, mute: 1.6, ale: 1.7 };
/**
 * That many of a picture, in one. Many is a crowd with no end to it. All is the same crowd with a ring round every one.
 */
export function counted(body: string, n: Count): string {
  if (n === 'tu') return g(-2, 24, 0.76, body) + g(76, 24, 0.76, body);
  const rows = (x: number, y: number, k: number, dx: number, m = 3) => Array.from({ length: m }, (_, i) => g(x + i * dx, y, k, body)).join('');
  // Enough that nobody counts them (Joe chose ×99+ over ×10, which read as exactly ten).
  if (n === 'mute') return rows(20, 0, 0.32, 44) + rows(0, 32, 0.34, 42, 4) + rows(20, 66, 0.34, 44);
  if (n === 'ale')
    return `<rect x="4" y="4" width="162" height="92" rx="38" fill="#fff" stroke="${GRN[0]}" stroke-width="6"/>` + rows(33, 12, 0.35, 35) + rows(24, 50, 0.38, 42);
  return body;
}

/* wan, tu: that many balls, fingers, or dots on a die */
const HAND2 =
  '<path d="M36 50L29 17M52 50L60 16" stroke="#f2b38a" stroke-width="12" stroke-linecap="round"/><path d="M25.5 19a3 3.5 0 0 1 5.5-1.3l.6 2.6-5.5 1.3zM57.5 17.6a3 3.5 0 0 1 5.7 1.2l-.7 2.8-5.6-1.3z" fill="#ffdcc4"/>' +
  '<path d="M28 50Q28 44 34 44H58Q66 44 66 52V62A18 18 0 0 1 48 80H46A18 18 0 0 1 28 62z" fill="#f2b38a"/><path d="M56 44H58Q66 44 66 52V62A18 18 0 0 1 48 80C58 74 60 60 56 44z" fill="#dd9468"/>' +
  '<path d="M30 60Q42 50 54 57" stroke="#dd9468" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M57 46v11M66 50" stroke="#c98158" stroke-width="1.8" stroke-linecap="round"/>' +
  box(30, 78, 34, 16, 4, RED[0], RED[1]);
const die = (dots: number[][]) => sh(50, 34) + box(16, 20, 68, 70, 14, BLUE[0], BLUE[1], 0.2) + dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"/>`).join('');
D.wan = sh(50, 24, 80) + ball(50, 50, 28, RED[0], RED[1]);
D.wanHand = g(22, 4, 1.14, point(RED[0], RED[1]));
D.wanDie = die([[46, 55]]);
D.tu = sh(27, 17, 74) + sh(73, 17, 74) + ball(27, 50, 21, RED[0], RED[1]) + ball(73, 50, 21, RED[0], RED[1]);
D.tuHand = g(3, 0, 1, HAND2);
D.tuDie = die([[32, 38], [60, 72]]);

/* mute: its pictures as they were (Joe's picks) */
D.mute = HP.mute;

/* ale: every one of them, with none left outside the ring; every box ticked */
const COL = [RED, BLUE, YEL, GRN];
D.ale =
  `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${GRN[0]}" stroke-width="7"/>` +
  [[36, 24], [64, 24], [22, 50], [50, 50], [78, 50], [36, 76], [64, 76]].map(([x, y], i) => ball(x, y, 10, COL[i % 4][0], COL[i % 4][1])).join('');
D.aleTicks =
  box(12, 6, 76, 88, 7, '#fff', '#e9e2f0', 0.08) + `<rect x="12" y="6" width="76" height="88" rx="7" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
  [22, 41, 60, 79].map((y) => `<rect x="21" y="${y - 7}" width="14" height="14" rx="3" fill="${GRN[0]}"/><path d="M24.5 ${y}l3 3.2 5-6.2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 ${y}H76" stroke="#b9b1c4" stroke-width="5" stroke-linecap="round"/>`).join('');

/* nanpa: numbers, a calculator (from the sheet of new pictures); with wan or tu, a medal for that place */
D.nanpa = HP.nanpa;
D.calculator =
  sh(50, 30) + box(20, 6, 60, 86, 8, '#5c6170', '#3f4350', 0.2) + `<rect x="27" y="14" width="46" height="19" rx="3" fill="#cdeccf"/>` + txt(57, 29.5, 15, '123') +
  [42, 55, 68, 81].map((y, j) => [32, 44, 56, 68].map((x, i) => `<rect x="${x - 4.8}" y="${y - 4.8}" width="9.6" height="9.6" rx="2.5" fill="${i === 3 ? '#ff9f1c' : j === 3 && i === 0 ? '#ff5a5f' : '#fff'}"/>`).join('')).join('');
const medal = (t: string, a: string, d: string, e: string) =>
  `<path d="M24 4H44L58 42H40z" fill="${BLUE[1]}"/><path d="M76 4H56L42 42H60z" fill="${BLUE[0]}"/>` + ball(50, 64, 30, a, d) + `<circle cx="50" cy="64" r="22" fill="none" stroke="${e}" stroke-width="3"/>` + txt(50, 76, 34, t);
D['nanpa-wan'] = medal('1', '#ffc93c', '#f4b400', '#d99a12');
D['nanpa-tu'] = medal('2', '#d5dae4', '#b3bac8', '#8d95a6');

/* en: this and that */
const plus = (x: number, y: number, r: number, w: number) => `<path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" stroke="#d63f48" stroke-width="${w}" stroke-linecap="round"/>`;
D.en = plus(50, 50, 30, 15);
D.enBalls = box(4, 34, 30, 32, 6, BLUE[0], BLUE[1]) + plus(50, 50, 9, 6.5) + ball(81, 50, 16, YEL[0], YEL[1]);

Object.assign(ALT, {
  wan: ['wan', 'wanHand', 'wanDie'],
  tu: ['tu', 'tuHand', 'tuDie'],
  ale: ['ale', 'aleTicks'],
  nanpa: ['nanpa', 'calculator'],
  en: ['en', 'enBalls'],
});
