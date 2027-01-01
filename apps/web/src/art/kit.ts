/* eslint-disable */
/* The drawing kit: the parts every picture shares, so people, hands and shadows match everywhere. */

/** A soft shadow on the ground, as wide as the thing standing on it. Symbols and things in the air have none. */
export const sh = (cx: number, rx: number, cy = 92): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${Math.min(4.5, 1.5 + rx * 0.1).toFixed(1)}" fill="#2a1636" opacity=".14"/>`;
/** A round thing: light from the top-left, a darker plane down its right side. */
export const oval = (cx: number, cy: number, rx: number, ry: number, c: string, d: string, k = 0.64): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><path d="M${cx} ${cy - ry}a${rx} ${ry} 0 0 1 0 ${2 * ry}a${(rx * k).toFixed(1)} ${ry} 0 0 0 0-${2 * ry}z" fill="${d}"/>`;
export const ball = (cx: number, cy: number, r: number, c: string, d: string): string => oval(cx, cy, r, r, c, d);
/** A curved arrow, clockwise from angle a to angle b (degrees, 0 is right), its head in line with the curve. */
export const turn = (cx: number, cy: number, r: number, w: number, a: number, b: number, c: string): string => {
  const at = (deg: number, q: number) => {
    const t = (deg * Math.PI) / 180;
    return `${(cx + q * Math.cos(t)).toFixed(1)} ${(cy + q * Math.sin(t)).toFixed(1)}`;
  };
  const head = ((w * 1.7) / r) * (180 / Math.PI);
  return (
    `<path d="M${at(a, r)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(b + 2, r)}" stroke="${c}" stroke-width="${w}" fill="none"/><circle cx="${at(a, r).split(' ')[0]}" cy="${at(a, r).split(' ')[1]}" r="${w / 2}" fill="${c}"/>` +
    `<path d="M${at(b, r - w * 1.15)}L${at(b, r + w * 1.15)}L${at(b + head, r)}z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`
  );
};

const SMILE = '<path d="M45 39.5q5 4.5 10 0" stroke="#2a1636" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
/** Someone from the chest up, without a shadow. c, d: top, light and dark; sk, sd: skin; h: hair, lng: worn long. */
export const bust = (c: string, d: string, sk = '#f2b38a', sd = '#dd9468', h = '#2a1636', lng?: number, mouth = SMILE): string =>
  (lng ? `<path d="M50 12C36 12 31 22 31 34C31 46 30 54 27 60C34 66 66 66 73 60C70 54 69 46 69 34C69 22 64 12 50 12z" fill="${h}"/>` : '') +
  `<path d="M43 42h14v12a7 7 0 0 1-14 0z" fill="${sd}"/>` +
  `<path d="M24 88V77C24 63 32 56 43 54Q50 61 57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="${c}"/>` +
  `<path d="M57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H64C67 78 66 64 57 54z" fill="${d}"/>` +
  (lng ? '' : `<circle cx="35" cy="34" r="3.4" fill="${sk}"/><circle cx="65" cy="34" r="3.4" fill="${sd}"/>`) +
  `<circle cx="50" cy="32" r="15.5" fill="${sk}"/><path d="M50 16.5a15.5 15.5 0 0 1 0 31a11 15.5 0 0 0 0-31z" fill="${sd}"/>` +
  `<path d="M34 32C31 19 40 12.5 50 12.5S69 19 66 32C65 28 63 25.5 60 23.5C52 27 43 27 38 25C36 27 35 29 34 32z" fill="${h}"/>` +
  `<circle cx="44.5" cy="34" r="1.9" fill="#2a1636"/><circle cx="55.5" cy="34" r="1.9" fill="#2a1636"/>${mouth}`;
/** The same person, standing on the ground. */
export const J = (c: string, d: string): string => sh(50, 27, 93) + bust(c, d);
export const JP = (c: string, d: string, sk: string, sd: string, h: string, lng?: number): string => sh(50, 27, 93) + bust(c, d, sk, sd, h, lng);
/** A sleeved arm along a path, edged in the top's darker colour so it stands out against the body. */
export const sleeve = (p: string, c: string, d: string, w = 10): string =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${p}" stroke="${d}" stroke-width="${w + 3}"/><path d="${p}" stroke="${c}" stroke-width="${w}"/></g>`;

/** An open hand. */
export const PALM =
  '<g stroke="#f2b38a" stroke-linecap="round" fill="none"><path d="M37 54L31 25M47.5 52L46 15M58 52L60.5 18" stroke-width="10"/><path d="M40 78Q24 70 15 52" stroke-width="11"/></g><path d="M67 56L74 31" stroke="#dd9468" stroke-width="9" stroke-linecap="round"/>' +
  '<path d="M32 52Q32 46 38 46H64Q71.5 46 71.5 54V70A20 21 0 0 1 51.5 91C39 91 32 82 32 70z" fill="#f2b38a"/><path d="M62.5 55L63.5 46H64Q71.5 46 71.5 54V70A20 21 0 0 1 51.5 91C62 82 65 70 62.5 55z" fill="#dd9468"/>' +
  '<path d="M38 63Q48 57 58 62M42 80Q42 70 51 68" stroke="#dd9468" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
/** A hand pointing up, its fingertip at (15, 2), in a sleeve that ends at y 78. */
export const point = (c: string, d: string): string =>
  '<path d="M16 50h25v18H16z" fill="#dd9468"/>' +
  '<path d="M15 40V7.5" stroke="#f2b38a" stroke-width="11" stroke-linecap="round"/><path d="M14 54Q6 50 5 40" stroke="#f2b38a" stroke-width="8.5" fill="none" stroke-linecap="round"/>' +
  '<path d="M9.5 36H20.5V31A4.7 4.7 0 0 1 29.9 31A4.6 4.6 0 0 1 39 31.5A4.3 4.3 0 0 1 47.5 34V46A16 16 0 0 1 31.5 62H25.5A16 16 0 0 1 9.5 46z" fill="#f2b38a"/>' +
  '<path d="M39 31.5A4.3 4.3 0 0 1 47.5 34V46A16 16 0 0 1 31.5 62H29C38 56 41 46 39 31.5z" fill="#dd9468"/>' +
  '<path d="M20.5 33V42M29.9 33V42M39 34V42" stroke="#dd9468" stroke-width="1.8" stroke-linecap="round"/><path d="M12 8.5a3 3.5 0 0 1 6 0v2h-6z" fill="#ffdcc4"/>' +
  `<rect x="11" y="62" width="35" height="16" rx="4" fill="${c}"/><path d="M35 62h7a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-7z" fill="${d}"/>`;

/** A 1, for wan said after a thing: it goes beside whatever there's one of, in the row of pictures and in a picture of the whole sentence. */
export const one = (x: number, y: number, size: number): string => {
  const t = (extra: string) => `<text${extra} x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Fredoka,sans-serif" font-weight="700"`;
  return `<g data-one="">${t(` stroke="#fff" stroke-width="${+(size * 0.16).toFixed(1)}" stroke-linejoin="round"`)} fill="#fff">1</text>${t('')} fill="#1f78d6">1</text></g>`;
};
/** 100%, on a green label, for ale said after a thing: none of them left out. It goes wherever that sentence is drawn, like `one`. */
export const every = (x: number, y: number, h: number): string =>
  `<g data-all=""><rect x="${x - h * 1.5}" y="${y - h / 2}" width="${h * 3}" height="${h}" rx="${h / 2}" fill="#1b7a42"/><text x="${x}" y="${(y + h * 0.29).toFixed(1)}" text-anchor="middle" font-size="${(h * 0.82).toFixed(1)}" font-family="Fredoka,sans-serif" font-weight="700" fill="#fff">100%</text></g>`;
