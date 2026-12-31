/**
 * Wrong pictures for a sentence that's only heard. Each says one word differently, and no two change the same word, so
 * every word said fits a wrong picture too (Joe, 2026-12-31: "you can hear one word you know and know the sentence from
 * the pics"). They needn't be sentences of the course: they're only ever drawn, as a row of pictures.
 */
import { COLOURS, COUNTS, SCENED, SHOWN_AS, doingIn } from './content';
import { alsoTrue, clash } from './sentences';

const ANIMALS = ['soweli', 'waso', 'kala', 'pipi', 'akesi'];
const ME = ['mi', 'sina'];
const PEOPLE = [...ME, 'ona', 'jan', 'meli', 'mije', 'mama'];
/** Those drawn eating, whoever they are in the sentence. */
const EATERS = ['mi', 'sina', 'ona', 'jan', 'soweli', 'waso', 'kala', 'pipi'];
const FOOD = ['kili', 'telo', 'pan', 'kala', 'pipi', 'kasi'];
const HELD = ['kili', 'telo', 'pan', 'lipu', 'sike', 'linja', 'len', 'ilo', 'poki', 'kasi', 'soweli', 'waso', 'kala', 'pipi'];
const BODY = ['noka', 'luka', 'lawa', 'uta', 'kute'];
const SIDES = ['insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi'];
/** Things that can be given a colour. A test in the web app checks they're drawn in it. */
const PAINTABLE = ['kili', 'soweli', 'waso', 'tomo', 'len', 'sike', 'kasi'];
const PREDICATES = [['lape', 'moku', 'pali', 'tawa', 'lukin'], ['pona', 'ike'], ['sama', 'ante']];

/** The words that could be said in place of word i and still make a picture that could be: no apple that eats. */
function swaps(ws: string[], i: number): string[] {
  const [w, before, after] = [ws[i], ws[i - 1], ws[i + 1]];
  if (COLOURS.includes(w)) return COLOURS;
  // (nanpa wan has a picture of its own, and no other place has.)
  if (COUNTS.includes(w)) return before === 'nanpa' ? [] : ['wan', 'tu', 'mute'];
  const coloured = (l: string[]) => (COLOURS.includes(after) ? l.filter((x) => PAINTABLE.includes(x)) : l);
  if (SIDES.includes(w)) return before === 'lon' ? SIDES : [];
  // What's done to something.
  if (after === 'e') {
    const what = ws[i + 2];
    // Said to someone (o), moku would be drawn as food.
    if (!['moku', 'lukin', 'jo', 'pana', 'alasa', 'olin', 'wile'].includes(w) || ws[0] === 'o') return [];
    // (Nobody gives a person away.)
    return ['lukin', 'jo', ...(PEOPLE.includes(what) ? [] : ['pana']), ...(FOOD.includes(what) ? ['moku'] : []), ...(ANIMALS.includes(what) ? ['alasa'] : [])];
  }
  // What it's done to.
  if (before === 'e' || before === 'anu') {
    if (BODY.includes(w)) return BODY;
    const verb = ws[ws.indexOf('e') - 1];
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
    if (who.includes(w)) return COLOURS.includes(after) || COUNTS.includes(after) || after === 'nanpa' ? coloured([...ANIMALS, 'jan']) : who;
    return ws.includes('lon') && HELD.includes(w) ? HELD : [];
  }
  return i === ws.length - 1 ? (PREDICATES.find((l) => l.includes(w)) ?? []) : [];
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
      const eats = doingIn(to, to.indexOf('moku'));
      // Someone drinking is only drawn in their own colour: a black bird turned blue at the water.
      if (to.includes('moku') && eats && (eats.by.some((b) => !EATERS.includes(b)) || (eats.c && eats.e === 'telo'))) return [];
      return SCENED.has(x) || alsoTrue(s, x) ? [] : [{ at, w, s: x }];
    }),
  );
}
