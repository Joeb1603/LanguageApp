/**
 * Course content for toki pona: words, pronunciation spellings, lessons and units.
 * Pure data, no UI. Lesson ids are stable strings because they are stored in the
 * progress log; never rename an id once it has shipped.
 * People are part way along: don't move a shipped lesson or give it new words either. A new lesson can go anywhere
 * (`newBehind` in path.ts), and goes on the list in test/shipped.json.
 */

import { OLD_UNITS } from './shipped';

/** Pronunciation spelling for every word the course uses. */
export const PH: Record<string, string> = {
  toki: 'TOH-kee', pona: 'POH-nah', ni: 'nee', li: 'lee', seme: 'SEH-meh', e: 'eh', o: 'oh', mi: 'mee',
  sina: 'SEE-nah', suno: 'SOO-noh', telo: 'TEH-loh', jan: 'yahn', moku: 'MOH-koo', kili: 'KEE-lee',
  soweli: 'SOH-weh-lee', tomo: 'TOH-moh', waso: 'WAH-soh', kasi: 'KAH-see', lape: 'LAH-peh', suli: 'SOO-lee',
  lili: 'LEE-lee', ike: 'EE-keh', lukin: 'LOO-keen', ala: 'AH-lah', sona: 'SOH-nah', pana: 'PAH-nah',
  nimi: 'NEE-mee', luka: 'LOO-kah', pali: 'PAH-lee', tawa: 'TAH-wah', mute: 'MOO-teh', sin: 'seen',
  open: 'OH-pen', nasin: 'NAH-seen', kama: 'KAH-mah', sitelen: 'SEE-teh-len', kule: 'KOO-leh',
  nanpa: 'NAHN-pah', en: 'en', lon: 'lohn', ijo: 'EE-yoh', kalama: 'KAH-lah-mah', ma: 'mah', pi: 'pee',
  la: 'lah', loje: 'LOH-yeh', jelo: 'YEH-loh', laso: 'LAH-soh', walo: 'WAH-loh', pimeja: 'PEE-meh-yah',
  ona: 'OH-nah', jo: 'yoh', a: 'ah', wan: 'wahn', tu: 'too', ale: 'AH-leh',
  kala: 'KAH-lah', pipi: 'PEE-pee', akesi: 'AH-keh-see', mu: 'moo', kute: 'KOO-teh', uta: 'OO-tah', lawa: 'LAH-wah', noka: 'NOH-kah', sijelo: 'SEE-yeh-loh',
  insa: 'EEN-sah', poka: 'POH-kah', sewi: 'SEH-wee', anpa: 'AHN-pah', sinpin: 'SEEN-peen', monsi: 'MOHN-see', tan: 'tahn', weka: 'WEH-kah',
  wile: 'WEE-leh', ken: 'ken', awen: 'AH-wen', pini: 'PEE-nee', ilo: 'EE-loh', kepeken: 'KEH-peh-ken',
  len: 'len', lipu: 'LEE-poo', poki: 'POH-kee', supa: 'SOO-pah', sike: 'SEE-keh', palisa: 'PAH-lee-sah', linja: 'LEEN-yah', lupa: 'LOO-pah', nena: 'NEH-nah', selo: 'SEH-loh',
  seli: 'SEH-lee', lete: 'LEH-teh', mun: 'moon', kon: 'kohn', kiwen: 'KEE-wen', ko: 'koh', jaki: 'YAH-kee',
  pilin: 'PEE-leen', olin: 'OH-leen', musi: 'MOO-see', wawa: 'WAH-wah', utala: 'OO-tah-lah', pakala: 'PAH-kah-lah', nasa: 'NAH-sah', moli: 'MOH-lee',
  mama: 'MAH-mah', meli: 'MEH-lee', mije: 'MEE-yeh', kulupu: 'KOO-loo-poo', pan: 'pahn', suwi: 'SOO-wee', alasa: 'AH-lah-sah', esun: 'EH-soon', mani: 'MAH-nee',
  tenpo: 'TEHN-poh', sama: 'SAH-mah', ante: 'AHN-teh', anu: 'AH-noo', taso: 'TAH-soh',
  pu: 'poo',
};

/** Everyday nouns, used as distractors and spare tiles. */
export const NOUN = ['suno', 'telo', 'jan', 'moku', 'kili', 'soweli', 'tomo', 'waso', 'kasi', 'kala', 'pipi', 'akesi', 'len', 'lipu', 'poki', 'supa', 'sike', 'palisa', 'linja', 'lupa', 'nena', 'selo', 'mun', 'kiwen', 'ko', 'mama', 'meli', 'mije', 'kulupu', 'pan', 'esun', 'mani'];

/**
 * Colours. A picture of a red apple is an apple and it's red, so a colour is only ever offered beside other colours
 * (`pickClash`), and in a sentence it colours the thing it's said of (`sceneOf`).
 */
export const COLOURS = ['loje', 'jelo', 'laso', 'walo', 'pimeja'];

/** How many: said after a thing, it shows that many of it (`countsIn`). */
export const COUNTS = ['wan', 'tu', 'mute', 'ale'];
/**
 * The words about counting. Like colours, they're only offered beside each other in a picture question: a grid of four
 * animals is many too. en's + goes with them.
 */
export const NUMBERS = [...COUNTS, 'nanpa', 'en'];

/**
 * Words that have their own picture. Review modes and picture questions only use these.
 * The web app has a test that checks its artwork covers every word here.
 */
export const PICTURED = new Set([
  'suno', 'telo', 'jan', 'moku', 'kili', 'soweli', 'tomo', 'waso', 'kasi', 'lukin', 'lape', 'pona', 'ike',
  'suli', 'lili', 'mi', 'sina', 'ma', 'tawa', 'sona', 'ala', 'luka', 'sitelen', 'pana', 'nimi', 'pali',
  'toki', 'sin', 'open', 'nasin', 'kule', ...COLOURS,
  'ni', 'seme', 'ona', 'ijo', 'jo', 'o', 'a',
  ...NUMBERS,
  'kala', 'pipi', 'akesi', 'mu', 'kalama', 'kute', 'uta', 'lawa', 'noka', 'sijelo',
  'lon', 'kama', 'insa', 'poka', 'sewi', 'anpa', 'sinpin', 'monsi', 'tan', 'weka',
  'wile', 'ken', 'awen', 'pini', 'ilo', 'kepeken',
  'len', 'lipu', 'poki', 'supa', 'sike', 'palisa', 'linja', 'lupa', 'nena', 'selo',
  'seli', 'lete', 'mun', 'kon', 'kiwen', 'ko', 'jaki',
  'pilin', 'olin', 'musi', 'wawa', 'utala', 'pakala', 'nasa', 'moli',
  'mama', 'meli', 'mije', 'kulupu', 'pan', 'suwi', 'alasa', 'esun', 'mani',
  'tenpo', 'la', 'sama', 'ante', 'anu', 'taso',
  'pi', 'pu',
]);

/** The lesson about how the learner's character looks. */
export const LOOK_ID = 'sitelen-mi';
/** The intro lesson: it shows how the app works and asks nothing. */
export const INTRO_ID = 'o-open';

export interface TaleFrame {
  d: string;
  s?: string;
}

export interface Lesson {
  id: string;
  /** Title, in toki pona. */
  t: string;
  /** Picture key for the path node. */
  ic: string;
  /** New words taught (nouns and interface words). */
  w?: string[];
  /** New words taught that come with example sentences. */
  n?: string[];
  /** Grammar particle taught by pattern. */
  p?: 'li' | 'e';
  /** Example sentences. */
  s?: string[];
  /** Pairs of sentences that differ in one thing, for a new word a single picture can't show. */
  pr?: Record<string, [string, string][]>;
  /**
   * Short stories of three pictures, for a new word that's something people say rather than a thing: what's said, and what
   * comes of it. Before its pairs and its card. d: the picture (TALES in the web app), s: what's said in it.
   */
  tales?: Record<string, TaleFrame[][]>;
  /**
   * Its pairs were added after people had done the lesson, and are how its word is told from one it's easily taken for: each
   * scene has its row of pictures too, and someone who did the lesson before gets them the next time (`told`).
   */
  beside?: true;
  /** Picture questions between the scenes of its pairs, in place of its usual ones: one of s is asked, and o are the choices. */
  vs?: { s: string[]; o: string[] }[];
  /** Words told apart on one screen, straight after a new word's card: the same people, and only who's meant changes. */
  among?: Record<string, string[]>;
  /** A short story: no new words, and its sentences are shown in order, each as one scene. */
  story?: boolean;
  /** Interface-word lesson: 1 = words on buttons, 2 = instruction words. */
  ui?: 1 | 2;
  /** The quick intro lesson: only shows words. */
  intro?: boolean;
  /** Unit checkpoint (typing only). */
  chk?: boolean;
  /** Unit index, for checkpoints. */
  unit?: number;
  /** Checkpoint words and sentences. */
  w2?: string[];
  s2?: string[];
  /** Review mode: 1 = shuffle review, 2 = weakest words, 3 = faded words due on the path, 4 = review baked into the path, 5 = learn lesson baked in before a unit's checkpoint, 6 = practice of one unit, any time. */
  mix?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Making the learner's character: 'pics' after the card for mi, with pictures only, and 'words' as a lesson of its
   * own, once every word for it has been taught (Joe, 2026-12-24).
   */
  look?: 'pics' | 'words';
  /** Practice lesson: no stars, no "new word" steps. */
  prac?: boolean;
}

/** Whether a lesson's words are met in stories, or in pairs that stand in for them (`beside`). */
export const inScenes = (l: Lesson): boolean => !!l.tales || !!l.beside;

export interface Unit {
  t: string;
  ls: string[];
  /** No checkpoint (the intro unit). */
  nt?: boolean;
  /** The simple starter unit: no recap or learn lesson. */
  simple?: boolean;
}

// A name that just lists the lesson's words has commas between them; a phrase doesn't (Joe, 2026-12-26).
const BASE: Lesson[] = [
  { id: 'nimi-open', t: 'nimi open', ic: 'suno', w: ['suno', 'telo', 'jan'] },
  { id: 'moku', t: 'moku', ic: 'kili', w: ['moku', 'kili', 'soweli'] },
  { id: 'ma', t: 'tomo', ic: 'tomo', w: ['tomo', 'waso', 'kasi'] },
  { id: 'li', t: 'li', ic: 'lape', n: ['lape'], p: 'li', s: ['jan li moku', 'soweli li lape', 'waso li lape', 'jan li lape'] },
  { id: 'suli-lili', t: 'suli, lili', ic: 'suli', n: ['suli', 'lili'], s: ['tomo li suli', 'soweli li lili', 'kili li suli', 'jan li lili'] },
  { id: 'pona-ike', t: 'pona, ike', ic: 'pona', n: ['pona', 'ike'], s: ['kili li pona', 'telo li ike', 'jan li pona', 'soweli li ike'] },
  { id: 'e', t: 'e', ic: 'moku', p: 'e', s: ['jan li moku e kili', 'soweli li moku e telo', 'waso li moku e kasi'] },
  { id: 'lukin', t: 'lukin', ic: 'lukin', n: ['lukin'], s: ['jan li lukin e waso', 'soweli li lukin e waso', 'waso li lukin e kili'] },
  { id: 'mi-sina', t: 'mi, sina', ic: 'mi', n: ['mi', 'sina'], s: ['mi moku', 'sina lape', 'mi lukin e sina'], look: 'pics' },
  // Colours, few at a time and straight into sentences (Joe, 2026-12-23: don't overwhelm, but no pointless words). laso is
  // blue and green, so its lesson shows a thing of each. The last lesson puts the colour after its thing: soweli pimeja.
  { id: 'loje', t: 'loje, jelo, laso', ic: 'loje', n: ['loje', 'jelo', 'laso'], s: ['kili li loje', 'waso li laso', 'kasi li laso', 'kili li jelo'] },
  { id: 'pimeja', t: 'walo, pimeja', ic: 'pimeja', n: ['walo', 'pimeja'], s: ['soweli li pimeja', 'soweli li walo', 'waso li pimeja', 'tomo li walo'] },
  { id: 'waso-laso', t: 'waso laso', ic: 'waso', n: ['kule'], s: ['soweli pimeja li lape', 'mi lukin e waso laso', 'waso pimeja li moku e kili', 'mi lukin e kule'] },
  // Asking and having (Joe's plan, 2026-12-23): what someone has, what a thing is, and asking for it.
  { id: 'jo', t: 'mi jo', ic: 'jo', n: ['jo', 'ona'], among: { ona: ['mi', 'sina', 'ona'] }, s: ['mi jo e soweli', 'ona li jo e kili', 'sina jo e waso', 'ona li jo e waso laso'] },
  { id: 'ni-seme', t: 'ni li seme', ic: 'seme', n: ['ni', 'seme', 'ijo'], s: ['ni li seme', 'ni li waso', 'sina jo e seme', 'ona li jo e ijo'] },
  // Joe did this lesson and couldn't tell what o or a meant, from a card and rows of pictures (2026-12-30). Of three other ways
  // tried without telling Joe the meanings, short stories worked best, so they come first: docs/TEACHING.md.
  {
    id: 'o-a', t: 'pona a', ic: 'a', n: ['o', 'a'], s: ['o pana e kili', 'o lukin e ni', 'pona a', 'o lape'],
    tales: {
      o: [
        [{ d: 'askFruit', s: 'o pana e kili' }, { d: 'giveFruit' }, { d: 'haveFruit', s: 'pona' }],
        [{ d: 'askDoor', s: 'o open' }, { d: 'openDoor' }, { d: 'inDoor', s: 'pona' }],
        [{ d: 'askEat', s: 'o moku' }, { d: 'eats' }, { d: 'ate' }],
      ],
      a: [
        [{ d: 'boxShut' }, { d: 'boxCat' }, { d: 'boxGlad', s: 'a' }],
        [{ d: 'fruitNice' }, { d: 'fruitBug' }, { d: 'fruitYuck', s: 'a' }],
        [{ d: 'bushSeek' }, { d: 'bushTail' }, { d: 'bushFound', s: 'a' }],
      ],
    },
    pr: { o: [['soweli li lape', 'soweli o lape']], a: [['moku li pona', 'moku li pona a']] },
    vs: [
      { s: ['soweli o lape', 'soweli li lape'], o: ['soweli o lape', 'soweli li lape', 'jan li lape'] },
      { s: ['moku li pona a'], o: ['moku li pona a', 'moku li pona', 'moku li ike a'] },
    ],
  },
  // Numbers (Joe's plan, 2026-12-23): how many of a thing, who's together, and who's first. en only joins who does it:
  // after e, each thing gets its own e.
  { id: 'wan-tu', t: 'wan, tu, mute', ic: 'tu', n: ['wan', 'tu', 'mute'], s: ['mi jo e soweli tu', 'jan wan li jo e kili mute', 'waso tu li lape', 'mi lukin e waso mute'] },
  // ale had only its card and a row of pictures, which said a group or many (Joe, 2027-01-01: "I can't tell what ale means"), so it's
  // met right beside mute ("We need direct comparisons to really show the diff"): docs/TEACHING.md.
  {
    id: 'en-ale', t: 'mi en sina', ic: 'ale', n: ['en', 'ale'], s: ['mi en sina li moku', 'jan ale li pona', 'soweli en waso li lape', 'jan en soweli li lukin e waso'],
    beside: true,
    pr: { ale: [['soweli mute li lape', 'soweli ale li lape'], ['mi moku e kili mute', 'mi moku e kili ale'], ['tomo mute li loje', 'tomo ale li loje']] },
    vs: [
      { s: ['soweli ale li lape'], o: ['soweli ale li lape', 'soweli mute li lape', 'soweli wan li lape'] },
      { s: ['mi moku e kili ale'], o: ['mi moku e kili ale', 'mi moku e kili mute', 'mi moku e kili wan'] },
    ],
  },
  { id: 'nanpa', t: 'nanpa wan', ic: 'nanpa', n: ['nanpa'], s: ['sina nanpa wan', 'mi nanpa tu', 'ni li nanpa seme', 'jan nanpa wan li pona'] },
  // Animals, sounds and the body. "lawa mi" (my head) puts whose it is after the thing, like a colour.
  { id: 'kala', t: 'kala, pipi', ic: 'kala', n: ['kala', 'pipi', 'akesi'], s: ['soweli li lukin e kala', 'waso li moku e pipi', 'akesi li suli', 'mi jo e kala tu'] },
  { id: 'mu', t: 'soweli li mu', ic: 'mu', n: ['mu', 'kalama', 'kute'], s: ['soweli li mu', 'mi kute e waso', 'sina kute e kalama', 'pipi li kalama'] },
  { id: 'noka', t: 'noka tu', ic: 'noka', n: ['noka', 'lawa'], s: ['mi jo e noka tu', 'pipi li jo e noka mute', 'lawa mi li ike', 'kala li lukin e noka mi'] },
  { id: 'sijelo', t: 'sijelo mi', ic: 'sijelo', n: ['uta', 'sijelo'], s: ['o open e uta', 'sijelo sina li pona', 'uta mi li ike', 'o lukin e sijelo mi'] },
  // Places: where something is, and coming and going. lon takes the place straight after it, with no e.
  { id: 'lon', t: 'lon tomo', ic: 'lon', n: ['lon', 'ma', 'kama'], s: ['soweli li lon tomo', 'kasi li lon ma', 'o kama', 'waso li kama'] },
  { id: 'insa', t: 'insa tomo', ic: 'insa', n: ['insa', 'poka'], s: ['soweli li lon insa tomo', 'mi lon poka sina', 'pipi li lon insa kili', 'waso li lon poka tomo'] },
  { id: 'sewi', t: 'sewi, anpa', ic: 'sewi', n: ['sewi', 'anpa'], s: ['waso li lon sewi', 'kala li lon anpa', 'soweli li lon sewi tomo', 'mi lukin e sewi'] },
  { id: 'sinpin', t: 'sinpin, monsi', ic: 'monsi', n: ['sinpin', 'monsi'], s: ['jan li lon sinpin tomo', 'soweli li lon monsi kasi', 'mi lon monsi sina', 'o lukin e monsi'] },
  { id: 'tan', t: 'kama tan tomo', ic: 'tan', n: ['tan', 'weka'], s: ['mi kama tan tomo', 'soweli li weka', 'o weka', 'waso li kama tan kasi'] },
  // Wanting and being able, which one picture can't show: pairs of whole scenes come first (`pr`), then the word's card.
  {
    id: 'wile', t: 'wile', ic: 'wile', n: ['wile'],
    pr: { wile: [['jan li moku', 'jan li wile moku'], ['jan li lape', 'jan li wile lape'], ['jan li wile moku e kili', 'jan li wile ala moku e kili']] },
    s: ['jan li wile moku', 'jan li wile lape', 'jan li wile moku e kili', 'jan li wile ala moku e kili'],
  },
  {
    id: 'ken', t: 'ken', ic: 'ken', n: ['ken'],
    pr: { ken: [['jan suli li ken moku e kili', 'jan lili li ken ala moku e kili'], ['soweli li ken tawa', 'soweli li ken ala tawa'], ['jan li ken lukin', 'jan li ken ala lukin']] },
    s: ['soweli li ken tawa', 'soweli li ken ala tawa', 'jan li ken lukin', 'jan li ken ala lukin'],
  },
  { id: 'awen', t: 'awen, pini', ic: 'awen', n: ['awen', 'pini'], s: ['o awen', 'soweli li awen lon tomo', 'moku li pini', 'mi wile awen'] },
  { id: 'ilo', t: 'kepeken ilo', ic: 'ilo', n: ['ilo', 'kepeken'], s: ['mi wile e ilo', 'mi pali kepeken ilo', 'o kepeken ilo', 'ilo li pona'] },
  // Everyday objects, and the shapes of things.
  { id: 'len', t: 'len, lipu', ic: 'len', n: ['len', 'lipu'], s: ['mi wile e len', 'len li laso', 'jan li lukin e lipu', 'mi jo e lipu mute'] },
  { id: 'poki', t: 'poki, supa', ic: 'poki', n: ['poki', 'supa'], s: ['o open e poki', 'kili li lon insa poki', 'soweli li lon supa', 'moku li lon supa'] },
  { id: 'sike', t: 'sike, palisa, linja', ic: 'sike', n: ['sike', 'palisa', 'linja'], s: ['soweli li lukin e sike', 'sike li jelo', 'o pana e palisa', 'soweli li wile e linja'] },
  { id: 'lupa', t: 'lupa, nena, selo', ic: 'nena', n: ['lupa', 'nena', 'selo'], s: ['pipi li lon insa lupa', 'soweli li lon sewi nena', 'kili li jo e selo', 'o weka e selo'] },
  // Your character again, now in words. No new ones.
  { id: LOOK_ID, t: 'sitelen mi', ic: 'mi', look: 'words' },
  // Hot and cold, the sky, and what things are made of.
  { id: 'seli', t: 'seli, lete', ic: 'seli', n: ['seli', 'lete'], s: ['moku li seli', 'telo li lete', 'mi wile e telo lete', 'telo seli li pona'] },
  { id: 'mun', t: 'mun, kon', ic: 'mun', n: ['mun', 'kon'], s: ['mun li lon sewi', 'mi lukin e mun', 'kon li lete', 'waso li lon kon'] },
  { id: 'kiwen', t: 'kiwen, ko, jaki', ic: 'kiwen', n: ['kiwen', 'ko', 'jaki'], s: ['kiwen li suli', 'mi pali kepeken ko', 'len li jaki', 'o weka e jaki'] },
  // How it feels, and what happens.
  { id: 'pilin', t: 'pilin, olin, musi', ic: 'olin', n: ['pilin', 'olin', 'musi'], s: ['mi pilin pona', 'mi olin e sina', 'soweli li musi', 'sina pilin seme'] },
  { id: 'wawa', t: 'wawa, utala, pakala', ic: 'wawa', n: ['wawa', 'utala', 'pakala'], s: ['kiwen li wawa', 'soweli tu li utala', 'poki li pakala', 'mi pakala e ilo'] },
  { id: 'nasa', t: 'nasa, moli', ic: 'nasa', n: ['nasa', 'moli'], s: ['kasi li moli', 'soweli li nasa', 'mi lukin e pipi moli', 'jan nasa li musi'] },
  // Family and groups, things to eat, and buying them.
  { id: 'mama', t: 'mama, kulupu', ic: 'mama', n: ['mama', 'meli', 'mije', 'kulupu'], s: ['mi olin e mama mi', 'meli li lukin e mije', 'kulupu li musi', 'mama li pana e moku'] },
  { id: 'pan', t: 'pan, suwi', ic: 'pan', n: ['pan', 'suwi', 'alasa'], s: ['mi wile e pan', 'kili li suwi', 'soweli li alasa e waso', 'mi alasa e kili'] },
  { id: 'esun', t: 'esun, mani', ic: 'esun', n: ['esun', 'mani'], s: ['mi lon esun', 'mi jo e mani mute', 'esun li open', 'o pana e mani'] },
  // When, the same or different, this or that, and but. la and taso join whole sentences, so they're met in pairs of scenes.
  {
    id: 'tenpo', t: 'tenpo suno', ic: 'tenpo', n: ['tenpo', 'la'],
    pr: { la: [['tenpo suno la mi pali', 'tenpo pimeja la mi lape'], ['tenpo pini la mi lili', 'tenpo ni la mi suli'], ['tenpo ni la mi moku', 'tenpo kama la mi moku']] },
    s: ['tenpo suno la mi pali', 'tenpo pimeja la mi lape', 'tenpo pini la mi lili', 'tenpo kama la mi moku'],
  },
  { id: 'sama', t: 'sama, ante', ic: 'sama', n: ['sama', 'ante', 'anu'], s: ['mi en sina li sama', 'mi en sina li ante', 'mi moku e kili anu pan', 'ona li sama mi', 'o pana e telo anu kili'] },
  {
    id: 'taso', t: 'wan taso', ic: 'taso', n: ['taso'],
    pr: { taso: [['mi jo e kili mute', 'mi jo e kili wan taso'], ['mi wile lape', 'mi wile lape taso waso li mu'], ['mi wile moku', 'mi wile moku taso moku li weka']] },
    s: ['mi jo e kili wan taso', 'mi wile lape taso waso li mu', 'mi wile moku taso moku li weka', 'pipi li lili taso ona li wawa'],
  },
  // Which words belong together, the book, then two short stories that use what the course has taught.
  {
    id: 'pi', t: 'poki kili suli', ic: 'pi', n: ['pi'],
    pr: { pi: [['poki kili suli', 'poki pi kili suli'], ['len soweli mute', 'len pi soweli mute'], ['tomo kili loje', 'tomo pi kili loje']] },
    s: ['ni li poki pi kili suli', 'ni li poki kili suli', 'ni li len pi soweli mute', 'ni li len soweli mute', 'ni li tomo pi kili loje', 'ni li tomo kili loje'],
  },
  { id: 'pu', t: 'lipu pona', ic: 'pu', n: ['pu'], s: ['mi pu', 'o pu', 'jan mute li pu', 'mi en sina li pu'] },
  {
    id: 'toki-soweli', t: 'toki soweli', ic: 'soweli', story: true,
    s: ['tenpo suno la soweli li wile moku', 'soweli li lukin e poki pi kala lili', 'soweli li wile e kala taso poki li suli', 'tenpo pimeja la jan li pana e moku'],
  },
  {
    id: 'toki-jan', t: 'toki pi jan tu', ic: 'jan', story: true,
    s: ['jan tu li lon ma pi kasi mute', 'ona li wile lape taso tomo li weka', 'tenpo pimeja la ona li pali e tomo lili', 'tenpo suno la ona li pilin pona'],
  },
  { id: 'o-open', t: 'o open', ic: 'tawa', ui: 1, intro: true, w: ['sona', 'tawa', 'lukin', 'pona', 'ala', 'sitelen', 'sin', 'open', 'pali', 'nimi'] },
  { id: 'o-tawa', t: 'o tawa', ic: 'sona', ui: 1, w: ['sona', 'tawa', 'lukin'] },
  { id: 'pona-ala', t: 'pona, ala', ic: 'pona', ui: 1, w: ['pona', 'ala', 'sitelen', 'sin'] },
  { id: 'o-luka', t: 'o luka', ic: 'luka', ui: 2, w: ['luka', 'open', 'nasin'] },
  { id: 'o-pana', t: 'o pana', ic: 'pana', ui: 2, w: ['pana', 'nimi', 'pali', 'toki'] },
];

const BASE_UNITS: Unit[] = [
  { t: 'o open', ls: ['o-open'], nt: true },
  { t: 'o tawa', ls: ['o-tawa', 'pona-ala'] },
  { t: 'o luka, o pana', ls: ['o-luka', 'o-pana'] },
  // The starter unit is kept simple: its word lessons and its checkpoint, no recap or learn lesson.
  { t: 'nimi open', ls: ['nimi-open', 'moku', 'ma'], simple: true },
  // Names use only words the course teaches, or they'd never show: "ma", "ijo li seme" and "pali e ijo" didn't (Joe, 2026-12-22).
  { t: 'tomo li suli', ls: ['li', 'suli-lili', 'pona-ike'] },
  { t: 'mi lukin e sina', ls: ['e', 'lukin', 'mi-sina'] },
  { t: 'kule', ls: ['loje', 'pimeja', 'waso-laso'] },
  { t: 'ni li seme', ls: ['jo', 'ni-seme', 'o-a'] },
  { t: 'nanpa', ls: ['wan-tu', 'en-ale', 'nanpa'] },
  { t: 'kala en sijelo', ls: ['kala', 'mu', 'noka', 'sijelo'] },
  { t: 'lon tomo', ls: ['lon', 'insa', 'sewi', 'sinpin', 'tan'] },
  { t: 'mi wile', ls: ['wile', 'ken', 'awen', 'ilo'] },
  { t: 'poki', ls: ['len', 'poki', 'sike', 'lupa', LOOK_ID] },
  { t: 'seli', ls: ['seli', 'mun', 'kiwen'] },
  { t: 'pilin', ls: ['pilin', 'wawa', 'nasa'] },
  { t: 'mama mi', ls: ['mama', 'pan', 'esun'] },
  { t: 'tenpo kama', ls: ['tenpo', 'sama', 'taso'] },
  { t: 'toki suli', ls: ['pi', 'pu', 'toki-soweli', 'toki-jan'] },
];

/** Placeholder unit shown locked at the end of the path, for one still to come. None now: every word is taught. */
export const LOCKED_UNIT = null as { t: string; ls: { t: string; ic: string }[] } | null;

export const MIX_ID = 'review-mix';
export const WEAK_ID = 'review-weak';
export const PRAC_ID = 'practice';
/** The review the path asks for when words have faded. */
export const DUE_ID = 'review-due';
/** Practice of unit j alone. */
export const unitPracticeId = (j: number): string => `practice-${j}`;

const byId = new Map<string, Lesson>(BASE.map((l) => [l.id, l]));
const uniq = <T>(a: T[]) => [...new Set(a)];

/** Units, each ending with its checkpoint lesson (except the intro unit). */
export const UNITS: Unit[] = BASE_UNITS.map((u, j) => {
  if (u.nt) return { ...u, ls: [...u.ls] };
  const ls = u.ls.map((id) => byId.get(id)!);
  const test: Lesson = {
    id: `test-${j}`,
    t: 'o lukin',
    ic: 'flag',
    chk: true,
    unit: j,
    w2: uniq(ls.flatMap((l) => [...(l.w || []), ...(l.n || [])])),
    s2: ls.flatMap((l) => l.s || []),
  };
  byId.set(test.id, test);
  // A review baked into the path midway through the unit: earlier words, weakest first.
  const ls2 = [...u.ls];
  const rv: Lesson = { id: `review-${j}`, t: 'o lukin sin', ic: 'again', mix: 4, unit: j, w: [] };
  // A learn lesson right before the checkpoint: this unit's weakest words, to go into the test ready.
  const ln: Lesson = { id: `learn-${j}`, t: 'o sona e nimi', ic: 'sona', mix: 5, unit: j, w: [] };
  // Registered even where they're off the path (the simple starter unit, which had them briefly),
  // so saved progress that cleared them still replays.
  byId.set(rv.id, rv);
  byId.set(ln.id, ln);
  // The unit's own practice, from its bar on the path (Joe, 2026-12-29): a learn lesson for any time, with no stars.
  const up: Lesson = { id: unitPracticeId(j), t: 'o sona e nimi', ic: 'sona', mix: 6, unit: j, prac: true, w: [] };
  byId.set(up.id, up);
  if (u.simple) return { ...u, ls: [...ls2, test.id] };
  // Halfway through the lessons the unit had at first: a recap that moved past a lesson not done yet would skip it for
  // someone who had already done the recap.
  const first = OLD_UNITS[j]?.filter((id) => u.ls.includes(id)) ?? u.ls;
  if (first.length >= 2) ls2.splice(ls2.indexOf(first[Math.ceil(first.length / 2) - 1]) + 1, 0, rv.id);
  ls2.push(ln.id);
  return { ...u, ls: [...ls2, test.id] };
});

byId.set(MIX_ID, { id: MIX_ID, t: 'nimi ale', ic: 'again', mix: 1, prac: true, w: [] });
byId.set(WEAK_ID, { id: WEAK_ID, t: 'o sona e nimi', ic: 'sona', mix: 2, prac: true, w: [] });
byId.set(DUE_ID, { id: DUE_ID, t: 'o lukin sin', ic: 'again', mix: 3, prac: true, w: [] });
byId.set(PRAC_ID, { id: PRAC_ID, t: 'o lukin sin', ic: 'again', prac: true, w: [] });

export const LESSONS: ReadonlyMap<string, Lesson> = byId;

export function lesson(id: string): Lesson {
  const l = byId.get(id);
  if (!l) throw new Error(`Unknown lesson ${id}`);
  return l;
}

/**
 * Units in path order, by index into UNITS. The index is a unit's id (saved in unitPassed
 * events and lesson ids), so units are reordered here, never in UNITS. The simple starter unit
 * of easy picture words comes first; the interface-word units follow.
 */
export const PATH_UNITS: number[] = [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
/** The starter unit: the path shows only it until it's passed. */
export const STARTER_UNIT = PATH_UNITS[0];

/** The units the placement quiz tests, in path order: every one with a checkpoint. */
export const PLACED: number[] = PATH_UNITS.filter((j) => !UNITS[j].nt);

/** Every course lesson in path order (checkpoints and baked-in reviews included). */
export const ORDER: string[] = PATH_UNITS.flatMap((j) => UNITS[j].ls);

/** All words a lesson introduces, particle included. */
export const lessonWords = (l: Lesson): string[] => [...(l.w || []), ...(l.n || []), ...(l.p ? [l.p] : [])];

/** The checkpoint lesson id of unit j. */
export const testOf = (j: number): string | undefined => UNITS[j].ls.find((id) => byId.get(id)!.chk);

/** Index of the unit containing a lesson, or -1. */
export const unitOf = (id: string): number => UNITS.findIndex((u) => u.ls.includes(id));

/** Every word taught on the path, in order (for the stats screen). */
export const ALL_WORDS: string[] = uniq(ORDER.flatMap((id) => [...(lesson(id).w || []), ...(lesson(id).n || [])]));

export type Count = 'wan' | 'tu' | 'mute' | 'ale';

/** A picture in a scene: k = picture key, s = scale, f = faded reference object. */
export interface SceneItem {
  k: string;
  s?: number;
  f?: boolean;
  /** The particle said just before this picture: its sign stands between the two. */
  p?: 'li' | 'e' | 'en';
  /** How many of it: "soweli tu" is two cats. On nanpa, which place: "nanpa wan" is first. */
  n?: Count;
  /** A whole sentence drawn as one wide scene (SCENED), in place of a row of pictures. */
  whole?: string;
  /** The colour it's shown in: a colour word, or green, which is laso too. */
  c?: string;
  /** The colour is said straight after it ("waso laso"), so a small splash of it goes with the thing: a blue bird alone just said waso. */
  tag?: boolean;
  /** The one drawing it always takes here (SHOWN_AS), in place of the word's own pictures. */
  d?: string;
  /** The word is what someone does here (doingIn): they're shown doing it, not the thing it also means. */
  does?: Doing;
}

/** Who does it, to what if it's said, and the colour said of the one doing it. */
export interface Doing {
  by: string[];
  e?: string;
  c?: string;
}
/** Words that are a thing and an action with different pictures: food / eating, a sound / making one. */
const BOTH = ['moku', 'kalama'];
/** Those who can do them: "ni li moku" says it's food, and "jan li moku" that someone eats. */
const DOERS = ['jan', 'mi', 'sina', 'ona', 'soweli', 'waso', 'kala', 'pipi', 'akesi', 'mama', 'meli', 'mije', 'kulupu'];
/**
 * Whether word i is what someone does, not the thing: moku is eating, not food (Joe, 2026-12-29: "in the context of eating it should show
 * eating pictures"). A word with a meaning for the thing and one for the action takes the picture of the one it has here.
 */
export const doingIn = (ws: readonly string[], i: number): Doing | undefined => {
  if (!BOTH.includes(ws[i])) return undefined;
  // What's before it in its own part of the sentence, leaving out wanting to and being able to.
  let who = ws.slice(Math.max(ws.lastIndexOf('la', i), ws.lastIndexOf('taso', i)) + 1, i);
  while (['wile', 'ken', 'ala'].includes(who[who.length - 1])) who = who.slice(0, -1);
  if (who[who.length - 1] === 'li') who = who.slice(0, -1);
  else if (who.length !== 1 || (who[0] !== 'mi' && who[0] !== 'sina')) return undefined;
  const by = who.filter((w) => DOERS.includes(w));
  if (!by.length || !DOERS.includes(who[0])) return undefined;
  const e = ws[i + 1] === 'e' ? ws[i + 2] : undefined;
  const c = who.find((w) => COLOURS.includes(w));
  return { by, ...(e ? { e } : {}), ...(c ? { c } : {}) };
};

/** Things that are green when they're laso; anything else is blue. */
const GREEN = new Set(['kasi', 'kili']);
/** The colour a colour word means on this thing. */
export const hueOf = (colour: string, thing?: string): string => (colour === 'laso' && thing && GREEN.has(thing) ? 'green' : colour);

/** The colour each word of a sentence is shown in: a colour word's own, and the one said of a thing (after it, or after li). */
export function coloursIn(ws: string[]): (string | undefined)[] {
  const out: (string | undefined)[] = ws.map(() => undefined);
  ws.forEach((w, i) => {
    // Night isn't a black clock.
    if (!COLOURS.includes(w) || ws[i - 1] === 'tenpo') return;
    let thing = ws[i - 1] === 'li' ? i - 2 : i - 1;
    // How many there are comes between: the houses of "tomo ale li loje" are red, not ale.
    while (COUNTS.includes(ws[thing])) thing--;
    out[i] = hueOf(w, ws[thing]);
    if (thing >= 0) out[thing] = out[i];
  });
  return out;
}

/** How many of each word's thing a sentence shows: said after the thing, or after its colour ("waso laso tu"). */
export function countsIn(ws: string[]): (Count | undefined)[] {
  const out: (Count | undefined)[] = ws.map(() => undefined);
  ws.forEach((w, i) => {
    if (!COUNTS.includes(w)) return;
    let j = i - 1;
    while (j >= 0 && COLOURS.includes(ws[j])) j--;
    if (j >= 0 && !['li', 'e', 'en', 'o'].includes(ws[j])) out[j] = w as Count;
  });
  return out;
}

/**
 * Sentences drawn as one scene. Wanting, being able, when, but, what goes with what, and stories don't show in a
 * row of pictures, so their lessons use these. The web app has the drawings (`SCENES`), and a test that none is missing.
 */
export const SCENED: ReadonlySet<string> = new Set(
  BASE.flatMap((l) => {
    const all = [...Object.values(l.pr ?? {}).flat(2), ...(l.pr || l.story ? (l.s ?? []) : [])];
    // Of the pairs for o and a, only the one with the word in it: "soweli li lape" is a row as everywhere else.
    // Beside mute, every one with ale in it.
    const said = l.tales ? Object.values(l.pr ?? {}).map((x) => x[0][1]) : l.beside ? Object.values(l.pr ?? {}).flatMap((x) => x.map((y) => y[1])) : [];
    return l.story || l.pr?.pi ? all : [...said, ...all.filter((s) => / (wile|ken|la|taso)\b/.test(s))];
  }),
);

/**
 * A sentence word by word, each with its own picture and the signs for li, e and en between them. It goes under a sentence
 * drawn as one scene, which otherwise shows only what it all means (Joe, 2026-12-29, of "tomo li suli": "Shouldn't this
 * still have the individual picture words").
 */
export function wordsOf(sentence: string): SceneItem[] {
  const ws = sentence.split(' ');
  const hue = coloursIn(ws);
  const many = countsIn(ws);
  const it: SceneItem[] = [];
  let p: SceneItem['p'];
  ws.forEach((w, i) => {
    if (w === 'li' || w === 'e' || w === 'en') {
      p = w;
      return;
    }
    const d = SHOWN_AS[sentence]?.[w];
    const does = doingIn(ws, i);
    it.push({ k: w, ...(p ? { p } : {}), ...(hue[i] ? { c: hue[i] } : {}), ...(many[i] ? { n: many[i] } : {}), ...(d ? { d } : {}), ...(does ? { does } : {}) });
    p = undefined;
  });
  return it;
}

/**
 * The one drawing a word takes in a sentence where any other would be untrue: an orange with its peel, the tank and
 * the tent of the stories. Everywhere that sentence is drawn uses it (Joe's check, 2026-12-23: a kiwi had orange peel, and
 * a story's tent was a shop in the line under it).
 */
export const SHOWN_AS: Record<string, Record<string, string>> = {
  'kili li jo e selo': { kili: 'orange' },
  'pipi li lili taso ona li wawa': { pipi: 'ant' },
  'soweli li lukin e poki pi kala lili': { poki: 'tank' },
  'soweli li wile e kala taso poki li suli': { poki: 'tank' },
  'jan tu li lon ma pi kasi mute': { kasi: 'pine' },
  'tenpo pimeja la ona li pali e tomo lili': { tomo: 'tent' },
};

/**
 * Turns a sentence into the pictures that show it. li and e mark the picture after them (`p`); suli and lili
 * resize the previous picture and add a faded copy of it at the other size for comparison. There the li has
 * no picture after it, so it has no mark: thing and size are one picture. A colour colours the picture before it;
 * after li, a splash of it comes too ("waso li laso" is a blue bird > blue), and straight after the thing it's a small
 * splash in the thing's own picture ("waso laso" is a blue bird with a dab of blue). A number
 * shows that many of the picture before it, and en puts a + between two.
 */
export function sceneOf(sentence: string): SceneItem[] {
  if (SCENED.has(sentence)) return [{ k: ['la', 'taso', 'wile', 'ken', 'pi'].find((w) => sentence.split(' ').includes(w)) ?? sentence.split(' ')[0], whole: sentence }];
  const it: SceneItem[] = [];
  let p: SceneItem['p'];
  const ws = sentence.split(' ');
  const many = countsIn(ws);
  for (const [i, w] of ws.entries()) {
    if ((w === 'li' || w === 'e' || w === 'en') && ws.length > 1) {
      p = w;
      continue;
    }
    if (w === 'suli' || w === 'lili') {
      p = undefined;
      const x = it[it.length - 1];
      if (!x) continue;
      // Beside a faded copy of itself at the other size, like suli's and lili's own pictures
      // (Joe, 2026-12-21: a faded person beside "tomo li suli" read as part of the sentence).
      x.s = w === 'suli' ? 1.5 : 0.55;
      it.push({ k: x.k, s: w === 'suli' ? 0.55 : 1, f: true, ...(x.c ? { c: x.c } : {}) });
      continue;
    }
    if (COLOURS.includes(w) && it.length) {
      const x = it[it.length - 1];
      x.c = hueOf(w, x.k);
      if (p) it.push({ k: w, p, c: x.c });
      else x.tag = true;
      p = undefined;
      continue;
    }
    // Its thing already shows how many.
    if (COUNTS.includes(w) && it.length && !p) continue;
    const d = SHOWN_AS[sentence]?.[w];
    const does = doingIn(ws, i);
    it.push({ k: w, ...(p ? { p } : {}), ...(many[i] ? { n: many[i] } : {}), ...(d ? { d } : {}), ...(does ? { does } : {}) });
    p = undefined;
  }
  return it;
}
