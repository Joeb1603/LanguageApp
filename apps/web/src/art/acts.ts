/* eslint-disable */
/*
 * Sentences about doing something, each in one picture (Joe, 2026-12-29, of the ones with jo: "yes please do this it's really good"):
 * eating, looking, sleeping, hearing, giving, and having more than one. See together.ts for how they're used.
 */
import { ALT, SENT_ALT } from './alts';
import { tagged } from './colours';
import { one, sh, sleeve } from './kit';
import { EYES as IRIS, wearing } from './me';
import './more';
import { B, G, INK, O, P, R, S1, S3, Y, arr, box, c, el, f, g, head, noSh, note, st, waves, who } from './pen';
import { D, HP } from './pictures';
import { TOGETHER, at, body, creature, onPalm, inHands, person, pointing, theirs, type Draw, type Who } from './together';

/* People. */
const JAN: Record<string, Who> = { jan: [R, S1], jan5: [O, S3, INK, 1], janBeard: [G, S1, '#8a4a22'], janGlasses: [Y, S3] };
/** Someone by their picture's name: what they wear, and how they're drawn. */
export const whoIs = (k: string): Who => JAN[k] ?? (k === 'mi' ? person(k) : theirs(person(k)));
export const drawn = (k: string) => (JAN[k] ? noSh(D[k]) : body(whoIs(k)));
const BITE = '<path d="M43.5 38h13a6.5 7 0 0 1-13 0z" fill="#7a2230"/>';
/** Eyes turned to the right, the learner's in their own colour. Not over their sunglasses. */
export const looking = (k: string) => {
  const l = k === 'mi' ? wearing() : null;
  if (l?.spec === 'sun') return drawn(k);
  const iris = (x: number) => (l?.eyes ? c(x + 1.2, 33.8, 2.3, IRIS[l.eyes]) + c(x + 1.4, 33.8, 1.1, INK) : c(x + 1.4, 33.8, 2, INK));
  return drawn(k) + [44.5, 55.5].map((x) => el(x, 33.8, 3.5, 3.2, '#fff') + iris(x)).join('');
};

/** Someone eating what's in their hand. */
const biting = (k: string, food: string, x: number, s: number) => {
  const [t, sk] = whoIs(k);
  return at(x, s, drawn(k) + BITE + g(49.5, 27, 0.38, noSh(food)) + sleeve('M74 74L90 75L80 61', t[0], t[1], 9) + c(78, 58.5, 5.6, sk[0]));
};
/** Someone eating from a bowl beside them. */
const fromBowl = (k: string, x: number, s: number, flip = 0) => {
  const [t, sk] = whoIs(k);
  const b = drawn(k) + BITE + sleeve('M72 72L88 76L89 62', t[0], t[1], 9) + st('M92 58L57 42M93 54L58 38', '#8a5a3b', 2.6) + c(57, 41, 3.6, Y[0]) + c(90, 58, 5.6, sk[0]);
  return flip ? `<g transform="translate(${2 * x} 0) scale(-1 1)">${at(x, s, b)}</g>` : at(x, s, b);
};
const table = (x: number, w: number, y = 80) => box(x, y, w, 6, 3, '#c4874f') + box(x + 6, y + 6, 6, 95 - y, 2, '#a0673f') + box(x + w - 12, y + 6, 6, 95 - y, 2, '#a0673f');
const FOOD = ['', 'burger', 'pizza', 'sandwich'];
const eats = (k: string, n: number) => (n % 4 ? biting(k, D[FOOD[n % 4]], 96, 1.04) : table(116, 74) + g(122, 23, 0.62, noSh(D.moku)) + fromBowl(k, 62, 1));

/* Animals. */
/** Where its mouth is, and whether it's drawn from the side: those face left. */
export const MOUTH: Record<string, [number, number, 1?]> = {
  soweli: [50, 43], cow: [27, 58, 1], fox: [49, 55], panda: [50, 45], dog: [30, 40, 1], rabbit: [50, 45],
  waso: [8, 43, 1], owl: [50, 51], duck: [8, 42, 1], chicken: [8, 34, 1], penguin: [50, 46], parrot: [23, 38, 1], flamingo: [15, 29, 1], flyer: [8, 51, 1],
  kala: [9, 58, 1], kalaBlue: [7, 50, 1], pipi: [50, 24], bee: [15, 60, 1], ant: [17, 58, 1], shark: [10, 58, 1], puffer: [10, 58, 1],
};
const EYES: Record<string, [number, number][]> = {
  soweli: [[41.5, 35.5], [58.5, 35.5]], cow: [[19, 39], [33.5, 38]], panda: [[41, 31], [59, 31]], owl: [[39, 39], [59, 39]],
};
const EYE = /<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#2a1636"\s*\/><circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#fff"\s*\/>/g;
/** The same animal with its eyes closed. col: the line's colour, on dark fur. */
export const shut = (k: string, b: string, col = k === 'panda' ? '#fff' : INK) => {
  if (!EYES[k]) return b.replace(EYE, (_, x, y, r) => st(`M${+x - +r * 1.2} ${y}q${+r * 1.2} ${+r * 1.1} ${+r * 2.4} 0`, INK, 2.2));
  const done = new Set<number>();
  return b.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*>/g, (m, x, y, r) => {
    const i = EYES[k].findIndex(([ex, ey]) => +r < 6.5 && Math.hypot(+x - ex, +y - ey) < 3);
    if (i < 0) return m;
    const w = k === 'owl' ? 6 : 3.4, [ex, ey] = EYES[k][i];
    return done.has(i) ? '' : (done.add(i), st(`M${ex - w + (k === 'owl' ? 1 : 0)} ${ey}q${w} ${w * 0.9} ${w * 2} 0`, k === 'cow' && i ? '#fff' : col, 2.3));
  });
};
/** An animal s times the usual size, standing at x, facing right (or left), and where its mouth is then. */
export const beast = (k: string, x: number, s: number, left = 0, b = creature(k), y = 101) => {
  const [mx, my, side] = MOUTH[k];
  const turn = !!side && !left;
  const top = y - 92 * s;
  return {
    b: sh(x, 24 * s, y) + (turn ? `<g transform="translate(${x + 50 * s} ${top}) scale(${-s} ${s})">${b}</g>` : g(x - 50 * s, top, s, b)),
    x: x + (turn ? 50 - mx : mx - 50) * s,
    y: top + my * s,
  };
};
const Z = (x: number, y: number, k: number) => st(`M${x} ${y}h${9 * k}l${-9 * k} ${11 * k}h${9 * k}`, INK, 3.4 * k);
export const zz = (x: number, y: number) => Z(x, y, 0.8) + Z(x + 12, y - 16, 1.15);
/** Where an animal sleeps, in one of four ways, w wide. */
export const bedding = (n: number, x: number, w: number) =>
  [
    () => box(x - w / 2, 88, w, 14, 7, B[0], B[1]),
    () => `<g transform="translate(${x} 0) scale(${w / 86} 1)">${box(-46, 44, 92, 50, 12, '#a585dc', P[0], 0.2)}${box(-50, 66, 100, 30, 9, '#c3a9ec', '#a585dc', 0.2)}${st('M-38 97v4M38 97v4', '#6b4226', 6)}</g>`,
    () => el(x, 95, w * 0.52, 8, '#5cc46d') + f(`M${x - w * 0.48} 95l3 -9 4 8zM${x + w * 0.4} 94l5 -9 3 9z`, '#3cb371'),
    () => box(x - w / 2, 87, w, 14, 7, P[0], P[1]) + [-0.42, 0, 0.42].map((d) => c(x + w * d, 94, 2.4, Y[0])).join(''),
  ][n % 4]();
/** A duck sleeps on the water and a parrot on its branch, whichever way the rest sleep (Joe, 2026-12-31: a duck's water was on a sofa). */
const OWN_BED: Record<string, string> = {
  duck: D.duck.replace(/<path d="M5 80q[\s\S]*$/, () => {
    const top = 'M-6 80q9.333-7 18.667 0t18.667 0 18.667 0 18.667 0 18.667 0T106 80';
    return f(`${top}v8a8 8 0 0 1-8 8H2a8 8 0 0 1-8-8z`, B[0]) + st(top, '#8accff', 3) + st('M14 89h16M58 90h20', '#8accff', 2.4);
  }),
  parrot: D.parrot + f('M84 76q2-13 14-13q0 12-14 13zM16 80q-12-1-14-11q12 0 14 11z', G[0]),
};
export const asleep = (k: string, x: number, s: number, n = 0, b = OWN_BED[k] ?? creature(k), col?: string) => {
  const a = beast(k, x, s, 1, shut(k, b, col), 97);
  // Beside its head, clear of its ears and of the splash of a colour.
  return (OWN_BED[k] ? '' : bedding(n, x, 104 * s)) + a.b.replace(/^<ellipse[^>]*>/, '') + (col ? zz(x + 50 * s, 44) : zz(x + 32 * s, 97 - 74 * s));
};
/** Someone asleep in bed: D.bed with their own head and their own colour of blanket. */
const HAIR_L = (h: string) => `<path d="M50 12C36 12 31 22 31 34C31 46 30 54 27 60C34 66 66 66 73 60C70 54 69 46 69 34C69 22 64 12 50 12z" fill="${h}"/>`;
export const inBed = (k: string) => {
  const [t, s, h = INK, l] = whoIs(k);
  // A blanket like the learner's own top would be confusing beside them.
  const cover = JAN[k] ? t : P;
  const beard = k === 'janBeard' ? D.janBeard.split(who(G, S1, '#8a4a22'))[1] : '';
  const hd = (l ? HAIR_L(h) : '') + head(s, h).replace(/<circle cx="(44.5|55.5)"[^>]*>/g, (_, x) => st(`M${+x - 3} 34q3 2.6 6 0`, INK, 2)) + beard;
  return D.bed
    .replace(/<circle cx="31" cy="48" r="11\.5"[\s\S]*?(?=<path d="M39 60C48)/, g(-6, 24, 0.74, hd))
    .replace('fill="#3aa0ff"', `fill="${cover[0]}"`)
    .replace('fill="#1f78d6"', `fill="${cover[1]}"`);
};

/** Someone nodding off where they sit. Drawn over their open eyes, so they stay the same person to `mine`. */
export const nodding = (k: string) => {
  const [, s] = whoIs(k);
  return drawn(k) + [44.5, 55.5].map((x) => c(x, 34, 2.7, s[0]) + st(`M${x - 3} 34q3 2.6 6 0`, INK, 2)).join('');
};

/** A drawing of something in the air. */
export const noShadow = (b: string) => b.replace(/^<ellipse[^>]*>/, '');

/* Looking: from someone's eyes to what they see. */
export const sight = (x1: number, y1: number, x2: number, y2: number) => st(`M${x1} ${y1}L${x2} ${y2}`, '#3aa0ff', 4.4, 'stroke-dasharray=".5 9"');
export const sees = (k: string, thing: string) => at(46, 1, looking(k)) + sight(70, 42, 104, 48) + thing;
export const target = (k: string, b = creature(k)) => beast(k, 150, 0.92, 1, b).b;
const beastSees = (k: string, thing: string) => {
  const a = beast(k, 48, 0.94);
  const side = MOUTH[k][2];
  // A cow looks out over its nose.
  return a.b + (k === 'cow' ? sight(92, 47, 106, 51) : sight(side ? a.x + 9 : 80, side ? a.y - 3 : 42, 106, 50)) + thing;
};
/** Many of an animal, no two in line. */
const flock = (b: string) => [[106, 4], [136, 1], [166, 6], [112, 36], [142, 34], [170, 39], [104, 70], [135, 68], [165, 71]].map(([x, y]) => g(x, y, 0.3, b)).join('');
/** A fish in a bowl of water. */
const GLASS = '<path d="M18 22C2 40 2 74 24 90H76C98 74 98 40 82 22z" fill="#cdeaff" stroke="#8fb9d6" stroke-width="3.5"/>';
export const bowled = (fish: string) => GLASS + '<path d="M12 34C2 52 6 76 25 88.500H75C94 76 98 52 88 34z" fill="#8fd0ff"/>' + fish + st('M14 22H86', '#8fb9d6', 5);

/* Listening: a hand behind the ear. */
const hears = (k: string) => {
  const [t, s] = whoIs(k);
  return drawn(k) + sleeve('M73 74L88 66L76 46', t[0], t[1], 9) + el(71, 37, 4.6, 7.5, s[0], 20);
};
const song = (x: number, y: number) => note(x, y, 0.8, '#8e5bd0') + note(x + 17, y - 9, 0.7, '#ff5a5f');

const LEAF = (x: number, y: number) => f(`M${x - 5} ${y}q8 -11 20 -5q-7 12 -20 5z`, '#3cb371') + st(`M${x - 2} ${y}q8 -3 14 -4`, '#2a9157', 1.6);
export const crumbs = (x: number, y: number, col: string) => c(x, y, 2.2, col) + c(x + 8, y + 7, 1.8, col) + c(x - 6, y + 9, 1.7, col);
/** A trough of water with its rim just under the mouth. */
const drinks = (k: string) => {
  const a = beast(k, 92, 1);
  const w = 34, y = a.y + 9;
  return a.b + f(`M${a.x - w} ${y}L${a.x - w + 7} 102H${a.x + w - 7}L${a.x + w} ${y}z`, '#a99ab8') + f(`M${a.x + w * 0.4} ${y}L${a.x + w * 0.3} 102H${a.x + w - 7}L${a.x + w} ${y}z`, '#8f7fa3') +
    el(a.x, y, w, 7, '#8f7fa3') + el(a.x, y, w - 4, 5, '#5bb8ff') + st(`M${a.x} ${a.y}v8`, '#ff7f96', 5) + `<ellipse cx="${a.x}" cy="${y + 0.5}" rx="10" ry="2.200" fill="none" stroke="#d5efff" stroke-width="1.6"/>`;
};
/** An animal with what it's eating at its mouth. */
const nibbles = (k: string, food: string, b = creature(k)) => {
  const a = beast(k, 50, 0.92, 1, b, 92);
  const side = MOUTH[k][2];
  // A leaf of a plant, not the pot it's in.
  if (!food) return a.b + LEAF(a.x - (side ? 9 : 7), a.y + (side ? 0 : 5)) + crumbs(a.x + (side ? 2 : 24), a.y + 20, '#3cb371');
  return a.b + g(a.x - (side ? 11 : 18), a.y - (side ? 12 : 4), 0.36, noSh(food)) + crumbs(a.x + (side ? 6 : 24), a.y + 24, '#e6c98a');
};
/** Someone eating from the bowl of rice in front of them. */
const ricing = (k: string) => {
  const [t, sk] = whoIs(k);
  return (
    drawn(k) + BITE + g(22, 55, 0.42, noSh(D.moku).replace(/<path d="M60 46L86 14[^>]*>/, '')) + sleeve('M72 72L88 76L89 62', t[0], t[1], 9) +
    st('M92 58L57 42M93 54L58 38', '#8a5a3b', 2.6) + c(57, 41, 3.6, Y[0]) + c(90, 58, 5.6, sk[0])
  );
};
/** Someone drinking from a mug. */
const sips = (k: string) => {
  const [t, sk] = whoIs(k);
  return drawn(k) + g(45, 27, 0.36, `<g transform="translate(91 0) scale(-1 1)">${noSh(D.mug)}</g>`) + sleeve('M74 74L90 70L78 54', t[0], t[1], 9) + c(75, 51, 5.4, sk[0]);
};
/** A drawing made to stand on the 108 high strip, moved into a word's own 100 × 100. */
const square = (b: string) => g(1.5, -5, 0.97, b);
D.eatBurger = square(biting('jan5', D.burger, 48, 0.98));
D.eatRabbit = D.rabbit + g(3, 45, 0.4, D.carrot) + crumbs(16, 80, '#ff9f1c');
const PLANTS = [...ALT.kasi];
D.drinkMug = sh(50, 27, 93) + sips('janGlasses');
D.drinkCat = g(-42, -3, 0.98, drinks('soweli'));

/**
 * moku as what someone does: them eating, or drinking, in place of a bowl of food (Joe, 2026-12-29: "in the context of
 * eating it should show eating pictures"). It's the same one as in the row beside it, since anyone else would be one more
 * person in the sentence. by: their pictures; food: the picture of what they eat, if it's said; tint: the animal's colour.
 * n: the way the picture above the row is drawn, so both have the same food (`eats`, `bothEat`).
 */
export const eatingAct = (by: string[], food?: string, tint?: string, n = 0): string => {
  const one = (k: string, any = FOOD[n % 4]) => {
    if (!MOUTH[k]) return sh(50, 27, 93) + (food === 'telo' || food === 'wave' ? sips(k) : food || any ? square(biting(k, D[food || any], 48, 0.98)).replace(/<ellipse[^>]*>/, '') : ricing(k));
    if (food === 'telo' || food === 'wave') return g(MOUTH[k][2] ? -34 : -42, MOUTH[k][2] ? 6 : -3, MOUTH[k][2] ? 0.88 : 0.98, drinks(k));
    return nibbles(k, PLANTS.includes(food ?? '') ? '' : D[food ?? 'moku'], tint ? tagged(k, tint) : undefined);
  };
  return by.length > 1 ? by.slice(0, 2).map((k, i) => g(i * 50, 24, 0.52, one(k, n % 2 ? FOOD[i + 1] : ''))).join('') : one(by[0]);
};

/** kalama as what someone does: the same one as in the row, with the sound they make (the rule is Joe's, of moku: see `eatingAct`). */
export const loudAct = (k: string, tint?: string): string => {
  if (!MOUTH[k]) return sh(32, 24) + g(-13, 10, 0.89, drawn(k) + BITE) + waves(66, 47, 1);
  return beast(k, 40, 0.76, 0, tint ? tagged(k, tint) : undefined, 92).b + waves(80, 44, 0.85);
};
D.sing = sh(32, 24) + g(-13, 10, 0.89, who(P, S3, INK, 1) + BITE) + note(66, 48, 1, B[0]) + note(82, 76, 0.85, O[0]);
D.beeLoud = loudAct('bee');

/** Gives a sentence its picture. */
export const add = (s: string, draw: Draw, ...four: string[]) => (TOGETHER[s] = { draw, four });
const people4 = (rest: (i: number) => string) => ['jan', 'jan5', 'janBeard', 'janGlasses'].map((k, i) => `${k} ${rest(i)}${i}`);

/* li, mi and sina. */
add('jan li moku', (p, n) => eats(p.jan, n), ...people4(() => ''));
add('mi moku', (p, n) => eats(p.mi, n), 'mi 0', 'mi 1', 'mi 2', 'mi 3');
const bothEat = (p: Record<string, string>, n: number) =>
  n % 2
    ? biting(p.mi, D.burger, 50, 0.92) + biting(p.sina, D.pizza, 146, 0.92)
    : table(66, 68) + g(74, 28, 0.55, noSh(D.moku)) + fromBowl(p.mi, 34, 0.82) + fromBowl(p.sina, 166, 0.82, 1);
add('mi en sina li moku', bothEat, 'mi sina 0', 'mi sina2 1', 'mi sina 1', 'mi sina2 0');
add('jan li lape', (p) => g(48, 3, 1.05, inBed(p.jan)), ...people4(() => ''));
add('sina lape', (p, n) => pointing(p.sina) + (n % 2 ? at(138, 1, nodding(p.sina)) + zz(164, 40) : g(97, 8, 1, inBed(p.sina))), 'sina 0', 'sina2 1', 'sina 1', 'sina2 0');
add('soweli li lape', (p, n) => asleep(p.soweli, 96, 0.94, n), 'soweli 0', 'cow 2', 'fox 3', 'panda 1');
add('waso li lape', (p, n) => asleep(p.waso, 96, 0.92, n), 'waso 0', 'owl 1', 'parrot 3', 'flamingo 2');
add('soweli pimeja li lape', (_, n) => asleep('soweli', 96, 0.94, n, tagged('soweli', 'pimeja'), '#ffd02e'), 'soweli 0', 'soweli 1', 'soweli 2', 'soweli 3');
add('waso tu li lape', (p, n) => asleep(p.waso, 52, 0.78, n) + asleep(p.waso, 142, 0.78, n), 'waso 0', 'owl 1', 'parrot 3', 'flamingo 2');
add('soweli en waso li lape', (p, n) => asleep(p.soweli, 52, 0.82, n) + asleep(p.waso, 144, 0.74, n), 'soweli waso 0', 'fox owl 3', 'panda parrot 1', 'cow flamingo 2');

/* Eating something. */
add('jan li moku e kili', (p) => biting(p.jan, D[p.kili], 96, 1.04), 'jan kili 0', 'jan5 pear 0', 'janBeard kiwi 0', 'janGlasses tomato 0');
add('soweli li moku e telo', (p) => drinks(p.soweli), 'soweli telo 0', 'fox telo 0', 'cow telo 0', 'panda telo 0');
add('waso li moku e kasi', (p) => { const a = beast(p.waso, 56, 0.94), side = MOUTH[p.waso][2]; return a.b + sh(148, 20, 101) + g(104, 14, 0.94, noSh(D[p.kasi])) + LEAF(a.x - (side ? 0 : 7), a.y + (side ? 0 : 5)) + crumbs(a.x + (side ? 6 : 30), a.y + 14, '#3cb371'); },
  'waso kasi 0', 'duck monstera 0', 'owl bush 0', 'flamingo kasi 0');
add('waso li moku e pipi', (p) => { const a = beast(p.waso, 74, 1); const side = MOUTH[p.waso][2]; return a.b + g(a.x - (side ? 8 : 20), a.y - (side ? 16 : 1), 0.4, noSh(D[p.pipi])); }, 'waso pipi 0', 'flamingo ant 0', 'owl bee 0', 'duck pipi 0');
add('waso pimeja li moku e kili', (p) => { const a = beast('waso', 62, 0.96, 0, tagged('waso', 'pimeja')); return sh(136, 20, 101) + g(94, 34, 0.73, noSh(D[p.kili])) + a.b + crumbs(a.x - 4, 84, '#e6c98a'); }, 'waso kili 0', 'waso pear 0', 'waso tomato 0', 'waso kiwi 0');

/* Looking at something. */
add('jan li lukin e waso', (p) => sees(p.jan, target(p.waso)), 'jan waso 0', 'jan5 owl 0', 'janBeard duck 0', 'janGlasses flamingo 0');
add('soweli li lukin e waso', (p) => beastSees(p.soweli, target(p.waso)), 'soweli waso 0', 'fox flamingo 0', 'cow duck 0', 'panda parrot 0');
add('waso li lukin e kili', (p) => beastSees(p.waso, sh(148, 22, 101) + g(108, 21, 0.86, noSh(D[p.kili]))), 'waso kili 0', 'duck pear 0', 'owl tomato 0', 'flamingo kiwi 0');
/** Someone waving. */
const waving = (k: string) => {
  const [t, sk] = whoIs(k);
  return drawn(k) + sleeve('M73 74L88 68L88 50', t[0], t[1], 9) + c(88, 43, 5.8, sk[0]) + st('M84 40l-3-6M88 38v-7M92 40l3-6', sk[0], 3.4) + st('M99 34q5 6 3 13', INK, 2.6);
};
add('mi lukin e sina', (p, n) => sees(p.mi, at(n % 2 ? 142 : 150, 1, (n % 2 ? waving : drawn)(p.sina))), 'mi sina 0', 'mi sina2 1', 'mi sina 1', 'mi sina2 0');
/** The blue bird on the ground, up a tree, on a roof, or seen through binoculars. */
add('mi lukin e waso laso', (p, n) => {
  const bird = tagged('waso', 'laso'), up = g(118, 3, 0.62, noSh(bird));
  if (n % 4 === 1) return sees(p.mi, sh(150, 24, 101) + g(108, 40, 0.67, noSh(D.tree)) + up);
  if (n % 4 === 2) return sees(p.mi, sh(150, 30, 101) + g(111, 42, 0.65, noSh(D.tomo)) + up);
  const [t, s] = whoIs(p.mi);
  if (n % 4 === 3)
    return at(46, 1, drawn(p.mi) + g(33, 17, 0.36, D.binoc) + sleeve('M28 72L20 60L33 44', t[0], t[1], 9) + sleeve('M72 72L80 60L67 44', t[0], t[1], 9) + c(35, 40, 5, s[0]) + c(65, 40, 5, s[1])) + sight(76, 38, 104, 48) + target('waso', bird);
  return sees(p.mi, target('waso', bird));
}, 'mi waso 0', 'mi waso 1', 'mi waso 2', 'mi waso 3');
D.rainbow = g(0, 8, 1, [R, O, Y, G, B, P].map((a, i) => `<path d="M${10 + i * 5.6} 78a${40 - i * 5.6} ${46 - i * 5.6} 0 0 1 ${80 - i * 11.2} 0" fill="none" stroke="${a[0]}" stroke-width="6"/>`).join('') + el(20, 79, 16, 8, '#e6eef7') + el(80, 79, 16, 8, '#e6eef7'));
SENT_ALT.kule = ['kule', 'palette', 'rainbow'];
add('mi lukin e kule', (p) => sees(p.mi, g(106, 10, 0.9, D[p.kule])), 'mi kule 0', 'mi palette 0', 'mi rainbow 0', 'mi crayons 0');
add('mi lukin e waso mute', (p) => sees(p.mi, flock(creature(p.waso))), 'mi waso 0', 'mi duck 0', 'mi parrot 0', 'mi flamingo 0');
add('jan en soweli li lukin e waso', (p) => at(30, 0.9, looking(p.jan)) + beast(p.soweli, 86, 0.6).b + sight(52, 40, 122, 40) + sight(116, 64, 128, 58) + beast(p.waso, 163, 0.72, 1).b, 'jan soweli waso 0', 'jan5 fox owl 0', 'janBeard panda duck 0', 'janGlasses cow parrot 0');
add('soweli li lukin e kala', (p) => beastSees(p.soweli, sh(152, 30, 101) + g(107, 17, 0.92, bowled(g(20, 28, 0.6, D[p.kala])))), 'soweli kala 0', 'fox kalaBlue 0', 'panda kala 0', 'cow kalaBlue 0');

/* Hearing. */
add('mi kute e waso', (p) => at(46, 1, hears(p.mi)) + beast(p.waso, 158, 0.84, 1).b + song(100, 40), 'mi waso 0', 'mi flamingo 0', 'mi duck 0', 'mi parrot 0');
add('sina kute e kalama', (p) => g(-15, 0, 1, pointing(p.sina)) + at(112, 0.92, hears(p.sina)) + (p.kalama === 'drum' ? g(147, 44, 0.5, noSh(D.drum)) + st('M160 40l-4-9M172 38v-10M184 40l4-9', B[0], 4) : `<g transform="translate(200 24) scale(-.56 .56)">${D.kalama}</g>`), 'sina kalama 0', 'sina2 drum 0', 'sina drum 0', 'sina2 kalama 0');

/* Having more than one. */
/** One on each open hand, arms held out. */
export const twoPalms = (k: string, thing: string, other = thing) => {
  const [t, s] = whoIs(k);
  const arm = sleeve('M71 74L80 83L92 76', t[0], t[1], 9) + st('M97 71.500H118', s[0], 6.5) + c(97, 72, 5.4, s[0]);
  const one = 0.6, y = 69 - 91 * one;
  return at(100, 1, drawn(k) + arm + `<g transform="translate(100 0) scale(-1 1)">${arm}</g>` + g(112 - 50 * one, y, one, thing) + g(-12 - 50 * one, y, one, other));
};
add('mi jo e soweli tu', (p) => twoPalms(p.mi, noSh(D[p.soweli])), 'mi soweli 0', 'mi fox 0', 'mi panda 0', 'mi rabbit 0');
add('mi jo e kala tu', (p) => at(100, 1.08, inHands(0.5, 44)(whoIs(p.mi), bowled(g(12, 30, 0.42, D[p.kala]) + g(46, 50, 0.42, D[p.kala])))), 'mi kala 0', 'mi kalaBlue 0', 'mi puffer 0', 'mi shark 0');
/** Too many of a thing to count, heaped up. */
export const pile = (b: string) => [[26, 4], [50, 4], [14, 28], [38, 27], [62, 28], [2, 52], [26, 53], [50, 53], [74, 52]].map(([x, y]) => g(x - 6, y, 0.38, b)).join('');
// The 1 beside them is the row's: "Maybe need the 1 in the big picture too" (Joe, 2027-01-01).
add('jan wan li jo e kili mute', (p) => at(100, 1.08, inHands(0.5, 46, p.kili)(whoIs(p.jan), pile(noSh(D[p.kili]))).replace(body(whoIs(p.jan)), drawn(p.jan))) + one(139, 42, 46), 'jan kili 0', 'jan5 pear 0', 'janBeard kiwi 0', 'janGlasses tomato 0');

/* Telling someone to. */
const flip = (b: string) => `<g transform="translate(200 0) scale(-1 1)">${b}</g>`;
add('o pana e kili', (p) => at(40, 0.86, who(R, S1) + sleeve('M72 72L86 78L96 70', R[0], R[1], 9) + st('M99 68L108 64', S1[0], 6)) + g(52, -3, 0.44, HP.o) + flip(at(46, 0.9, onPalm(0.42)([Y, S3, INK, 1], D[p.kili]))) + arr(112, 36, 92, 48, 4, INK, 8), 'kili 0', 'pear 0', 'tomato 0', 'kiwi 0');
