/* eslint-disable */
/* Colours: a splash of paint for each word, the same shape every time, so the colour is all that changes. */
import { ALT } from './alts';
import { D, HP, VAR } from './pictures';

/** Each colour's tones: main, dark, darker, light. laso is blue and green, so it has two. */
const TONES: Record<string, [string, string, string, string]> = {
  loje: ['#f0433f', '#c22f33', '#96232c', '#ffc4bd'],
  jelo: ['#ffd02e', '#eba916', '#b97a08', '#fff0b0'],
  laso: ['#3a9bff', '#1f74d6', '#1557a6', '#cfe7ff'],
  green: ['#3cb371', '#2f9e60', '#1f7347', '#c9efd8'],
  walo: ['#ffffff', '#e2dce9', '#bdb4ca', '#f6f3f9'],
  pimeja: ['#4a4058', '#332a42', '#1d1429', '#8f86a0'],
};
const EDGE = '#8f86a0';
const swap = (s: string, m: Record<string, string>) => s.replace(/#[0-9a-f]{6}/g, (x) => m[x] ?? x);
/** White needs an edge to show on a white card: the same drawing behind, all grey and a little fatter. */
const edged = (body: string, c: string) =>
  c === 'walo' ? `<g stroke="${EDGE}" stroke-width="5" stroke-linejoin="round">${body.replace(/<ellipse[^>]*opacity="\.14"\/>/, '').replace(/#[0-9a-f]{3,6}\b/g, EDGE).replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${+n + 5}"`)}</g>${body}` : body;

const splash = (c: string): string => {
  const [m, d, , l] = TONES[c];
  return edged(
    `<path d="M49 12C57 12 58 23 65 24C73 25 80 17 86 23C92 30 81 37 82 45C83 52 95 53 94 62C93 71 81 67 76 73C71 79 75 90 66 91C58 92 57 81 49 80C41 79 36 89 28 85C20 80 27 71 23 64C19 58 7 60 6 51C5 42 17 43 21 37C25 31 18 21 25 16C33 11 37 22 42 20C46 18 43 12 49 12z" fill="${m}"/>` +
      `<path d="M82 45C83 52 95 53 94 62C93 71 81 67 76 73C71 79 75 90 66 91C58 92 57 81 49 80C62 78 74 66 72 50C71 40 66 32 65 24C73 25 80 17 86 23C92 30 81 37 82 45z" fill="${d}"/>` +
      `<circle cx="10" cy="24" r="5" fill="${m}"/><circle cx="90" cy="84" r="5.5" fill="${d}"/>` +
      `<path d="M30 45Q33 34 43 32" stroke="${c === 'walo' ? '#e2dce9' : l}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
    c,
  );
};
/** A balloon, a shirt and a mug, all in it: the colour is what they share. */
const things = (c: string): string => {
  const [m, d, x, l] = TONES[c];
  return edged(
    `<path d="M26 52Q22 60 27 66T25 80" stroke="${EDGE}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 6C38 6 45 15 45 26C45 38 34 48 26 48S7 38 7 26C7 15 14 6 26 6z" fill="${m}"/><path d="M26 6C38 6 45 15 45 26C45 38 34 48 26 48C35 40 38 18 26 6z" fill="${d}"/><path d="M26 47l5 7H21z" fill="${d}"/><path d="M14 24Q15 16 21 13" stroke="${l}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
      `<path d="M64 10Q72 17 80 10L95 19L90 33L84 30V52H60V30L54 33L49 19z" fill="${m}" stroke="${m}" stroke-width="2" stroke-linejoin="round"/><path d="M80 10L95 19L90 33L84 30V52H75C80 38 80 22 80 10z" fill="${d}"/>` +
      `<path d="M78 70h7a7 7 0 0 1 0 14h-7" stroke="${d}" stroke-width="5" fill="none"/><path d="M46 62h32v24a6 6 0 0 1-6 6H52a6 6 0 0 1-6-6z" fill="${m}"/><path d="M67 62h11v24a6 6 0 0 1-6 6h-6C69 82 69 72 67 62z" fill="${d}"/><ellipse cx="62" cy="62" rx="16" ry="4" fill="${x}"/>`,
    c,
  );
};

for (const c of Object.keys(TONES)) {
  D[c] = splash(c);
  D[`${c}3`] = things(c);
  ALT[c] = [c, `${c}3`];
}
// laso is blue and green: a splash of each. As one picture, half and half.
D.blue = D.laso;
D.blue3 = D.laso3;
ALT.blue = ['blue', 'blue3'];
VAR.laso = ['blue', 'green'];
const half = (a: string, b: string) => `<g clip-path="inset(0 50% 0 0)">${a}</g><g clip-path="inset(0 0 0 50%)">${b}</g>`;
D.laso = half(D.blue, D.green);

/* kule: colours mixing; a palette, crayons (more.ts) */
D.kule = HP.kule;
VAR.kule = ['kule', 'palette', 'crayons'];
for (const k of VAR.kule) ALT[k] = [k];

/** Which tone each colour in a drawing takes. */
const PAINT: Record<string, Record<string, number>> = {
  kili: { '#e8423f': 0, '#b8302f': 1 },
  soweli: { '#f4a259': 0, '#e08f45': 1, '#d9823b': 1, '#c46f2a': 2, '#ffd3a1': 3, '#ffc48a': 3 },
  waso: { '#4cc9f0': 0, '#2a9fd0': 1, '#1d86b8': 2, '#d5f3fd': 3 },
  tomo: { '#fde6c0': 0, '#efc893': 1, '#ff5a5f': 1, '#d63f48': 2 },
  len: { '#ff5a5f': 0, '#d63f48': 1 },
  sike: { '#ff5a5f': 0, '#d63f48': 1, '#ffb3b6': 3 },
  kasi: { '#3cb371': 0, '#2f9e60': 1, '#24834f': 2 },
};
/** A kind of the thing that's that colour by nature, shown in place of its main picture painted (Joe, 2026-12-26: a banana for kili li jelo). */
const BY_NATURE: Record<string, Record<string, string>> = { kili: { jelo: 'banana' } };
/** The things a sentence can give a colour. */
export const PAINTED = Object.keys(PAINT);

const done = new Map<string, string>();
/** A word's picture in colour c. A colour word's own picture is a splash of it. */
export function inColour(k: string, c: string): string {
  const key = `${k}-${c}`;
  let s = done.get(key);
  if (s === undefined) {
    const m = PAINT[k];
    const t = TONES[c];
    const own = BY_NATURE[k]?.[c];
    if (own) s = D[own];
    else if (!m) s = D[c === 'laso' ? 'blue' : c] || '';
    else {
      s = D[k];
      // Eyes and whiskers have to show on a black cat or bird.
      if (c === 'pimeja') s = s.replace(/(<circle cx="[\d.]+" cy="[\d.]+" r="2\.[58]" fill=)"#2a1636"/g, '$1"#ffd02e"').replace(/stroke="#2a1636"/g, 'stroke="#c9c3cf"');
      s = edged(swap(s, Object.fromEntries(Object.entries(m).map(([f, i]) => [f, t[i]]))), c);
    }
    done.set(key, s);
  }
  return s;
}

/** Where a thing goes to leave the top right corner free for its splash: x, y and size. */
const ROOM: Record<string, [number, number, number]> = { waso: [-2, 0, 1] };
/**
 * A thing in colour c with a small splash of c beside it, for a colour said straight after it. Joe, 2026-12-28, of "mi lukin
 * e waso laso": a blue bird didn't make it clear that it's laso, since waso's own picture is a blue bird.
 */
export function tagged(k: string, c: string): string {
  const [x, y, s] = ROOM[k] ?? [-9, 16, 0.84];
  return `<g transform="translate(${x} ${y}) scale(${s})">${inColour(k, c)}</g><g transform="translate(56 -2) scale(.44)">${TONES[c] ? splash(c) : ''}</g>`;
}
