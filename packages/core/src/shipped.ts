/**
 * What each unit held until 2026-12-24, when passing a unit's test began to save which lessons it covered. Older saved
 * progress only says which unit was passed, and that covers these lessons, never one added since: the lesson about the
 * learner's character, added that same day, came up with a gold tick for people who had never seen it.
 *
 * Don't edit this when the course changes. It describes old saved progress, not the path.
 */
const LESSONS_THEN: string[][] = [
  ['o-open'],
  ['o-tawa', 'pona-ala'],
  ['o-luka', 'o-pana'],
  ['nimi-open', 'moku', 'ma'],
  ['li', 'suli-lili', 'pona-ike'],
  ['e', 'lukin', 'mi-sina'],
  ['loje', 'pimeja', 'waso-laso'],
  ['jo', 'ni-seme', 'o-a'],
  ['wan-tu', 'en-ale', 'nanpa'],
  ['kala', 'mu', 'noka', 'sijelo'],
  ['lon', 'insa', 'sewi', 'sinpin', 'tan'],
  ['wile', 'ken', 'awen', 'ilo'],
  ['len', 'poki', 'sike', 'lupa'],
  ['seli', 'mun', 'kiwen'],
  ['pilin', 'wawa', 'nasa'],
  ['mama', 'pan', 'esun'],
  ['tenpo', 'sama', 'taso'],
  ['pi', 'pu', 'toki-soweli', 'toki-jan'],
];

/** The intro had no test, and the starter unit no recap or learn lesson. */
export const OLD_UNITS: string[][] = LESSONS_THEN.map((ls, j) =>
  j === 0 ? ls : j === 3 ? [...ls, `test-${j}`] : [...ls, `review-${j}`, `learn-${j}`, `test-${j}`],
);
