/* eslint-disable */
/*
 * Shorthand for drawing: strokes, fills, boxes, arrows, bubbles and people. New picture files use this; the older ones
 * (asking, numbers, more) each carry their own copy.
 */
import { ball, bust } from './kit';

export const INK = '#2a1636';
export const st = (d: string, c: string, w: number, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const f = (d: string, c: string, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
export const fr = (d: string, c: string, w = 2) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const c = (x: number, y: number, r: number, col: string, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${x2}/>`;
export const el = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
/** A box with rounded corners and a darker band down its right side. */
export const box = (x: number, y: number, w: number, h: number, r: number, a: string, d?: string, k = 0.28) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/>` +
  (d ? `<path d="M${x + w * (1 - k)} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + w * (1 - k)}z" fill="${d}"/>` : '');
export const eye = (x: number, y: number, r = 2.4) => c(x, y, r, INK) + c(x - r * 0.3, y - r * 0.3, r * 0.33, '#fff');
export const g = (x: number, y: number, k: number, b: string, rot = '') => `<g transform="translate(${x} ${y}) scale(${k})${rot ? ` rotate(${rot})` : ''}">${b}</g>`;
export const rot = (a: number, x: number, y: number, b: string) => `<g transform="rotate(${a} ${x} ${y})">${b}</g>`;
export const fade = (b: string, o = 0.3) => `<g opacity="${o}">${b}</g>`;
export const arr = (x1: number, y1: number, x2: number, y2: number, w = 4.5, col = INK, h = 7) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (t: number) => `${(x2 - h * Math.cos(a + t)).toFixed(1)} ${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
  return st(`M${x1} ${y1}L${x2} ${y2}M${p(0.75)}L${x2} ${y2}L${p(-0.75)}`, col, w);
};
export const spark = (x: number, y: number, r: number, col: string) => { const q = r * 0.28; return f(`M${x} ${y - r}L${x + q} ${y - q}L${x + r} ${y}L${x + q} ${y + q}L${x} ${y + r}L${x - q} ${y + q}L${x - r} ${y}L${x - q} ${y - q}z`, col); };
export const drop = (x: number, y: number, k = 1, col = '#3aa0ff') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0c-3.8 5.5-5 8-5 10.5a5 5 0 0 0 10 0c0-2.5-1.2-5-5-10.5z" fill="${col}"/>`;
export const txt = (x: number, y: number, s: number, t: string, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="Fredoka,sans-serif" font-weight="700" fill="${col}">${t}</text>`;
/** A speech bubble; its tail points down at tx. */
export const bub = (x: number, y: number, w: number, h: number, tx: number, col = '#fff', line = INK, inner = '') =>
  `<path d="M${x + 6} ${y}H${x + w - 6}a6 6 0 0 1 6 6V${y + h - 6}a6 6 0 0 1-6 6H${tx + 5}L${tx} ${y + h + 6}L${tx - 4} ${y + h}H${x + 6}a6 6 0 0 1-6-6V${y + 6}a6 6 0 0 1 6-6z" fill="${col}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>` + inner;
export const tick = (x: number, y: number, r: number) => ball(x, y, r, '#22a45d', '#1b8a4c') + st(`M${x - r * 0.45} ${y + r * 0.05}l${r * 0.32} ${r * 0.34}l${r * 0.6}-${r * 0.68}`, '#fff', r * 0.3);
export const cross = (x: number, y: number, r: number) => ball(x, y, r, '#ff5a5f', '#d63f48') + st(`M${x - r * 0.36} ${y - r * 0.36}L${x + r * 0.36} ${y + r * 0.36}M${x + r * 0.36} ${y - r * 0.36}L${x - r * 0.36} ${y + r * 0.36}`, '#fff', r * 0.3);
export const R = ['#ff5a5f', '#d63f48'], G = ['#3cb371', '#2a9157'], B = ['#3aa0ff', '#1f78d6'], Y = ['#ffc93c', '#e3a417'], P = ['#8e5bd0', '#6f3fb3'], O = ['#ff9f1c', '#e8820a'];
export const S1 = ['#f2b38a', '#dd9468'], S2 = ['#c68a5e', '#a86f47'], S3 = ['#8d5a3b', '#6e4429'], S4 = ['#f6c9a6', '#e0a880'];
export const SMILE = '<path d="M45 39.5q5 4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
export const OPENM = '<path d="M44.5 38.5h11a5.5 6 0 0 1-11 0z" fill="#7a2230"/>';
export const FLAT = '<path d="M46 41h8" stroke="#2a1636" stroke-width="1.9" stroke-linecap="round"/>';
export const who = (t = R, s = S1, h = INK, lng = 0, m = SMILE) => bust(t[0], t[1], s[0], s[1], h, lng, m);
/** Head only, as on the bust: centre (50, 32), r 15.5. */
export const head = (s = S1, h = INK, m = SMILE) =>
  `<path d="M44 42h12v10h-12z" fill="${s[1]}"/>` + c(35, 34, 3.4, s[0]) + c(65, 34, 3.4, s[1]) + ball(50, 32, 15.5, s[0], s[1]) +
  f('M34 32C31 19 40 12.5 50 12.5S69 19 66 32C65 28 63 25.5 60 23.5C52 27 43 27 38 25C36 27 35 29 34 32z', h) + c(44.5, 34, 1.9, INK) + c(55.5, 34, 1.9, INK) + m;
/** Someone from the side facing right, head centre (55.5, 18.5), r 12. */
export const side = (s = S1, h = INK, m = 'M58 24.5q2.5 2.2 5.5 .5') =>
  f('M49 26h9v10h-9z', s[1]) + fr('M66 18.5L69 22L65.5 23z', s[0]) + c(55.5, 18.5, 12, s[0]) +
  f('M43.5 22C40 11 46 4 56 4C63 4 68 8 67.5 13.5C63 11.5 58 12 55 14.5C55 17 54 18.5 51.5 18.5C49.5 20 49.5 23 50 26C47 27.5 44.5 26 43.5 22z', h) + c(53, 20.5, 2.9, s[1]) + c(62, 18, 1.8, INK) + st(m, INK, 1.7);
export const hand = (x: number, y: number, r = 5, s = S1) => c(x, y, r, s[0]) ;
export const steam = (x: number, y: number) => st(`M${x} ${y}q-5-6 0-11t0-11`, INK, 3, 'opacity=".3"');
export const note = (x: number, y: number, k: number, col: string) => g(x, y, k, el(0, 0, 5.5, 4.2, col, -20) + st('M5 -1V-22L12 -17', col, 3));
export const waves = (x: number, y: number, k = 1, col = '#3aa0ff') => g(x, y, k, st('M0 -10a14 14 0 0 1 0 20M8 -18a25 25 0 0 1 0 36', col, 5));

/** A picture without its shadow, for use inside another. */
export const noSh = (b: string) => b.replace(/^(<ellipse cx="[^"]+" cy="[^"]+" rx="[^"]+" ry="[^"]+" fill="#2a1636" opacity="\.14"\/>)+/, '');
/** Four pictures in one, with lines between so they don't read as a group (Joe, 2026-12-17). */
export const four = (a: string[]) => a.map((b, i) => g(i % 2 ? 52.5 : 2.5, i > 1 ? 52.5 : 2.5, 0.45, noSh(b))).join('') + st('M50 4V96M4 50H96', '#c9bdd6', 2.4);
/** Each picture as its own list of one. */
export const own = (...ks: string[]) => Object.fromEntries(ks.map((k) => [k, [k]]));
