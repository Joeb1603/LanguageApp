/** Typing a whole sentence: which sentences are ready for it, and which answers count. */
import { COLOURS, COUNTS, LESSONS, NOUN, NUMBERS, PH, PICTURED, coloursIn, countsIn } from './content';
import { PARTICLES } from './path';
import { full, norm } from './text';

/**
 * The kind of sentence, by its particles: "jan li moku" and "tomo li suli" are both "_ li _". A sentence is typed
 * whole only once one of its kind has been built from blocks (Joe, 2026-12-22).
 */
export const sentenceKind = (s: string): string =>
  s
    .split(' ')
    .map((w) => (['li', 'e', 'en', 'o', 'a', 'lon', 'tan', 'kepeken', 'la', 'anu', 'taso', 'pi'].includes(w) ? w : '_'))
    .join(' ');

/**
 * Words that are just as true of another word's picture: fruit is food, and "me" and "you" are people. Typing a
 * sentence with one of these is right too (Joe, 2026-12-23: "kili li pona" beside "moku li pona").
 */
const ALSO_TRUE: Record<string, string[]> = { kili: ['moku'], mi: ['jan'], sina: ['jan'], ona: ['jan'], ale: ['mute'],
  // An animal's sound is a sound, and a fish is food.
  mu: ['kalama'], kala: ['moku'],
  // Going away is going.
  weka: ['tawa'],
  // What's dirty is bad.
  jaki: ['ike'],
  // Whoever they are, they're a person, and bread is food.
  mama: ['jan', 'meli'], meli: ['jan'], mije: ['jan'], kulupu: ['jan', 'jan mute'], pan: ['moku'], esun: ['tomo'],
  // So is what's broken or dead.
  pakala: ['ike'], moli: ['ike'],
};

/**
 * The colours each thing is drawn in when its sentence says none, whichever of its pictures shows (an apple or a pear).
 * Saying that colour too is right: "waso pimeja li moku e kili loje" beside a red apple.
 */
const DRAWN: Record<string, string[]> = {
  kili: ['loje', 'laso'], kasi: ['laso'], telo: ['laso'], waso: ['laso', 'jelo', 'loje'],
  soweli: ['loje', 'jelo', 'walo', 'pimeja'], tomo: ['loje', 'jelo', 'walo'],
  kala: ['loje', 'jelo', 'laso', 'walo'], pipi: ['loje', 'jelo', 'pimeja'], akesi: ['laso'],
  len: ['loje'], sike: ['loje'], lipu: ['walo', 'laso'], mun: ['jelo'], mani: ['laso'],
};

/** Whether a colour, or wan, could also be said of something in the sentence that has none: one apple is drawn as "kili". */
export const drawnToo = (colour: string, words: string[]): boolean => {
  if (colour === 'wan') {
    const n = countsIn(words);
    return words.some((w, i) => NOUN.includes(w) && !n[i]);
  }
  const said = coloursIn(words);
  return words.some((w, i) => !said[i] && !!DRAWN[w]?.includes(colour));
};

/** The sentence, and the same with the colours its things are drawn in, or with wan said of a thing there's one of. */
function withDrawn(s: string): string[] {
  const words = s.split(' ');
  const said = coloursIn(words);
  const many = countsIn(words);
  const one = (i: number) => NOUN.includes(words[i]) && !many[i];
  // What can be added after a word: a thing's colour, wan, or both, and wan after the colour it's already given.
  const more = (w: string, i: number): string[][] => {
    if (COLOURS.includes(w)) return one(i - 1) ? [['wan']] : [];
    const c = said[i] ? [] : (DRAWN[w] ?? []).map((x) => [x]);
    return one(i) && !COLOURS.includes(words[i + 1]) ? [...c, ['wan'], ...c.map((x) => [...x, 'wan'])] : c;
  };
  return words
    .reduce<string[][]>((out, w, i) => out.flatMap((o) => [[...o, w], ...more(w, i).map((c) => [...o, w, ...c])]), [[]])
    .map((w) => w.join(' '));
}

/**
 * Every sentence that's true of the picture for `s`, `s` first: with words from ALSO_TRUE in place of its own, and
 * said another way. "tomo li suli" is also "ni li tomo suli" (this is a big house; "ni li telo" already counts for a
 * lone word), and someone eating is also "jan li moku e moku" (eats food).
 */
export function sameSentences(s: string): readonly string[] {
  let v = SAME.get(s);
  if (!v) SAME.set(s, (v = theyAre(s) ? [...allSame(s), ...allSame(s.replace(/\bona\b/, 'jan tu'))] : allSame(s)));
  return v;
}

/** In the story of two people, ona is them: "jan tu li pali e tomo lili" is right too. */
const theyAre = (s: string): boolean => /\bona\b/.test(s) && !!LESSONS.get('toki-jan')?.s?.includes(s);

/**
 * Sentences that are also true of a story's scene: a cat that wants a fish wants food, and one looking at a tank of
 * fish is looking at fish.
 */
const STORY_ALSO: Record<string, string> = {
  'soweli li lukin e kala': 'soweli li lukin e poki pi kala lili',
  'kasi li lon ma': 'jan tu li lon ma pi kasi mute',
  'tenpo suno la soweli li wile moku': 'soweli li wile e kala taso poki li suli',
  'soweli li lukin e poki pi kala lili': 'soweli li wile e kala taso poki li suli',
  'tenpo suno la ona li pilin pona': 'jan tu li lon ma pi kasi mute',
};

/** Worked out once each: choosing a lesson's wrong answers asks thousands of times. */
const SAME = new Map<string, readonly string[]>();

function allSame(s: string): string[] {
  // Each side of taso can be said its own way. There ona is what the first side is about, not just anyone.
  const but = /^(.+) taso (.+)$/.exec(s);
  if (but) {
    const right = but[2].startsWith('ona ') ? [but[2], but[2].replace('ona', but[1].split(' ')[0])] : sameSentences(but[2]);
    return sameSentences(but[1]).flatMap((x) => right.map((y) => `${x} taso ${y}`));
  }
  const swaps = s.split(' ').reduce<string[][]>((out, w) => out.flatMap((o) => [w, ...(ALSO_TRUE[w] ?? [])].map((x) => [...o, x])), [[]]);
  const out = swaps.map((w) => {
    // mi and sina take no li; the word in their place does.
    // ("mi en sina li moku" has its li already.)
    const bare = /^(mi|sina) (?!en )/.test(s) && w[0] === 'jan';
    return (bare ? ['jan', 'li', ...w.slice(1)] : w).join(' ');
  })
    .map((x) => x.replace(/ la jan (?!(?:li|tu) )/, ' la jan li '))
    // Something broken is bad, but breaking it isn't "mi ike e ilo".
    .filter((x, i) => !i || !/ ike e /.test(x) || / ike e /.test(s));
  // Two joined by en can be said either way round, and one of a thing needn't be counted.
  for (const x of [...out]) {
    const e = /^(\S+) en (\S+)( .*)$/.exec(x);
    if (e) out.push(`${e[2]} en ${e[1]}${e[3]}`);
    // "This is a big box of apples" without "this is", or with what describes it the other way round (pi changes that).
    const thing = /^ni li (\S+) (?:(\S+) (\S+)|(pi .+))$/.exec(x);
    if (thing && (thing[4] || !COLOURS.includes(thing[2]))) out.push(x.slice(6), ...(thing[4] ? [] : [`ni li ${thing[1]} ${thing[3]} ${thing[2]}`, `${thing[1]} ${thing[3]} ${thing[2]}`]));
    // "I work by day", said the other way round, or without tenpo.
    const la = /^tenpo (\S+) la (.*)$/.exec(x);
    if (la) {
      out.push(`${la[2]} lon tenpo ${la[1]}`);
      if (la[1] === 'suno' || la[1] === 'pimeja') out.push(`${la[1]} la ${la[2]}`);
    }
    // This or that is that or this, with an e each or one between them.
    const or = /^(.*) (e) (\S+) anu (\S+)$/.exec(x);
    if (or) for (const [a, b] of [[or[3], or[4]], [or[4], or[3]]]) out.push(`${or[1]} e ${a} anu ${b}`, `${or[1]} e ${a} anu e ${b}`);
    // Beside goes both ways: I'm beside you, so you're beside me.
    const by = /^(\S+?)(?: li)? lon poka (\S+)$/.exec(x);
    if (by) out.push(`${by[2]}${/^(mi|sina)$/.test(by[2]) ? '' : ' li'} lon poka ${by[1]}`);
    // Two alike: each is like the other.
    const like = /^(\S+) en (\S+) li sama$/.exec(x) ?? /^(\S+)(?: li)? sama (\S+)$/.exec(x);
    if (like) for (const [a, b] of [[like[1], like[2]], [like[2], like[1]]]) out.push(`${a} en ${b} li sama`, `${a}${/^(mi|sina)$/.test(a) ? '' : ' li'} sama ${b}`);
    const unlike = /^(\S+) en (\S+) li ante$/.exec(x);
    if (unlike) out.push(`${unlike[1]} en ${unlike[2]} li sama ala`, `${unlike[2]} en ${unlike[1]} li sama ala`);
    const w = x.split(' ');
    const i = w.findIndex((k, j) => k === 'wan' && j > 0 && !['nanpa', 'li', 'e', 'en', 'o'].includes(w[j - 1]));
    if (i > 0) out.push(w.filter((_, j) => j !== i).join(' '));
  }
  for (const x of [...out]) {
    // A bird up in the air is up high.
    if (/^waso .*li lon kon$/.test(x)) out.push(x.replace('kon', 'sewi'));
    if (/^waso .*li lon sewi$/.test(x)) out.push(x.replace('sewi', 'kon'));
    const w = x.split(' ');
    if (sentenceKind(x) === '_ li _' && w[0] !== 'ni' && w[0] !== 'ona') out.push(`ni li ${w[0]} ${w[2]}`);
    if (!w.includes('e') && w[w.length - 1] === 'moku') out.push(`${x} e moku`);
    // Wanting to eat an apple is wanting the apple.
    const eat = /^(.* wile( ala)?) moku(?: e (.+))?$/.exec(x);
    if (eat) out.push(`${eat[1]} e ${eat[3] ?? 'moku'}`);
    // Wanting to sleep is wanting sleep.
    if (/ wile( ala)? (?!e |ala$)\S+$/.test(x)) out.push(x.replace(/ (\S+)$/, ' e $1'));
    // Feeling good, or feeling a good thing.
    if (/ pilin (?!e )\S+$/.test(x)) out.push(x.replace(' pilin ', ' pilin e '));
    // Using a thing: with e or without, where kepeken is what's done ("mi pali kepeken ilo" takes none).
    if (/^(o|mi|sina|\S+ li) kepeken [^e]/.test(x)) out.push(x.replace('kepeken ', 'kepeken e '));
    // "sina o pana" is telling someone too, and "a pona" is as glad as "pona a".
    if (w[0] === 'o') out.push(`sina ${x}`);
    // Telling someone needn't say who.
    if (w[1] === 'o') out.push(w.slice(1).join(' '));
    if (w[w.length - 3] === 'kute' && w[w.length - 2] === 'e') out.push(...heard(w[w.length - 1]).map((h) => [...w.slice(0, -1), h].join(' ')));
    if (w.length > 1 && w[w.length - 1] === 'a') out.push(['a', ...w.slice(0, -1)].join(' '));
  }
  return [...new Set([...out, ...out.flatMap(withDrawn)])];
}

/** What's heard is a sound too: "mi kute e waso" is also "mi kute e kalama", and an animal's is mu. */
const heard = (thing: string): string[] => [...(thing === 'kalama' ? [] : ['kalama']), ...(['soweli', 'waso', 'akesi'].includes(thing) ? ['mu'] : [])];

/** Other words that make a true sentence in this gap. None for a word on its own: there, the word is what's taught. */
export const gapAlso = (st: { q: string; a: string }): string[] =>
  st.q === '_' ? [] : [...(ALSO_TRUE[st.a] ?? []), ...(/ taso _ /.test(st.q) ? [st.q.split(' ')[0]] : []), ...(st.a === 'ona' && theyAre(full(st)) ? ['jan tu'] : []), ...(/ kute e _$/.test(st.q) ? heard(st.a) : [])].filter((w) => sameSentences(full(st)).includes(full({ q: st.q, a: w })));

/** Whether `s` is also true of the picture for the sentence `shown`, so that picture can't be a wrong choice for it. */
export function alsoTrue(s: string, shown: string): boolean {
  const same = (a: string, b: string) => a === b || b.startsWith(`${a} e `) || sameSentences(b).includes(a);
  if (same(s, shown) || STORY_ALSO[s] === shown) return true;
  // Left unfinished, a sentence is still true: "o kama", "mi kama" of "mi kama tan tomo", "lon sewi" of "lon sewi tomo".
  if (shown.startsWith(`${s} `)) return true;
  // Someone looking at a bird can look.
  if (/ ken (?!ala )/.test(s) && alsoTrue(s.replace(' ken ', ' '), shown)) return true;
  // What's said after la, and either side of taso, is true too, and so is the sentence without its "only".
  const parts = / la /.test(shown) ? [shown.split(' la ')[1]] : shown.split(/ taso\b ?/).filter(Boolean);
  if ((parts.length > 1 || parts[0] !== shown) && parts.some((x) => alsoTrue(s, x))) return true;
  // Staying somewhere is being there.
  if (/ awen lon /.test(shown) && alsoTrue(s, shown.replace(' awen lon ', ' lon '))) return true;
  // What describes a thing is true of it: "telo li lete" of anything with "telo lete" in it.
  const is = /^(\S+) li (\S+)$/.exec(s);
  if (is && NOUN.includes(is[1]) && ` ${shown} `.includes(` ${is[1]} ${is[2]} `)) return true;
  // Someone and someone else asleep: each of them is.
  const both = /^(\S+) en (\S+) li (.*)$/.exec(shown);
  if (both && [both[1], both[2]].some((x) => alsoTrue(s, /^(mi|sina)$/.test(x) ? `${x} ${both[3]}` : `${x} li ${both[3]}`))) return true;
  // "ni li waso" could be said of any picture with a bird in it.
  if (s.startsWith('ni li ') && shown.split(' ').includes(s.slice(6))) return true;
  const plain = uncoloured(shown);
  // "soweli li lape" is true of a black cat asleep; and with no colour said, the thing drawn may be that colour anyway
  // (the apple in "kili li pona" is red).
  if (same(s, plain) || (plain === shown && same(uncoloured(s), shown))) return true;
  // Anything held or seen is an ijo.
  if (s.endsWith(' e ijo') && same(s, plain.replace(/ e (\w+)$/, (e, w) => (NOUN.includes(w) ? ' e ijo' : e)))) return true;
  const [thing, li, colour, more] = s.split(' ');
  if (li !== 'li' || more || !COLOURS.includes(colour)) return false;
  const w = shown.split(' ');
  return w.some((x, i) => {
    const said = COLOURS.find((c) => c === w[i + 1] || (w[i + 1] === 'li' && c === w[i + 2]));
    return x === thing && (!said || said === colour);
  });
}

/**
 * A sentence without the colours, numbers and places that describe its things. One said after li stays, and so does
 * the "nanpa wan" of "sina nanpa wan": it's the point.
 */
const uncoloured = (s: string): string =>
  s
    .replace(new RegExp(`\\b(${NOUN.join('|')}) nanpa (${COUNTS.join('|')})\\b`, 'g'), '$1')
    .split(' ')
    // In the house is at the house.
    .filter((w, i, a) => !(PLACES.includes(w) && a[i - 1] === 'lon' && i < a.length - 1))
    .filter((w, i, a) => !(COLOURS.includes(w) || COUNTS.includes(w)) || ['li', 'nanpa'].includes(a[i - 1]))
    .join(' ');

/** Said after lon: which side of a thing. */
const PLACES = ['insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi'];

/**
 * What else each word's pictures show, any of its alternatives included: suli's are a big apple, tree and house, and
 * someone is walking, giving, building or asleep in others. Neither word of a pair is a wrong choice for the other.
 * A word that gets a new picture needs checking here.
 */
const SHOWS: Record<string, string[]> = {
  // sona's light bulb is a light.
  suno: ['sona'],
  kili: ['moku'], moku: ['kili', 'telo'],
  suli: ['kili', 'moku', 'kasi', 'tomo'], lili: ['kili', 'moku', 'kasi', 'tomo'],
  ike: ['kili', 'moku', 'luka'], pona: ['luka'],
  mi: ['jan'], sina: ['jan', 'luka'], lukin: ['jan'], lape: ['jan'], tawa: ['jan'], pana: ['jan', 'luka'], pali: ['jan'], nimi: ['jan'],
  ma: ['kasi', 'telo'], nasin: ['tawa'], kule: COLOURS,
  // A thing is an ijo, whatever it is, and a box is held, asked about and pointed at.
  ijo: [...NOUN, 'ni', 'jo', 'seme', 'pana'], jo: ['jan', 'pana', 'luka'], ona: ['jan', 'toki'], ni: ['jan', 'luka', 'sina'], seme: ['jan', 'kili', 'moku'], o: ['jan', 'toki'], a: ['pona'],
  // All of them are many.
  ale: ['mute'],
  // Coming, going and leaving share an arrow.
  kama: ['tawa', 'tan'], weka: ['tawa', 'ala', 'tan'], tan: ['tawa'],
  // Someone who wants to may be able to, and a tool is there to be used.
  wile: ['ken'], ilo: ['kepeken', 'pali'], kepeken: ['pali', 'luka', 'jo'],
  // Writing is on a page, a box is what something's inside, and a bed is flat.
  lipu: ['sitelen', 'nimi'], poki: ['insa', 'pana'], supa: ['anpa', 'lape'], nena: ['ma'], selo: ['kili', 'moku'],
  // A parent, a woman and a man are people, any of them me or you; a group is many; a shop is a building.
  mama: ['jan', 'mi', 'sina', 'ona', 'meli', 'mije'], meli: ['jan', 'mi', 'sina', 'ona'], mije: ['jan', 'mi', 'sina', 'ona'], kulupu: ['jan', 'mute', 'ale'], pan: ['moku'], suwi: ['moku', 'pona'], esun: ['tomo'],
  // A clock is a tool, or-questions ask, and different things have colours.
  tenpo: ['ilo', 'suno', 'mun'], anu: ['seme'], la: ['tenpo', 'suno', 'mun', 'lape', 'pali', 'moku', 'sewi'], taso: ['wan', 'lape', 'moku', 'kili', 'wile', 'ike', 'ala', 'pipi'],
  // The book is a book, and it's read.
  pu: ['lipu', 'sitelen', 'sona', 'lukin'],
  // Faces feel good or bad; what's broken, dead or fighting is bad.
  pilin: ['pona', 'ike', 'olin'], olin: ['pona'], utala: ['ike', 'wawa'], pakala: ['ike', 'moli'], moli: ['ike'], nasa: ['ike', 'musi'],
  // A fire is a light, and what's dirty is bad.
  seli: ['suno'], mun: ['suno'], jaki: ['ike', 'poki', 'pipi'],
  // A body has all of these, and a head most of them.
  kala: ['moku'], mu: ['kalama', 'toki'], kalama: ['toki', 'o', 'a'], kute: ['kalama', 'mu'], lawa: ['jan', 'uta', 'kute', 'sona'], sijelo: ['jan', 'lawa', 'noka', 'uta', 'kute', 'luka'],
};

/** Whether two words could both be true of one picture, so one is never offered as a wrong answer for the other (Joe, 2026-12-23). */
export const clash = (a: string, b: string): boolean => a === b || !!SHOWS[a]?.includes(b) || !!SHOWS[b]?.includes(a);

/**
 * The same for a picture question. A colour goes only beside other colours: an apple is as red as a splash of red, and
 * colours side by side show that the colour is what's asked. Numbers the same: four animals are many.
 */
export const pickClash = (a: string, b: string): boolean =>
  clash(a, b) || COLOURS.includes(a) !== COLOURS.includes(b) || NUMBERS.includes(a) !== NUMBERS.includes(b) ||
  !!IN_COLLAGE[a]?.includes(b) || !!IN_COLLAGE[b]?.includes(a) ||
  (PERSON.includes(a) && SOMEONE.includes(b)) || (PERSON.includes(b) && SOMEONE.includes(a)) ||
  (a === 'ijo' && !NO_THING_SHOWN.includes(b)) || (b === 'ijo' && !NO_THING_SHOWN.includes(a));

/** Words for a person, and words whose collage always has someone in it. */
const PERSON = ['jan', 'mi', 'sina', 'ona', 'lawa', 'sijelo', 'mama', 'meli', 'mije'];
const SOMEONE = ['pali', 'sona', 'toki', 'pana', 'lape', 'tawa', 'ni', 'seme', 'jo', 'o', 'lawa', 'sijelo', 'poka', 'sinpin', 'monsi', 'tan', 'lon', 'kama', 'wile', 'ken', 'awen', 'kepeken', 'nena', 'kon', 'pilin', 'olin', 'wawa', 'nasa', 'kulupu', 'alasa', 'esun', 'sama', 'ante', 'la', 'taso', 'pu', 'kute', 'noka'];
/** Other words whose collage always has a picture that shows the second one too (ala's empty plate had an apple on it, nanpa's dice are two of a thing, and ale's 100% is a number). */
const IN_COLLAGE: Record<string, string[]> = {
  ala: ['moku', 'kili', 'ike'], nasin: ['moku', 'open'], tawa: ['waso', 'pana'], toki: ['sitelen', 'nimi'], kule: ['sitelen'], sona: ['a', 'pona'], pona: ['sin', 'telo', 'moku'], lili: ['jan'], ma: ['ni'], nanpa: ['tu', 'ale'],
  // What the people on jo's card have; what the people on ona's are talking about.
  jo: ['sike', 'lipu', 'kasi', 'tomo', 'ijo'], ona: ['soweli', 'tomo'],
  mu: ['soweli', 'waso', 'akesi'], lawa: ['soweli', 'lape', 'a', 'pona', 'ike'], sijelo: ['soweli'], noka: ['tawa', 'sin', 'waso', 'len'], kute: ['ilo', 'luka', 'musi'], suno: ['ilo'],
  insa: ['tomo', 'soweli', 'kili', 'moku'], poka: ['soweli'], sewi: ['ma', 'suli'], anpa: ['soweli', 'kasi', 'tomo', 'ma'], sinpin: ['soweli', 'kasi'], monsi: ['soweli', 'kasi'],
  // Anywhere is somewhere, and lon's yes and no have a tick and a cross.
  lon: ['soweli', 'ala', 'pona', 'ma', ...PLACES], kama: ['tomo', 'pipi'], tan: ['kasi', 'kili', 'moku', 'tomo', 'telo'], weka: ['telo', 'suno', 'moku'],
  // The red ball and the block that show where something is, a pencil, a nose, a sock.
  sike: ['tawa', 'suli', 'lili', 'insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi', 'tan', 'weka', 'lon', 'jo', 'suno', 'kili', 'moku', 'ma', 'awen', 'pona', 'ike', 'seme', 'open', 'sin', 'mute', 'pana', 'ala'], palisa: ['kule', 'moku', 'ilo', 'sitelen', 'pali', 'kasi', 'kepeken'], linja: ['ilo', 'pali', 'akesi'],
  lipu: ['sona', 'toki', 'nasin', 'pana'], supa: ['tomo', 'awen', 'lon', 'weka', 'ken'], poki: ['lon', 'ala', 'open', 'jo', 'ni'],
  len: ['sin', 'lape', 'jan', 'mi', 'sina', 'ona', 'mama', 'meli', 'mije'],
  // A cat and kitten, sheep and fish; wheat, honey, a chick; a net, a bow, an apple tree; what a shop sells; coins, notes, a piggy bank.
  mama: ['soweli', 'waso', 'lili', 'olin', 'poka'], kulupu: ['soweli', 'kala', 'sike', 'poka', 'len'], pan: ['kasi', 'poki', 'ilo'], suwi: ['kili', 'poki', 'waso', 'olin', 'lete', 'ko'],
  alasa: ['kala', 'kili', 'kasi', 'telo', 'ilo', 'palisa', 'linja', 'moku', 'utala', 'pana', 'poki'], esun: ['kili', 'moku', 'mani', 'pana', 'poki', 'jo', 'pan', 'ilo', 'nanpa'], mani: ['sike', 'lipu', 'poki', 'soweli', 'pana', 'kiwen', 'mute', 'nanpa', 'jo'],
  // A clock face, sun and moon; food, doors, shirts; twins, cats, shirts; hair, socks, shapes; working, asleep, eating; a bird, an ant with a rock.
  tenpo: ['sike', 'lipu', 'nanpa', 'sewi', 'pimeja', 'tawa', 'kama', 'awen'], anu: ['ante', 'kili', 'moku', 'pan', 'open', 'len', 'nasin', 'tomo', 'kule', 'tawa'], sama: ['soweli', 'len', 'sike', 'tu', 'meli', 'mama', 'kulupu'], ante: ['sike', 'len', 'kule', 'noka', 'meli', 'tawa', 'sin'],
  la: ['ilo', 'sona', 'supa', 'suli', 'lili', 'kama'], taso: ['waso', 'mu', 'kalama', 'weka', 'kiwen', 'wawa', 'supa', 'jo', 'pilin'],
  // A big apple on a box, a shirt of cats, a fruit shop, a book with a bird; the toki pona book, whose sign is a smiling sun.
  pi: ['kili', 'moku', 'poki', 'suli', 'len', 'soweli', 'mute', 'tomo', 'esun', 'lipu', 'waso', 'sitelen', 'suwi'], pu: ['suno', 'pona', 'nimi', 'toki', 'pana', 'luka', 'jo', 'pilin', 'open'],
  // Hearts, a cat with a ball of wool, a broken house, a fish with feet: what else is in these.
  pilin: ['kasi', 'luka', 'wile', 'a', 'pakala'], olin: ['wile', 'soweli', 'lon', 'poka'], musi: ['soweli', 'sike', 'linja', 'ilo', 'open', 'sin', 'sewi', 'kon', 'ijo'], wawa: ['luka', 'suli', 'kiwen', 'tawa', 'sijelo', 'pali', 'seli', 'suno'],
  utala: ['soweli', 'ilo', 'luka', 'supa', 'len', 'musi'], pakala: ['pona', 'moku', 'ilo', 'palisa', 'tomo', 'sike', 'ala', 'lupa', 'supa'], nasa: ['kala', 'tomo', 'soweli', 'noka', 'sike', 'len', 'pona'], moli: ['kasi', 'kala', 'kiwen', 'lawa', 'ala', 'moku'],
  // Hot and cold have a thermometer, a kettle, ice; the moon is round and up high; soft things include sand and butter.
  seli: ['ilo', 'telo', 'moku', 'open'], lete: ['ilo', 'telo', 'jan', 'mi', 'sina', 'ona', 'len'], mun: ['sike', 'sewi', 'lape', 'ma', 'pimeja'], kon: ['kasi', 'ilo', 'uta', 'sewi', 'tawa', 'toki'],
  kiwen: ['ma', 'tomo', 'suli', 'poki', 'sewi'], ko: ['ma', 'moku', 'telo', 'ilo', 'kule', 'poki', 'nena'], jaki: ['len', 'luka', 'sin', 'noka', 'ma', 'poki', 'sitelen', 'tawa', 'moku', 'nasin', 'pipi'],
  lupa: ['open', 'len', 'noka', 'ma', 'tomo'], nena: ['suli', 'lawa', 'uta', 'sewi', 'soweli', 'nasin'], selo: ['kili', 'moku', 'kasi', 'akesi'],
  wile: ['kili', 'ma', 'sona', 'moku', 'lape', 'pona', 'telo', 'kasi'], ken: ['kili', 'moku', 'soweli', 'tawa', 'lukin', 'open', 'kama', 'weka'], awen: ['ala'], pini: ['moku', 'kili', 'ala', 'pona'],
};

/** For ijo, which every thing is: words that aren't things, for the spare blocks beside it. */
export const NOT_THINGS = ['lukin', 'lape', 'pona', 'tawa', 'sona'];
/** And words with a picture that has no thing in it (the others' collages do: lape's bed, tawa's bird, ona's house). */
export const NO_THING_SHOWN = ['lukin', 'mi', 'sina', 'a'];

/** toki pona words the course doesn't use: typing one is a different word, not a typo (tawa / lawa, suli / suwi). */
export const OTHER_WORDS = new Set(
  `a akesi alasa ale ali anpa ante anu awen esun insa jaki jelo jo kala ken kepeken kin kipisi kiwen ko kon kulupu kute
  lanpan lawa leko len lete linja lipu loje lupa mama mani meli meso mije misikeke moli monsi monsuta mun musi namako nasa
  nena noka oko olin ona pake palisa pan pilin pimeja pini pipi poka poki pu sama seli selo sewi sijelo sike sinpin sona
  soko sonko suwi taso tan tenpo toki tonsi tu uta utala walo wan waso wawa weka wile`.split(/\s+/),
);

/** Whether two words differ by one letter: changed, missing, extra, or two neighbours swapped. */
export function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/** One letter off in a word of four letters or more, unless that spells another word. */
export const isTypo = (typed: string, word: string): boolean =>
  word.length >= 4 && !(typed in PH) && !OTHER_WORDS.has(typed) && oneSlip(typed, word);

/**
 * Whether a wrong answer is only one letter off: the same words but for one slip, in a word of three letters or more
 * that doesn't spell another word (jan / pan). It's still a miss, but shown in purple, not red (Joe, 2026-12-27).
 * Not in shorter words: one letter there is half the word, and li / e / la are what some lessons are about.
 */
export function nearly(typed: string, right: string): boolean {
  const v = norm(typed).split(' ');
  const w = right.split(' ');
  if (v.length !== w.length) return false;
  const off = w.flatMap((k, i) => (k === v[i] ? [] : [i]));
  if (off.length !== 1) return false;
  const [a, b] = [v[off[0]], w[off[0]]];
  return b.length >= 3 && !(a in PH) && !OTHER_WORDS.has(a) && oneSlip(a, b);
}

/** Kinds of animal with a word of their own: soweli, animals in general, is close for these, but never the other way round. */
const ANIMALS = ['waso', 'kala', 'pipi', 'akesi'];

/**
 * Whether a wrong answer only says soweli for an animal with a better word: "ni li soweli" for "ni li waso". Still a
 * miss, but purple, with the better word (Joe, 2026-12-29: "is a waso a type of soweli").
 */
export function broader(given: string, right: string): boolean {
  const v = norm(given).split(' ');
  const w = right.split(' ');
  const off = w.filter((k, i) => k !== v[i]);
  return v.length === w.length && off.length > 0 && w.every((k, i) => k === v[i] || (v[i] === 'soweli' && ANIMALS.includes(k)));
}

/** Its words, with the li that mi and sina leave out put back, so "mi moku" lines up with "soweli li moku". (No regex
 * lookbehind: iPhones before iOS 16.4 can't read a file with one.) */
const withLi = (s: string): string[] =>
  s.split(/( (?:la|taso) )/).map((c) => (/ li /.test(c) ? c : c.replace(/^(mi|sina) (?!en |o |la |taso )/, '$1 li '))).join('').split(' ');

/**
 * The word of `s` that a wrong answer has another word in place of, when that's all that's wrong: kasi, for "kili li
 * laso" in place of "kasi li laso" (Joe, 2026-12-28). Null if more is wrong, as it isn't clear then which word isn't
 * known. Measured against the sentence asked first, then the other true ones, but always a word of `s` that's
 * asked on its own, and never one that was given, or that was only misspelled. Nor when a word is missing or added, or
 * what was given fits the picture too ("kili li loje" for a red apple that's pona).
 * heard: the sentence was said, not shown, so what fits its picture is no excuse.
 */
export function swappedWord(given: string, s: string, heard = false): string | null {
  const said = norm(given);
  // A li after mi or sina is a word too many.
  if (/(^| la | taso )(mi|sina) li /.test(said)) return null;
  const fits = !heard && alsoTrue(said, s);
  const kin = (a: string, b: string) => [COLOURS, NUMBERS].some((l) => l.includes(a) && l.includes(b));
  // Word for word first: with taso swapped, say, it isn't clear where the li would go.
  for (const words of [(x: string) => x.split(' '), withLi]) {
    const v = words(said);
    const asked = words(s);
    if (v.length !== asked.length) continue;
    for (const x of heard ? [s] : sameSentences(s)) {
      const w = words(x);
      if (w.length !== v.length) continue;
      const off = w.flatMap((k, i) => (k === v[i] ? [] : [i]));
      if (off.length !== 1) continue;
      const [a, b] = [v[off[0]], w[off[0]]];
      // Between mi or sina and anyone else, the li has to change too: withLi, next, sees whether it did.
      const first = off[0] === 0 || /^(la|taso)$/.test(w[off[0] - 1]);
      if (words !== withLi && first && /^(mi|sina)$/.test(a) !== /^(mi|sina)$/.test(b)) continue;
      // `alsoTrue` is loose, for picking wrong choices: it lets any colour or number pass for the one that was asked.
      // Where it's loose in other ways ("jan li laso" for "jan li moku"), that's left: in doubt, no word is blamed.
      if (fits && !kin(a, b)) return null;
      // Short words too, which `nearly` leaves out: "mo" is still mi. And "jan lape" for "mi lape" only lacks its li.
      if ((!(a in PH) && !OTHER_WORDS.has(a) && oneSlip(a, b)) || (!heard && ALSO_TRUE[b]?.includes(a))) return null;
      // Another way to say it can have a word twice ("jan li moku e moku"): "jan li moku e kili" does say moku.
      const times = (l: string[]) => l.filter((y) => y === b).length;
      if (PICTURED.has(b) && !PARTICLES.has(b) && times(v) < times(asked)) return b;
    }
  }
  return null;
}

/** Whether it's two or more words of toki pona run together: "mimoku". Not a stray a, e or o on a word: "jano". */
const joined = (v: string): boolean =>
  Object.keys(PH).some((w) => w.length > 1 && v.length > w.length && v.startsWith(w) && ((v.length > w.length + 1 && v.slice(w.length) in PH) || joined(v.slice(w.length))));

/**
 * Whether what's typed for a sentence is one word alone: a real one, one with a slip in it, or anything no longer than
 * words get. A sentence typed without its spaces isn't, nor is the one asked misspelled ("olapi" for "o lape").
 * Where it could be either ("ponna", "olape"), it's one word: that only lets the learner carry on.
 */
export function oneWord(typed: string, s: string): boolean {
  const v = norm(typed);
  if (!v || v.includes(' ')) return false;
  // Before looking for joined words, as a slip may split into two others: "koli" for kili.
  if (v in PH || OTHER_WORDS.has(v) || Object.keys(PH).some((w) => isTypo(v, w))) return true;
  return v.length <= 8 && !joined(v) && !sameSentences(s).some((x) => oneSlip(v, x.replace(/ /g, '')));
}

/**
 * The sentence that what's typed says, if it's true of the picture for `s`: `s` itself, or one of `sameSentences`.
 * Null if it's wrong. The sentence is what's asked, and its words' spelling has its own questions, so one slip is let
 * off: a typo in one word (`isTypo`), or a space missing or in the wrong place. Short words, li and e among them,
 * have to be right. right: what counts, if not all of those.
 */
export function sentenceSaid(typed: string, s: string, right = sameSentences(s)): string | null {
  const v = norm(typed);
  if (!v) return null;
  const vw = v.split(' ');
  const said = right.find((x) => {
    if (v.replace(/ /g, '') === x.replace(/ /g, '')) return true;
    const w = x.split(' ');
    if (w.length !== vw.length) return false;
    const off = w.flatMap((k, i) => (k === vw[i] ? [] : [i]));
    return off.length === 1 && isTypo(vw[off[0]], w[off[0]]);
  });
  return said ?? null;
}
