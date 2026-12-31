/**
 * Wrong pictures for a sentence whose words are known well, heard or read. Each says one word differently, and no two change the same word, so
 * every word said fits a wrong picture too (Joe, 2026-12-31: "you can hear one word you know and know the sentence from
 * the pics"; the same for reading, "for consistency"). They needn't be sentences of the course: they're only ever drawn, as a row of pictures.
 */
import { COLOURS, COUNTS, LESSONS, SCENED, SHOWN_AS, doingIn } from './content';
import { PARTICLES } from './path';
import { shuffle, type Rng } from './rng';
import { alsoTrue, clash } from './sentences';

const ANIMALS = ['soweli', 'waso', 'kala', 'pipi', 'akesi'];
const ME = ['mi', 'sina'];
const PEOPLE = [...ME, 'ona', 'jan', 'meli', 'mije', 'mama'];
/** Those drawn eating, or making a sound. */
const EATERS = ['mi', 'sina', 'ona', 'jan', 'soweli', 'waso', 'kala', 'pipi'];
const FOOD = ['kili', 'telo', 'pan', 'kala', 'pipi', 'kasi'];
const HELD = ['kili', 'telo', 'pan', 'lipu', 'sike', 'linja', 'len', 'ilo', 'poki', 'kasi', 'soweli', 'waso', 'kala', 'pipi'];
const BODY = ['noka', 'luka', 'lawa', 'uta', 'kute'];
const SIDES = ['insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi'];
/** Things that can be given a colour. A test in the web app checks they're drawn in it. */
const PAINTABLE = ['kili', 'soweli', 'waso', 'tomo', 'len', 'sike', 'kasi'];
const PREDICATES = [['lape', 'moku', 'pali', 'tawa', 'lukin'], ['pona', 'ike'], ['suli', 'lili'], ['sama', 'ante']];

/** The words that could be said in place of word i and still make a picture that could be: no apple that eats. */
function swaps(ws: string[], i: number): string[] {
  const [w, before, after] = [ws[i], ws[i - 1], ws[i + 1]];
  if (COLOURS.includes(w)) return COLOURS;
  // (nanpa wan has a picture of its own, and no other place has.)
  if (COUNTS.includes(w)) return before === 'nanpa' ? [] : ['wan', 'tu', 'mute'];
  const last = ws[ws.length - 1];
  // "waso li laso", too.
  const said = COLOURS.includes(after) || (after === 'li' && COLOURS.includes(last));
  const coloured = (l: string[]) => (said ? l.filter((x) => PAINTABLE.includes(x)) : l);
  if (SIDES.includes(w)) return before === 'lon' ? SIDES : [];
  // What's done to something.
  if (after === 'e') {
    const what = ws[i + 2];
    // Said to someone (o), moku would be drawn as food.
    if (!['moku', 'lukin', 'jo', 'pana', 'alasa', 'olin', 'wile'].includes(w) || ws[0] === 'o') return [];
    // (Nobody has a person, or gives one away.)
    return ['lukin', ...(PEOPLE.includes(what) ? [] : ['jo', 'pana']), // (Whoever eats a thing has it.)
      ...(FOOD.includes(what) && w !== 'jo' ? ['moku'] : []), ...(ANIMALS.includes(what) ? ['alasa'] : [])];
  }
  // What it's done to.
  if (before === 'e' || before === 'anu') {
    const verb = ws[ws.indexOf('e') - 1];
    if (verb === 'open') return ['uta', 'poki', 'lipu'];
    if (verb === 'pakala') return ['ilo', 'poki', 'lipu', 'sike', 'linja'];
    if (BODY.includes(w)) return BODY;
    if (verb === 'olin') return PEOPLE.includes(w) ? ['mama', 'soweli', 'waso'] : [];
    // No dead apple, and no cold ball of wool.
    if (after === 'moli') return ANIMALS;
    return HELD.includes(w) ? coloured(verb === 'moku' || after === 'lete' || after === 'seli' ? FOOD : HELD) : [];
  }
  // Whose it is.
  if (i === ws.length - 1 && ME.includes(w)) return ME;
  // Where.
  if (SIDES.includes(before) || (i > 1 && ['lon', 'tan'].includes(before))) return ['tomo', 'kasi', 'poki', 'kili'].includes(w) ? ['tomo', 'kasi', 'poki', 'kili'] : [];
  // Who, and what a thing in a place is.
  if (i === 0 || before === 'en') {
    const who = [...PEOPLE, ...ANIMALS];
    if (who.includes(w)) return said || COUNTS.includes(after) || after === 'nanpa' ? coloured([...ANIMALS, 'jan']) : who;
    if (ws.includes('lon') && HELD.includes(w)) return HELD;
    return PAINTABLE.includes(w) && [...COLOURS, 'suli', 'lili', 'pona', 'ike'].includes(last) && ws.length === 3 ? PAINTABLE : [];
  }
  const l = i === ws.length - 1 ? (PREDICATES.find((x) => x.includes(w)) ?? []) : [];
  // Told to eat, moku would be drawn as food.
  return ws[0] === 'o' ? l.filter((x) => x !== 'moku') : l;
}

export interface Near {
  /** Which word of the sentence is another one. */
  at: number;
  /** That other word. */
  w: string;
  s: string;
}

const NEAR = new Map<string, readonly Near[]>();

/** Every sentence one word away from `s` whose picture could be a wrong choice for it. None if it's drawn as one scene, as the others would be rows. */
export function nearMisses(s: string): readonly Near[] {
  let v = NEAR.get(s);
  if (!v) NEAR.set(s, (v = SCENED.has(s) || SHOWN_AS[s] ? [] : work(s)));
  return v;
}

function work(s: string): Near[] {
  const ws = s.split(' ');
  return ws.flatMap((old, at) =>
    swaps(ws, at).flatMap((w): Near[] => {
      if (ws.includes(w) || clash(w, old)) return [];
      const to = ws.map((x, i) => (i === at ? w : x));
      // mi and sina take no li; anyone else does. (With en, there's one anyway.)
      if (at === 0 && ws[1] !== 'en' && ME.includes(w) !== ME.includes(old)) {
        if (ME.includes(old)) to.splice(1, 0, 'li');
        else if (to[1] === 'li') to.splice(1, 1);
        else return [];
      }
      const x = to.join(' ');
      // Someone drinking is only drawn in their own colour: a black bird turned blue at the water.
      const does = to.map((_, i) => doingIn(to, i));
      if (does.some((d) => d && (d.by.some((b) => !EATERS.includes(b)) || (d.c && d.e === 'telo')))) return [];
      return SCENED.has(x) || alsoTrue(s, x) ? [] : [{ at, w, s: x }];
    }),
  );
}

/** Two wrong pictures with a different word of `s` changed in each, by words in `ok`. Null if there aren't two. */
export function twoNear(s: string, ok: ReadonlySet<string>, rng: Rng): string[] | null {
  const near = shuffle(nearMisses(s).filter((x) => ok.has(x.w)), rng);
  const b = near.find((x) => x.at !== near[0].at);
  return b ? [near[0].s, b.s] : null;
}

/**
 * The two closest wrong pictures there are: `twoNear`, or to make up for those missing, the most alike of the sentence's
 * own lesson, whose sentences are known to be told apart, and only then any from `from`: over the whole path, the most
 * alike were often also true, or a wide story scene beside rows (code review).
 */
export function closest(s: string, from: readonly string[], ok: ReadonlySet<string>, rng: Rng): string[] {
  const two = twoNear(s, ok, rng);
  if (two) return two;
  const near = shuffle(nearMisses(s).filter((x) => ok.has(x.w)), rng).map((x) => x.s);
  const ws = new Set(s.split(' ').filter((w) => !PARTICLES.has(w)));
  const like = (x: string) => new Set(x.split(' ').filter((w) => ws.has(w))).size;
  const fits = (l: readonly string[], drawnAlike = true) =>
    shuffle(l.filter((x) => x !== s && (!drawnAlike || SCENED.has(x) === SCENED.has(s)) && x.split(' ').every((w) => ok.has(w)) && !near.includes(x) && !alsoTrue(s, x)), rng);
  const lines = [...LESSONS.values()].filter((l) => !l.chk && !l.mix && !l.prac && l.s).map((l) => l.s!);
  const own = lines.filter((l) => l.includes(s)).flat();
  // Then a scene from another lesson, where this is the only one in its own; and then anything, so there's always a choice.
  const rest = [...new Set([...fits(own).sort((x, y) => like(y) - like(x)), ...fits(from), ...fits(lines.flat()), ...fits(from, false)])];
  return [...near.slice(0, 1), ...rest, ...near.slice(1)].slice(0, 2);
}
