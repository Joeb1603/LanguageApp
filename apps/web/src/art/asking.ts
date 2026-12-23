/* eslint-disable */
/* Asking and having: ni, seme, ona, ijo, jo, o and a. */
import { ball, bust, point, sh, sleeve } from './kit';
import { ALT, SENT_ALT } from './alts';
import { D, HP, KILI, VAR } from './pictures';

const INK = '#2a1636';
/* Shorthand from the sheet Joe picked pictures from (2026-12-23). */
const st = (d: string, c: string, w: number, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const f = (d: string, c: string, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const c = (x: number, y: number, r: number, col: string, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${x2}/>`;
const el = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
/** A box with rounded corners and a darker band down its right side. */
const box = (x: number, y: number, w: number, h: number, r: number, a: string, d?: string, k = 0.28) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/>` +
  (d ? `<path d="M${x + w * (1 - k)} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 -${r} ${r}H${x + w * (1 - k)}z" fill="${d}"/>` : '');
const fade = (b: string, o = 0.3) => `<g opacity="${o}">${b}</g>`;
const arr = (x1: number, y1: number, x2: number, y2: number, w = 4.5, col = INK, h = 7) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (t: number) => `${(x2 - h * Math.cos(a + t)).toFixed(1)} ${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
  return st(`M${x1} ${y1}L${x2} ${y2}M${p(0.75)}L${x2} ${y2}L${p(-0.75)}`, col, w);
};
const txt = (x: number, y: number, s: number, t: string, col = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-family="Fredoka,sans-serif" font-weight="700" fill="${col}">${t}</text>`;
/** A speech bubble; its tail points down at tx. */
const bub = (x: number, y: number, w: number, h: number, tx: number, col = '#fff', line = INK, inner = '') =>
  `<path d="M${x + 6} ${y}H${x + w - 6}a6 6 0 0 1 6 6V${y + h - 6}a6 6 0 0 1-6 6H${tx + 5}L${tx} ${y + h + 6}L${tx - 4} ${y + h}H${x + 6}a6 6 0 0 1-6-6V${y + 6}a6 6 0 0 1 6-6z" fill="${col}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>` + inner;
const g = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
const BOX = HP.ijo;
const RED = ['#ff5a5f', '#d63f48'], GRN = ['#3cb371', '#2a9157'];
const S1 = ['#f2b38a', '#dd9468'], S2 = ['#c68a5e', '#a86f47'];
const SMILE = '<path d="M45 39.5q5 4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
const OPENM = '<path d="M44.5 38.5h11a5.5 6 0 0 1-11 0z" fill="#7a2230"/>';
const who = (t: string[], s: string[], h = INK, lng = 0, m = SMILE) => bust(t[0], t[1], s[0], s[1], h, lng, m);
const hand = (x: number, y: number, r = 5, s = S1) => c(x, y, r, s[0]);

/* ni: this one, pointed at. In a sentence, only the pointing: what it points at is the rest of the sentence. */
const pointing = (x: number, y: number, k: number) => `<g transform="translate(${x + 15 * k} ${y + 2 * k}) rotate(180) scale(${k})">${point('#ff5a5f', '#d63f48')}</g>`;
const cube = (x: number, on: boolean) =>
  `<rect x="${x}" y="65" width="25" height="25" rx="4" fill="${on ? '#ff9f1c' : '#d5cfdc'}"/><path d="M${x + 17} 65h4a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4h-4z" fill="${on ? '#e8820a' : '#b9b1c4'}"/>`;
D.ni = sh(50, 44) + cube(7, false) + cube(37.5, true) + cube(68, false) + pointing(49.5, 57, 0.68);
D.niRing = [18, 50, 82].map((x, i) => { const b = sh(x, 11, 76) + g(x - 14, 46, 0.32, BOX); return i === 1 ? b : fade(b, 0.35); }).join('') + `<ellipse cx="50" cy="61" rx="20" ry="23" fill="none" stroke="#ff5a5f" stroke-width="5"/>` + arr(50, 6, 50, 31, 6, INK, 10);
D.niPoint = sh(24, 21) + sh(80, 15) + g(-14, 20, 0.79, who(RED, S1, INK)) + g(62, 58, 0.37, BOX) + sleeve('M40 72L54 72', RED[0], RED[1], 8) + st('M58 72L67 72', S1[0], 4.6) + hand(57.5, 72.5, 5.4) + arr(80, 34, 80, 55, 5.5, INK, 9);
D.niHere = `<ellipse cx="50" cy="82" rx="30" ry="10" fill="none" stroke="#8f7fa3" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>` + pointing(49.5, 74, 0.86);

/* seme: a question mark, someone puzzled, which one, who, where */
D.seme = HP.seme;
D.semePuzzled = sh(50, 27, 93) + g(8, 20, 0.84, who(GRN, S1, INK, 0, st('M45.5 42q3-3 8-.5', INK, 1.9)) + st('M41 28.5q3-2.5 6-.5M52.5 26.5q3.5-2.5 6 .5', INK, 2)) + sleeve('M70 80L74 64L62 62', GRN[0], GRN[1], 7.5) + hand(58.5, 61.5, 4.8) + txt(26, 34, 26, '?', '#3aa0ff') + txt(50, 23, 28, '?', '#ff5a5f') + txt(76, 34, 26, '?', '#ffab2e');
D.semeWhich = g(2, 48, 0.46, KILI) + g(52, 48, 0.46, D.banana) + txt(50, 45, 46, '?', '#5bb8ff');
D.semeWho = sh(50, 27, 93) + f('M50 12C38 12 32 20 32 33C32 42 37 49 43 51V54C32 56 24 63 24 77V88a4 4 0 0 0 4 4H72a4 4 0 0 0 4-4V77C76 63 68 56 57 54V51C63 49 68 42 68 33C68 20 62 12 50 12z', '#8f7fa3') + txt(50, 81, 36, '?', '#fff');
D.semeWhere = sh(50, 13, 93) + f('M50 92C30 65 19 54 19 38a31 31 0 0 1 62 0c0 16-11 27-31 54z', '#5bb8ff') + f('M50 7a31 31 0 0 1 31 31c0 16-11 27-31 54C62 65 69 53 69 38C69 24 62 12 50 7z', '#3f9fea') + txt(50, 58, 54, '?', '#fff');

/* ona: two people talking about a third */
const third = (who: string) =>
  sh(20, 14) + sh(40, 14) + sh(80, 18) +
  g(-5, 46, 0.5, bust('#ff5a5f', '#d63f48')) + g(15, 46, 0.5, bust('#3aa0ff', '#1f78d6')) +
  `<ellipse cx="79" cy="60" rx="20" ry="36" fill="#ffc93c" opacity=".4"/>` + g(46, 31, 0.66, who) +
  `<path d="M22 38Q36 10 60 24" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M68 29L63 16.5L54 28z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
D.ona = third(bust('#3cb371', '#2a9157', '#c68a5e', '#a86f47'));
D.ona2 = third(bust('#ffc93c', '#e3a417', '#f6c9a6', '#e0a880', '#8a5a3b', 1));

/* jo: arms round something; the same arms round an empty space in a sentence */
const arms = (what: string) =>
  what +
  sleeve('M11 90L15 72L30 62', '#ff5a5f', '#d63f48', 13) + sleeve('M89 90L85 72L70 62', '#ff5a5f', '#d63f48', 13) +
  '<ellipse cx="35" cy="59" rx="8.5" ry="7.5" fill="#f2b38a"/><ellipse cx="65" cy="59" rx="8.5" ry="7.5" fill="#dd9468"/>';
D.jo = arms(g(15, 2, 0.7, BOX));
D.joBall = arms(ball(50, 38, 25, '#3aa0ff', '#1f78d6') + st('M27 30Q50 44 73 30', '#fff', 5));
D.joStar = arms(f('M50 8l9 18.5 20.5 2.5-15 14 4 20.5L50 54l-18.5 9.5 4-20.5-15-14L41 26.5z', '#ffd23f') + f('M50 8l9 18.5 20.5 2.5-15 14 4 20.5L50 54z', '#f4b400'));
D.joJan =
  sh(50, 27, 93) + bust('#8e5bd0', '#6f3fb3', '#8d5a3b', '#6e4429', INK, 1) + g(28, 48, 0.44, BOX) +
  sleeve('M27 68L26 84L42 82', '#8e5bd0', '#6f3fb3', 9) + sleeve('M73 68L74 84L58 82', '#8e5bd0', '#6f3fb3', 9) + '<circle cx="44" cy="81" r="5.5" fill="#8d5a3b"/><circle cx="56" cy="81" r="5.5" fill="#6e4429"/>';
D.joHold = arms('<rect x="27" y="14" width="46" height="46" rx="8" fill="none" stroke="#8f7fa3" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>');

/* o: do it! */
D.o = HP.o;
D.oJan = sh(34, 26, 93) + g(-12, 12, 0.88, who(RED, S2, INK, 0, OPENM)) + sleeve('M52 74L66 68', RED[0], RED[1], 9) + st('M72 65L86 60', S2[0], 5) + hand(71, 66, 6, S2) + bub(56, 5, 38, 34, 62, '#ff5a5f', '#ff5a5f', box(72, 11, 6.5, 14, 3.2, '#fff') + c(75.2, 31.5, 3.6, '#fff'));

/* pana in a sentence: a hand giving, with no gift, letter or people that would be one more thing there */
D.panaHand = '<rect x="37" y="26" width="38" height="34" rx="7" fill="none" stroke="#8f7fa3" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>' + D.gift.slice(D.gift.indexOf('<path d="M16 62H33')) + arr(40, 12, 80, 12, 6, INK, 10);

/* a: oh! wow! */
const face = (eyes: string) =>
  ball(50, 57, 35, '#ffd23f', '#f4b400') + eyes + '<ellipse cx="50" cy="72" rx="9" ry="11" fill="#2a1636"/><path d="M43 78a8 6 0 0 1 14 0a8.5 8 0 0 1-14 0z" fill="#ff5a5f"/>' +
  '<path d="M50 15V4M24 23l-7-9M76 23l7-9" stroke="#ff5a5f" stroke-width="5.5" stroke-linecap="round"/>';
D.a = face('<circle cx="37" cy="52" r="5" fill="#2a1636"/><circle cx="63" cy="52" r="5" fill="#2a1636"/><path d="M29 40q7-6 14-2M57 38q7-4 14 2" stroke="#2a1636" stroke-width="3" fill="none" stroke-linecap="round"/>');
const star = (x: number) => `<path d="M${x} 41l3.3 7 7.7.9-5.7 5.2 1.5 7.5L${x} 58l-6.8 3.6 1.5-7.5-5.7-5.2 7.7-.9z" fill="#ff5a5f"/>`;
D.aStars = face(star(36) + star(64));

/* ijo: any thing at all */
const BALL = ball(50, 50, 40, '#ff5a5f', '#d63f48') + st('M11.5 42Q50 60 88.5 42', '#fff', 7);
const BROWN = ['#8a5a3b', '#6b4226'];
D.ijo = BOX;
D.ijoShapes = sh(30, 22, 90) + sh(74, 20, 90) + g(6, 42, 0.52, BOX) + ball(74, 70, 20, '#3aa0ff', '#1f78d6') + el(66, 62, 4, 6, '#fff', 30).replace('/>', ' opacity=".5"/>') + f('M52 10L68 44a18 5 0 0 1-32 0z', '#3cb371') + f('M52 10L68 44a18 5 0 0 1-12 3.8Q58 28 52 10z', '#2a9157');
D.ijoShelf = box(6, 8, 88, 84, 4, BROWN[0], BROWN[1], 0.06) + box(12, 14, 76, 33, 1, '#f0d9b5') + box(12, 53, 76, 33, 1, '#f0d9b5') + g(13, 17, 0.32, D.mug.replace(/<path d="M38 27[^>]+>/, '')) + g(40, 20.5, 0.28, BALL) + box(72, 20, 5, 27, 1, '#8e5bd0') + box(77, 23, 5, 24, 1, '#3cb371') + box(82, 18, 5, 29, 1, '#ff5a5f') + g(14, 57, 0.31, D.lock) + g(39, 57, 0.31, BOX) + g(64, 58, 0.3, D.kasi);
D.ijoToys = sh(50, 42) + g(2, 14, 0.68, D.bear.replace(/^<ellipse[^>]+>/, '')) + g(52, 45, 0.45, BALL) + g(36, 63, 0.33, BOX);

D.ijoBall = sh(50, 24) + g(12, 15, 0.76, BALL);
D.ijoKey = `<g transform="rotate(-40 50 50)"><circle cx="26" cy="50" r="15" fill="none" stroke="#f4b400" stroke-width="10"/>${st('M42 50H88M72 52v14M86 52v14', '#f4b400', 10)}</g>`;
D.ijoChair =
  sh(50, 32) + st('M66 60V88M36 60V88', BROWN[1], 8) + box(28, 10, 10, 50, 3, BROWN[0]) + box(28, 14, 46, 28, 5, '#c4874f', '#a0673f') + box(64, 10, 10, 50, 3, BROWN[1]) +
  box(22, 52, 58, 11, 4, '#c4874f', '#a0673f') + st('M28 64V88M74 64V88', BROWN[0], 8);

// Unclear alone, so collages (Joe, 2026-12-23): one box could be "box", and so could someone holding it.
Object.assign(VAR, {
  ni: ['ni', 'niRing', 'niPoint'],
  seme: ['seme', 'semeWhich', 'semeWho', 'semeWhere'],
  jo: ['jo', 'joBall', 'joStar', 'joJan'],
  // Someone giving an order comes first (Joe).
  o: ['oJan', 'o'],
  ijo: ['ijo', 'ijoBall', 'ijoKey', 'ijoChair'],
});
Object.assign(ALT, {
  ni: ['ni'], niRing: ['niRing'], niPoint: ['niPoint'],
  seme: ['seme', 'semePuzzled'], semeWhich: ['semeWhich'], semeWho: ['semeWho'], semeWhere: ['semeWhere'],
  ona: ['ona', 'ona2'],
  jo: ['jo'], joBall: ['joBall'], joStar: ['joStar'], joJan: ['joJan'],
  o: ['o'], oJan: ['oJan'],
  a: ['a', 'aStars'],
  ijo: ['ijo', 'ijoShapes'], ijoBall: ['ijoBall', 'things'], ijoKey: ['ijoKey', 'ijoShelf'], ijoChair: ['ijoChair', 'ijoToys'],
});
// Inside a sentence, a box pointed at or held, or someone shrugging, would be one more thing or person.
Object.assign(SENT_ALT, { ni: ['niHere'], jo: ['joHold'], seme: ['seme'], o: ['o'], ijo: ['ijo'], pana: ['panaHand'] });
