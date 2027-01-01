import { describe, expect, it } from 'vitest';
import { gapAlso } from '../src/sentences';
import { sameThing, spread } from '../src/spread';
import {
  ALL_WORDS, BAR_START, canPractiseUnit, unitPracticeId, DAY, EAR_MAX, EAR_MIN, EAR_SURE, nearMisses, closest, SCENED, EAR_TYPE,
  familiar, needsPicture, sentencesFrom, LEARN_FILL, LEARN_MIN_S, learnSentences, PATH_UNITS, LESSONS, LessonRun, LOOK_ID, START_LOOK, MIX_ID, NOUN, ORDER, PH, PICTURED, PRAC_ID, UNITS, WEAK_ID,
  applyEvent, barPercent, buildSteps, canReview, currentLesson, emptyProgress, fade, full, isLocked, isProgressEvent,
  clean, doingIn, wordsOf, knownWords, lesson, lessonWords, mastered, norm, ph, recordAnswer, replay, sceneOf, seeded, shuffle, starsFor,
  COLOURS, SHOWN_AS, countsIn, NUMBERS, coloursIn, hueOf, pickClash, PLACE_PASS, PARTICLES, sentenceKind, sentenceSaid, swappedWord, nearly, sameSentences, alsoTrue, clash, labelLearned, isQuestion, practiceOf, veryWeak, PATH_REVIEWS_SINCE, reviewOpenable, isSimplePath, STARTER_UNIT, isBakedReview, PATH_LEARN_SINCE, PLACE_STOP, strength, testOf, typeStep, unitOf, unitStars, weakestFirst, wordsUpTo, UNLOCK_STARS, REVIEW_MIN, DUE_ID, dueWords, reviewDue, type Progress, type ProgressEvent, type Step, type WordStat,
} from '../src';

const T0 = Date.UTC(2026, 0, 1);

/** Answers every remaining question of a run, right or wrong, logging into p. */
function play(run: LessonRun, p: Progress, right: (s: Step) => boolean, now = T0): ProgressEvent[] {
  const log: ProgressEvent[] = [];
  let guard = 0;
  while (!run.finished) {
    if (++guard > 500) throw new Error('lesson never ends');
    const st = run.step!;
    let ev: ProgressEvent[] = [];
    if (st.t === 'pick') ev = run.answer('opt', right(st) ? st.k : st.o.find((x) => x !== st.k)!, now);
    else if (st.t === 'pickS') ev = run.answer('opt', right(st) ? st.s : st.o.find((x) => x !== st.s)!, now);
    else if (st.t === 'type') ev = run.answer('chk', right(st) ? st.a : 'xx', now);
    else if (st.t === 'typeS') ev = run.answer('chk', right(st) ? st.s : 'xx xx', now); // (One word alone isn't marked.)
    else if (st.t === 'build') {
      if (right(st)) {
        const used = new Set<number>();
        for (const w of st.s.split(' ')) {
          const i = st.tiles.findIndex((x, j) => x === w && !used.has(j));
          used.add(i);
          run.placeTile(i);
        }
        ev = run.answer('chk', '', now);
      } else ev = run.answer('idk', '', now);
    }
    ev.forEach((e) => applyEvent(p, e));
    log.push(...ev);
    run.next();
  }
  const fin = run.complete(now);
  fin.forEach((e) => applyEvent(p, e));
  return [...log, ...fin];
}

const allRight = () => true;

describe('content', () => {
  it('has a pronunciation for every word used in lessons', () => {
    for (const l of LESSONS.values()) {
      for (const w of [...lessonWords(l), ...(l.s || []).flatMap((s) => s.split(' ')), ...(l.w2 || [])]) {
        expect(PH[w], w).toBeTruthy();
      }
    }
  });
  it('gives every unit except the intro a checkpoint at the end', () => {
    UNITS.forEach((u, j) => {
      if (u.nt) expect(testOf(j)).toBeUndefined();
      else expect(u.ls[u.ls.length - 1]).toBe(testOf(j));
    });
  });
  it('checkpoints cover every word their unit teaches', () => {
    UNITS.forEach((u, j) => {
      if (u.nt) return;
      const words = new Set(u.ls.map(lesson).filter((l) => !l.chk).flatMap((l) => [...(l.w || []), ...(l.n || [])]));
      expect(new Set(lesson(testOf(j)!).w2)).toEqual(words);
    });
  });
  it('has unique lesson ids and a path without reviews', () => {
    expect(new Set(ORDER).size).toBe(ORDER.length);
    expect(ORDER).not.toContain(MIX_ID);
    expect(ALL_WORDS.length).toBeGreaterThan(20);
  });
  // Joe, 2026-12-29: "is it obvious enough that moku can be eat and not just food?", "in the context of eating it should show eating pictures".
  it('moku is eating when someone does it, and food when it is the thing', () => {
    const eat = (s: string) => doingIn(s.split(' '), s.split(' ').lastIndexOf('moku'));
    expect(eat('jan li moku')).toEqual({ by: ['jan'] });
    expect(eat('mi moku e kili')).toEqual({ by: ['mi'], e: 'kili' });
    expect(eat('waso pimeja li moku e kili')).toEqual({ by: ['waso'], e: 'kili', c: 'pimeja' });
    // Also after wile, ken, la and taso, as in the words under a scene.
    expect(eat('tenpo kama la mi moku')).toEqual({ by: ['mi'] });
    expect(eat('jan lili li ken ala moku e kili')).toEqual({ by: ['jan'], e: 'kili' });
    expect(eat('tenpo suno la soweli li wile moku')).toEqual({ by: ['soweli'] });
    expect(doingIn('mi wile moku taso moku li weka'.split(' '), 2)).toEqual({ by: ['mi'] });
    expect(wordsOf('jan li wile moku').map((x) => !!x.does)).toEqual([false, false, true]);
    for (const s of ['mi wile moku taso moku li weka', 'moku', 'ni li moku', 'kili li moku', 'moku li pona', 'moku li seli', 'mama li pana e moku', 'moku li lon supa']) expect(eat(s), s).toBeUndefined();
  });
  // The same rule for the other word with two pictures (Joe: moku is "an example of words with different meanings").
  it('kalama is making a sound when someone does it, and a sound when it is the thing', () => {
    expect(doingIn(['pipi', 'li', 'kalama'], 2)).toEqual({ by: ['pipi'] });
    expect(doingIn('sina kute e kalama'.split(' '), 3)).toBeUndefined();
    expect(doingIn('kalama li pona'.split(' '), 0)).toBeUndefined();
  });
  it('builds scenes from sentences', () => {
    expect(sceneOf('jan li moku e kili')).toEqual([{ k: 'jan' }, { k: 'moku', p: 'li', does: { by: ['jan'], e: 'kili' } }, { k: 'kili', p: 'e' }]);
    // mi and sina take no li (Joe, 2026-12-23: signs for li and e).
    expect(sceneOf('mi lukin e sina')).toEqual([{ k: 'mi' }, { k: 'lukin' }, { k: 'sina', p: 'e' }]);
    // Joe, 2026-12-21: compare with a faded copy of the same thing, not a faded person or house.
    expect(sceneOf('tomo li suli')).toEqual([{ k: 'tomo', s: 1.5 }, { k: 'tomo', s: 0.55, f: true }]);
    expect(sceneOf('jan li lili')).toEqual([{ k: 'jan', s: 0.55 }, { k: 'jan', s: 1, f: true }]);
  });
});

describe('text', () => {
  it('normalises answers', () => {
    expect(norm('  Telo!! ')).toBe('telo');
    expect(norm('jan   li\tMOKU.')).toBe('jan li moku');
  });
  // Review, 2026-12-22: soweli, sitelen and kalama had the stress on their second syllable. It's always the first.
  it('stresses the first syllable of every word', () => {
    for (const [w, x] of Object.entries(PH)) if (x.includes('-')) expect(x, w).toMatch(/^[A-Z]+(-[a-z]+)+$/);
    expect([PH.soweli, PH.sitelen, PH.kalama]).toEqual(['SOH-weh-lee', 'SEE-teh-len', 'KAH-lah-mah']);
  });
  it('spells pronunciation and blanks', () => {
    expect(ph('telo')).toBe('TEH-loh');
    expect(ph('ni li _')).toBe('nee lee ___');
    expect(ph('toki!')).toBe('TOH-kee');
  });
  it('fills blanks', () => expect(full({ q: 'jan li _', a: 'moku' })).toBe('jan li moku'));
});

describe('shuffle', () => {
  it('keeps every element and does not modify the input', () => {
    const rng = seeded(1);
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    for (let i = 0; i < 50; i++) {
      const b = shuffle(a, rng);
      expect([...b].sort()).toEqual(a);
    }
    expect(a).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it('can put any element first', () => {
    const rng = seeded(2);
    const firsts = new Set<number>();
    for (let i = 0; i < 300; i++) firsts.add(shuffle([1, 2, 3, 4], rng)[0]);
    expect(firsts).toEqual(new Set([1, 2, 3, 4]));
  });
});

describe('word strength', () => {
  it('counts answers and typed streaks', () => {
    let o = recordAnswer(undefined, true, true, T0);
    o = recordAnswer(o, true, true, T0 + 1000);
    expect(o).toMatchObject({ r: 2, w: 0, ty: 2, h: [1, 1] });
    expect(mastered(o, T0 + 2000)).toBe(true);
    o = recordAnswer(o, false, false, T0 + 3000);
    expect(o.ty).toBe(0);
    expect(mastered(o, T0 + 4000)).toBe(false);
  });
  it('a correct pick keeps the typed streak, a miss resets it', () => {
    let o = recordAnswer(undefined, true, true, T0);
    o = recordAnswer(o, true, false, T0);
    expect(o.ty).toBe(1);
  });
  it('does not change the previous stats', () => {
    const a = recordAnswer(undefined, true, true, T0);
    const copy = JSON.parse(JSON.stringify(a));
    recordAnswer(a, false, true, T0 + DAY);
    expect(a).toEqual(copy);
  });
  it('grows the memory rate with spaced right answers and halves it on a miss', () => {
    let o = recordAnswer(undefined, true, true, T0);
    const s1 = o.s!;
    o = recordAnswer(o, true, true, T0 + 3 * DAY);
    expect(o.s!).toBeGreaterThan(s1);
    const s2 = o.s!;
    o = recordAnswer(o, false, true, T0 + 4 * DAY);
    expect(o.s!).toBeCloseTo(s2 / 2);
  });
  it('each word has its own memory rate', () => {
    let easy = recordAnswer(undefined, true, true, T0);
    let hard = recordAnswer(undefined, false, true, T0);
    for (let d = 1; d <= 4; d++) {
      easy = recordAnswer(easy, true, true, T0 + d * 2 * DAY);
      hard = recordAnswer(hard, d % 2 === 0, true, T0 + d * 2 * DAY);
    }
    expect(easy.s!).toBeGreaterThan(hard.s!);
  });
  it('fades over time, slower for stable words', () => {
    const o = recordAnswer(recordAnswer(undefined, true, true, T0), true, true, T0 + 1);
    const now = strength(o, T0 + 2)!;
    const later = strength(o, T0 + 30 * DAY)!;
    expect(later).toBeLessThan(now);
    const stable = { ...o, s: 100, one: false };
    expect(strength(stable, T0 + 30 * DAY)!).toBeGreaterThan(later);
  });
  // Joe, 2026-12-23: two weeks was too long for a word only got right in one sitting. The other rates stay as they were.
  it('a word only got right in one sitting fades in about four days, and in weeks once right on another day', () => {
    const right = (days: number[]) => days.reduce<WordStat | undefined>((o, d) => recordAnswer(o, true, true, T0 + d * DAY), undefined)!;
    const fadesAfter = (o: WordStat) => {
      let d = 0;
      while (strength(o, o.t! + d * DAY)! >= 0.7) d += 0.25;
      return d;
    };
    expect(fadesAfter(right([0, 0.01]))).toBeCloseTo(4, 0);
    // Later the same day is still one sitting, however often it's asked; the next morning isn't.
    expect(fadesAfter(right([0, 0.01, 0.1, 0.2, 0.3]))).toBeCloseTo(4, 0);
    expect(fadesAfter(right([0, 0.01, 0.5]))).toBeGreaterThan(14);
    expect(fadesAfter(right([0, 1, 3, 7]))).toBeGreaterThan(60);
    // First answered with the clock a year ahead, then corrected (pitfall 84).
    expect(right([365, 0, 1, 3, 7]).one).toBe(false);
  });
  it('is null for unseen words and bars stay in range', () => {
    expect(strength(undefined, T0)).toBeNull();
    expect(barPercent(undefined, T0)).toBe(0);
    const bad = recordAnswer(undefined, false, true, T0);
    expect(barPercent(bad, T0)).toBe(5);
  });
  it('orders words weakest first by the bar shown, mastered last', () => {
    // Mastered (bar 100%) but with lower strength than the 85%-capped words: must still come last.
    const mast = { r: 4, w: 1, ty: 2, s: 3, t: T0, h: [0, 1, 1, 1, 1] };
    const strong = { r: 5, w: 0, ty: 0, s: 3, t: T0, h: [1, 1, 1, 1, 1] };
    const weak = recordAnswer(undefined, false, false, T0);
    const mid = { r: 1, w: 1, ty: 0, s: 3, t: T0, h: [0, 1] };
    const words = { mast, strong, weak, mid };
    expect(mastered(mast, T0)).toBe(true);
    expect(strength(mast, T0)!).toBeLessThan(strength(strong, T0)!);
    const order = weakestFirst(words, ['mast', 'strong', 'weak', 'mid'], T0);
    expect(order).toEqual(['weak', 'mid', 'strong', 'mast']);
    const bars = order.map((k) => barPercent(words[k as keyof typeof words], T0));
    expect(bars).toEqual([...bars].sort((a, b) => a - b));
  });
});

describe('progress log', () => {
  it('replays answers into word stats', () => {
    const p = replay([
      { type: 'answer', t: T0, lesson: 'nimi-open', step: 'type', word: 'telo', ok: true, typed: true, expected: 'telo', given: 'telo' },
      { type: 'answer', t: T0 + 1, lesson: 'nimi-open', step: 'pick', word: 'telo', ok: null, typed: false, expected: 'telo', given: '' },
      { type: 'answer', t: T0 + 2, lesson: 'li', step: 'build', word: null, ok: false, typed: false, expected: 'jan li moku', given: 'jan moku' },
    ]);
    expect(p.words.telo).toMatchObject({ r: 1, w: 1, ty: 0 });
    expect(Object.keys(p.words)).toEqual(['telo']);
    expect(p.started).toBe(true);
  });
  it('keeps best stars and best test score', () => {
    const p = replay([
      { type: 'lessonDone', t: T0, lesson: 'moku', stars: 3 },
      { type: 'lessonDone', t: T0, lesson: 'moku', stars: 1 },
      { type: 'testScore', t: T0, lesson: 'test-3', sc: 7, tot: 10 },
      { type: 'testScore', t: T0, lesson: 'test-3', sc: 9, tot: 10 },
      { type: 'testScore', t: T0, lesson: 'test-3', sc: 5, tot: 10 },
    ]);
    expect(p.stars.moku).toBe(3);
    expect(p.tests['test-3']).toEqual({ sc: 9, tot: 10 });
    expect(p.known.has('kili')).toBe(true);
  });
  it('passing unit 1 also finishes the intro', () => {
    const p = replay([{ type: 'unitPassed', t: T0, unit: 1, stars: { 'o-tawa': 2 } }]);
    expect(p.intro).toBe(true);
    expect(p.done.has('o-open')).toBe(true);
    expect(p.done.has('test-1')).toBe(true);
    expect(p.stars['o-tawa']).toBe(2);
  });
  it('reset forgets progress but keeps settings unless asked', () => {
    const evs: ProgressEvent[] = [
      { type: 'setting', t: T0, key: 'phon', value: false },
      { type: 'pin', t: T0, word: 'telo', on: true },
      { type: 'lessonDone', t: T0, lesson: 'moku', stars: 2 },
      { type: 'reset', t: T0, scope: 'progress' },
    ];
    const p = replay(evs);
    expect(p.done.size).toBe(0);
    expect(p.phon).toBe(false);
    expect(p.pins.has('telo')).toBe(true);
    const q = replay([...evs, { type: 'reset', t: T0, scope: 'all' }]);
    expect(q.phon).toBe(true);
    expect(q.pins.size).toBe(0);
  });
  it('ignores lessons it does not know (old logs keep loading)', () => {
    const p = replay([{ type: 'lessonDone', t: T0, lesson: 'gone', stars: 3 }]);
    expect(p.done.size).toBe(0);
  });
  it('validates imported events', () => {
    expect(isProgressEvent({ type: 'pin', t: 1, word: 'x', on: true })).toBe(true);
    expect(isProgressEvent({ type: 'pin', t: 1, word: 'x' })).toBe(false);
    expect(isProgressEvent({ type: 'nope', t: 1 })).toBe(false);
    expect(isProgressEvent(null)).toBe(false);
  });
});

describe('path', () => {
  // Moving the starter unit to the front must not move existing learners (CLAUDE.md pitfall 13).
  it('old progress keeps its place after the starter unit moved to the front', () => {
    // Was on moku (old order: intro, interface units, then nimi open, moku, ma).
    const p = emptyProgress();
    for (const id of ['o-open', 'o-tawa', 'pona-ala', 'test-1', 'o-luka', 'o-pana', 'test-2', 'nimi-open'])
      applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    expect(currentLesson(p)).toBe('moku');
    // Stopped after the intro: now goes to the starter unit, which comes first.
    const q = emptyProgress();
    applyEvent(q, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    expect(currentLesson(q)).toBe('nimi-open');
    // Partway through the interface units: back to the starter unit, but the full path stays.
    const m = emptyProgress();
    for (const id of ['o-open', 'o-tawa', 'pona-ala', 'test-1', 'o-luka'])
      applyEvent(m, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    expect(currentLesson(m)).toBe('nimi-open');
    expect(isSimplePath(m)).toBe(false);
    // Already past the starter unit in the old order: stays past it.
    const r = emptyProgress();
    applyEvent(r, { type: 'lessonDone', t: T0, lesson: 'li', stars: 3 });
    expect(isSimplePath(r)).toBe(false);
  });
  it('starts with the simple starter unit, then the intro, opening lessons one at a time', () => {
    const p = emptyProgress();
    expect(currentLesson(p)).toBe('nimi-open');
    expect(isSimplePath(p)).toBe(true);
    expect(isLocked('o-open', p)).toBe(true);
    // The starter unit only has easy picture words, no interface words.
    for (const id of UNITS[STARTER_UNIT].ls) expect(lesson(id).ui).toBeUndefined();
    applyEvent(p, { type: 'unitPassed', t: T0, unit: STARTER_UNIT, stars: {} });
    expect(isSimplePath(p)).toBe(false);
    expect(currentLesson(p)).toBe('o-open');
    expect(isLocked('o-open', p)).toBe(false);
    expect(isLocked('o-tawa', p)).toBe(true);
    expect(isLocked('test-1', p)).toBe(true);
    // The intro has nothing to score, so finishing it is enough.
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    expect(currentLesson(p)).toBe('o-tawa');
    expect(isLocked('o-tawa', p)).toBe(false);
    expect(isLocked('pona-ala', p)).toBe(true);
    // Passing a checkpoint clears its whole unit, whatever the stars.
    applyEvent(p, { type: 'unitPassed', t: T0, unit: 1, stars: { 'o-tawa': 1 } });
    expect(isLocked('o-luka', p)).toBe(false);
    expect(currentLesson(p)).toBe('o-luka');
  });
  it('typing a lone word shows just the picture and a blank, and "ni li <word>" still counts', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    for (const id of ORDER.slice(0, 8))
      for (const s of buildSteps(lesson(id), p, seeded(1), T0).steps) if (s.t === 'type') expect(s.q).not.toContain('ni li _');
    expect(typeStep('moku').q).toBe('_');
    const run = new LessonRun({ ...lesson(PRAC_ID), w: ['moku'] }, p, seeded(2), T0);
    while (run.step!.t !== 'type') run.next();
    run.answer('chk', 'ni li moku', T0);
    expect(run.fb!.ok).toBe(true);
  });
  it('finished lessons stay open even when an earlier one has one star (older progress)', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'unitPassed', t: T0, unit: STARTER_UNIT, stars: {} });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-tawa', stars: 1 });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'pona-ala', stars: 3 });
    // A one-star lesson with a finished lesson after it no longer holds the path back.
    // (The learn lesson after pona-ala is waived: pona-ala was cleared before it existed.)
    const next = ORDER[ORDER.indexOf('pona-ala') + 2];
    expect(lesson(next).chk).toBe(true);
    expect(currentLesson(p)).toBe(next);
    expect(isLocked('pona-ala', p)).toBe(false);
    expect(isLocked(next, p)).toBe(false);
    expect(isLocked(ORDER[ORDER.indexOf(next) + 1], p)).toBe(true);
  });
  it('after a review, the path waits a while before asking for another', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-tawa', stars: 3 });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'review-1', stars: 3 });
    for (const w of ['sona', 'tawa', 'lukin', 'pona', 'ala'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'o-tawa', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    const later = T0 + 200 * DAY;
    expect(reviewDue(p, later)).toBe(true);
    // Finishing a real review run logs it.
    const run = new LessonRun(lesson(DUE_ID), p, seeded(4), later);
    for (let g = 0; !run.finished && g < 200; g++) {
      const st = run.step!;
      if (st.t === 'pick') run.answer('opt', st.k, later);
      else if (st.t === 'type') run.answer('chk', st.a, later);
      run.next();
    }
    for (const e of run.complete(later)) applyEvent(p, e);
    expect(p.lastReview).toBe(later);
    expect(reviewDue(p, later + 60_000)).toBe(false);
    expect(reviewDue(p, later + 13 * 3600_000)).toBe(true);
  });
  it('a button label shows once its pictured words have been answered right', () => {
    const p = emptyProgress();
    expect(labelLearned(p, 'o lukin')).toBe(false);
    applyEvent(p, { type: 'answer', t: T0, lesson: 'o-tawa', step: 'pick', word: 'lukin', ok: false, typed: false, expected: 'lukin', given: 'sona' });
    expect(labelLearned(p, 'o lukin')).toBe(false);
    applyEvent(p, { type: 'answer', t: T0, lesson: 'o-tawa', step: 'pick', word: 'lukin', ok: true, typed: false, expected: 'lukin', given: 'lukin' });
    expect(labelLearned(p, 'o lukin')).toBe(true);
    expect(labelLearned(p, 'o lukin sin')).toBe(false);
  });
  // Joe, 2026-12-19: the intro lesson asks nothing, so after placement its labels never showed.
  it("an intro lesson's labels show once it's finished or placed past", () => {
    const p = emptyProgress();
    expect(labelLearned(p, 'o lukin sin')).toBe(false);
    // Placed past it: everything up to the first lesson after o-open passed.
    for (const id of ORDER.slice(0, ORDER.indexOf('o-open'))) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    expect(labelLearned(p, 'o lukin sin')).toBe(false); // o-open is current: not yet
    const q = emptyProgress();
    for (const id of ORDER.slice(0, ORDER.indexOf('o-tawa') + 1)) applyEvent(q, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    expect(labelLearned(q, 'o lukin sin')).toBe(true);
    // Finished it.
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    expect(labelLearned(p, 'o pali sin e nimi')).toBe(true);
    // Words outside it still wait to be answered.
    expect(labelLearned(p, 'ijo li seme')).toBe(false);
  });
  it('placement stops after three ? in a row, or once a pass is out of reach', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson(testOf(1)!), p, seeded(5), T0, 1);
    const total = run.steps.filter(isQuestion).length;
    let asked = 0;
    while (!run.finished) {
      if (isQuestion(run.step!)) {
        run.answer('idk', '', T0);
        asked++;
      }
      run.next();
    }
    expect(asked).toBeLessThanOrEqual(PLACE_STOP);
    expect(asked).toBeLessThan(total);
    expect(run.stoppedEarly).toBe(true);
    const evs = run.complete(T0);
    expect(run.pass).toBe(false);
    expect(evs.some((e) => e.type === 'testScore' || e.type === 'unitPassed')).toBe(false);
    // Right answers, then three ?: still stopped, and not passed on a partial score.
    const r2 = new LessonRun(lesson(testOf(1)!), p, seeded(5), T0, 1);
    let k = 0;
    while (!r2.finished) {
      const st = r2.step!;
      if (isQuestion(st)) {
        if (k++ < 3) {
          if (st.t === 'pick') r2.answer('opt', st.k, T0);
          else if (st.t === 'type') r2.answer('chk', st.a, T0);
          else if (st.t === 'pickS') r2.answer('opt', st.s, T0);
          else if (st.t === 'typeS') r2.answer('chk', st.s, T0);
          else if (st.t === 'build') {
            st.s.split(' ').forEach((w) => r2.placeTile(st.tiles.findIndex((t, j) => t === w && !r2.arr.includes(j))));
            r2.answer('chk', '', T0);
          }
        } else r2.answer('idk', '', T0);
      }
      r2.next();
    }
    expect(k).toBeLessThanOrEqual(3 + PLACE_STOP);
    expect(r2.stoppedEarly).toBe(true);
    r2.complete(T0);
    expect(r2.pass).toBe(false);
    // Wrong answers alone don't trip the ? rule; they stop it only once a pass is out of reach.
    const r3 = new LessonRun(lesson(testOf(1)!), p, seeded(5), T0, 1);
    while (!r3.finished) {
      const st = r3.step!;
      if (isQuestion(st)) {
        if (st.t === 'pick') r3.answer('opt', st.o.find((x) => x !== st.k)!, T0);
        else if (st.t === 'type' || st.t === 'typeS') r3.answer('chk', 'xx', T0);
        else if (st.t === 'pickS') r3.answer('opt', st.o.find((x) => x !== st.s)!, T0);
        else {
          r3.placeTile(0);
          r3.answer('chk', '', T0);
        }
      }
      r3.next();
    }
    expect(r3.missRun).toBe(0);
    expect(r3.stoppedEarly).toBe(true);
    // A normal unit test still asks everything.
    const t = new LessonRun(lesson(testOf(1)!), p, seeded(5), T0);
    let n = 0;
    while (!t.finished) {
      if (isQuestion(t.step!)) {
        t.answer('idk', '', T0);
        n++;
      }
      t.next();
    }
    expect(n).toBe(total);
  });
  it('the learn round goes straight to typing, with a picture first only for very weak words', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'nimi-open', stars: 3 });
    const ans = (word: string, ok: boolean) =>
      applyEvent(p, { type: 'answer', t: T0, lesson: 'nimi-open', step: 'type', word, ok, typed: true, expected: word, given: ok ? word : 'x' });
    // (The five weakest get a picture, and words never answered are weaker still, so answer the rest.)
    knownWords(p).forEach((w) => ans(w, true));
    ans('suno', true);
    ans('suno', true);
    ans('telo', true);
    ans('telo', false); // last answer wrong: very weak
    const steps = buildSteps(lesson(WEAK_ID), p, seeded(2), T0).steps;
    const picked = steps.flatMap((s) => (s.t === 'pick' ? [s.k] : []));
    expect(picked).toContain('telo');
    expect(picked).not.toContain('suno');
    expect(steps.filter((s) => s.t === 'type').length).toBeGreaterThan(0);
    expect(veryWeak(undefined, T0)).toBe(true);
    // More than five shaky words: the weakest five get the picture.
    const weak = knownWords(p).filter((w) => w !== 'telo').slice(0, 6);
    weak.forEach((w) => ans(w, false));
    ['telo', 'telo', 'telo'].forEach((w) => ans(w, false));
    const five = buildSteps(lesson(WEAK_ID), p, seeded(2), T0).steps.flatMap((s) => (s.t === 'pick' ? [s.k] : []));
    expect(five).toHaveLength(5);
    expect(five).toContain('telo');
  });
  // Bug (Joe, 2026-12-18): a review asked kili, which he'd never been shown. Placement had
  // passed its unit, and every word of a passed unit counted as known.
  it('words from a unit passed by a test count as known only once asked', () => {
    const p = emptyProgress();
    const u = UNITS.findIndex((x) => x.ls.includes('moku'));
    applyEvent(p, { type: 'answer', t: T0, lesson: testOf(u)!, step: 'type', word: 'soweli', ok: true, typed: true, expected: 'soweli', given: 'soweli' });
    applyEvent(p, { type: 'unitPassed', t: T0, unit: u, stars: { moku: 1 } });
    const kw = knownWords(p);
    expect(kw).toContain('soweli');
    expect(kw).not.toContain('kili');
    // A lesson actually worked through still teaches all its words.
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'moku', stars: 3 });
    expect(knownWords(p)).toContain('kili');
  });
  it('each unit has a review baked in midway, drilling earlier words, and it counts as a review', () => {
    for (const u of UNITS.filter((x) => !x.nt && !x.simple)) {
      const rv = u.ls.filter((id) => lesson(id).mix === 4);
      expect(rv.length).toBe(1);
      expect(u.ls.indexOf(rv[0])).toBeGreaterThan(0);
      expect(lesson(u.ls[u.ls.length - 1]).chk).toBe(true);
    }
    const N = PATH_REVIEWS_SINCE + DAY;
    const p = emptyProgress();
    applyEvent(p, { type: 'unitPassed', t: N, unit: STARTER_UNIT, stars: {} });
    applyEvent(p, { type: 'lessonDone', t: N, lesson: 'o-open' });
    for (const w of ['tawa', 'lukin', 'sona', 'pona'])
      applyEvent(p, { type: 'answer', t: N, lesson: 'o-tawa', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    applyEvent(p, { type: 'lessonDone', t: N, lesson: 'o-tawa', stars: 3 });
    expect(currentLesson(p)).toBe('review-1');
    expect(isLocked('pona-ala', p)).toBe(true);
    const steps = buildSteps(lesson('review-1'), p, seeded(3), N);
    // Only words actually met, never ones merely listed in an earlier lesson.
    expect(new Set(steps.lesson.w)).toEqual(new Set(['tawa', 'lukin', 'sona', 'pona']));
    expect(steps.steps.some((s) => s.t === 'type')).toBe(true);
    // Joe, 2026-12-23: no multiple choice for words known well. Only one missed last time gets its picture first.
    expect(steps.steps.some((s) => s.t === 'pick')).toBe(false);
    const missed = { ...p, words: { ...p.words, sona: recordAnswer(p.words.sona, false, true, N) } };
    const again = buildSteps(lesson('review-1'), missed, seeded(3), N).steps;
    expect(again.flatMap((s) => (s.t === 'pick' ? [s.k] : []))).toEqual(['sona']);
    expect(again.findIndex((s) => s.t === 'pick')).toBeLessThan(again.findIndex((s) => s.t === 'type'));
    // No faded-words review right before a baked-in one.
    expect(reviewDue(p, N + 200 * DAY)).toBe(false);
    // One star doesn't clear it or start the gap; clearing it does, replaying it doesn't.
    applyEvent(p, { type: 'lessonDone', t: N + DAY, lesson: 'review-1', stars: 1 });
    expect(p.lastReview).toBe(0);
    applyEvent(p, { type: 'lessonDone', t: N + 2 * DAY, lesson: 'review-1', stars: 3 });
    expect(p.lastReview).toBe(N + 2 * DAY);
    expect(currentLesson(p)).toBe('pona-ala');
    applyEvent(p, { type: 'lessonDone', t: N + 9 * DAY, lesson: 'review-1', stars: 3 });
    expect(p.lastReview).toBe(N + 2 * DAY);
    // Placed past it with too few words met: the path doesn't wait for it.
    const q = emptyProgress();
    applyEvent(q, { type: 'unitPassed', t: N, unit: 1, stars: {} });
    expect(currentLesson(q)).not.toBe('review-2');
    // With nothing known at all it has nothing to ask, and the path shows it as not openable.
    expect(reviewOpenable(q, 'review-2')).toBe(false);
    // Once some words are known, opened anyway, it asks those.
    for (const w of ['tawa', 'lukin'])
      applyEvent(q, { type: 'answer', t: N, lesson: 'test-1', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    expect(reviewOpenable(q, 'review-2')).toBe(true);
    expect(buildSteps(lesson('review-2'), q, seeded(3), N).steps.length).toBeGreaterThan(0);
  });
  // Joe, 2026-12-18: one recap and one learn lesson in every unit, to keep the practice going.
  it('each unit has a learn lesson right before its checkpoint, drilling that unit\'s words', () => {
    for (const u of UNITS.filter((x) => !x.nt && !x.simple)) {
      expect(lesson(u.ls[u.ls.length - 2]).mix).toBe(5);
      expect(u.ls.filter((id) => lesson(id).mix === 4)).toHaveLength(1);
    }
    // Unit 1 (o tawa), after the starter unit and the intro.
    const J = 1;
    const N = PATH_LEARN_SINCE + DAY;
    const p = emptyProgress();
    applyEvent(p, { type: 'unitPassed', t: N, unit: STARTER_UNIT, stars: {} });
    applyEvent(p, { type: 'lessonDone', t: N, lesson: 'o-open', stars: 3 });
    const mine = [...new Set(UNITS[J].ls.flatMap((id) => [...(lesson(id).w || []), ...(lesson(id).n || [])]))];
    const ans = (w: string) => applyEvent(p, { type: 'answer', t: N, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    mine.forEach(ans);
    for (const id of UNITS[J].ls.filter((id) => !lesson(id).mix && !lesson(id).chk)) applyEvent(p, { type: 'lessonDone', t: N, lesson: id, stars: 3 });
    applyEvent(p, { type: 'lessonDone', t: N, lesson: `review-${J}`, stars: 3 });
    expect(currentLesson(p)).toBe(`learn-${J}`);
    const w = buildSteps(lesson(`learn-${J}`), p, seeded(4), N).lesson.w!;
    expect(w.length).toBeGreaterThan(0);
    for (const k of w) expect(mine).toContain(k);
    applyEvent(p, { type: 'lessonDone', t: N, lesson: `learn-${J}`, stars: 3 });
    expect(currentLesson(p)).toBe(testOf(J));
  });

  // Joe, 2026-12-23: "Just seemed to do a really short learning brain lesson", three words before a test with sentences.
  // Joe, 2026-12-29: "could there be a per module practice where you just practice words from that module?"
  it("a unit's own practice asks only that unit's words and sentences, met so far", () => {
    const p = emptyProgress();
    const J = UNITS.findIndex((u) => u.ls.includes('jo'));
    const id = unitPracticeId(J);
    const doAll = (l: string) => {
      for (const w of lessonWords(lesson(l))) applyEvent(p, { type: 'answer', t: T0, lesson: l, step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
      applyEvent(p, { type: 'lessonDone', t: T0, lesson: l, stars: 3 });
    };
    for (const l of ORDER.slice(0, ORDER.indexOf(UNITS[J].ls[0]))) doAll(l);
    // Nothing of the unit met yet, so nothing to practise, and it never fills up with other units' words.
    expect(canPractiseUnit(p, J)).toBe(false);
    expect(buildSteps(lesson(id), p, seeded(1), T0).steps).toHaveLength(0);
    // After its first lesson, that lesson's words alone, however few.
    doAll('jo');
    expect(canPractiseUnit(p, J)).toBe(true);
    const words = (n: number) => buildSteps(lesson(id), p, seeded(n), T0).lesson.w!;
    expect(new Set(words(1))).toEqual(new Set(lessonWords(lesson('jo')).filter((w) => PICTURED.has(w))));
    for (const l of UNITS[J].ls) doAll(l);
    const own = new Set(UNITS[J].ls.flatMap((l) => lessonWords(lesson(l))));
    const lines = UNITS[J].ls.flatMap((l) => lesson(l).s ?? []);
    for (let seed = 1; seed < 20; seed++) {
      const { lesson: L, steps } = buildSteps(lesson(id), p, seeded(seed), T0);
      L.w!.forEach((w) => expect(own).toContain(w));
      const S = steps.flatMap((s) => (s.t === 'build' || s.t === 'typeS' ? [s.s] : []));
      expect(S.length).toBeGreaterThanOrEqual(LEARN_MIN_S);
      S.forEach((s) => expect(lines).toContain(s));
    }
    // The stories unit asks the words in its stories too, but the ones it teaches come first (code review).
    for (const l of ORDER) if (!p.done.has(l)) doAll(l);
    const K = UNITS.findIndex((u) => u.ls.includes('pi'));
    const taught = UNITS[K].ls.flatMap((l) => lessonWords(lesson(l))).filter((w) => PICTURED.has(w));
    expect(taught.length).toBeGreaterThan(0);
    const got = buildSteps(lesson(unitPracticeId(K)), p, seeded(1), T0 + 30 * DAY).lesson.w!;
    taught.forEach((w) => expect(got).toContain(w));
    // It's extra: nothing is logged as done, and no stars.
    const run = new LessonRun(lesson(id), p, seeded(1), T0);
    expect(run.complete(T0)).toEqual([]);
    expect(run.stars).toBe(0);
    expect(ORDER).not.toContain(id);
  });

  it('a learn lesson is filled up with the unit\'s sentences, some built and some typed whole', () => {
    const upTo = (id: string, right = 1) => {
      const p = emptyProgress();
      for (const l of ORDER.slice(0, ORDER.indexOf(id))) {
        for (const w of lessonWords(lesson(l)))
          for (let i = 0; i < right; i++)
            applyEvent(p, { type: 'answer', t: T0, lesson: l, step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
        for (const s of lesson(l).s ?? [])
          applyEvent(p, { type: 'answer', t: T0, lesson: l, step: 'build', word: null, ok: true, typed: false, expected: s, given: s });
        applyEvent(p, { type: 'lessonDone', t: T0, lesson: l, stars: 3 });
      }
      return p;
    };
    const J = UNITS.findIndex((u) => u.ls.includes('mi-sina'));
    const id = `learn-${J}`;
    const p = upTo(id);
    const all = UNITS[J].ls.flatMap((l) => lesson(l).s ?? []);
    for (let seed = 1; seed < 20; seed++) {
      const { steps } = buildSteps(lesson(id), p, seeded(seed), T0);
      expect(steps).toHaveLength(LEARN_FILL);
      const S = steps.flatMap((s) => (s.t === 'build' || s.t === 'typeS' ? [s.s] : []));
      expect(new Set(S).size).toBe(S.length);
      S.forEach((s) => expect(all).toContain(s));
      expect(steps.some((s) => s.t === 'build')).toBe(true);
      expect(steps.some((s) => s.t === 'typeS')).toBe(true);
      // Every sentence lesson of the unit comes up, the e lesson, which has no words of its own, included.
      for (const l of ['e', 'lukin', 'mi-sina']) expect(S.some((s) => lesson(l).s!.includes(s))).toBe(true);
    }
    // A kind never built isn't typed.
    const q = { ...p, built: new Set<string>() };
    expect(buildSteps(lesson(id), q, seeded(1), T0).steps.some((s) => s.t === 'typeS')).toBe(false);
    // A unit with more words gets fewer, but always two: its test asks two. Units without sentences get none.
    const K = UNITS.findIndex((u) => u.ls.includes('li'));
    const shaky = upTo(`learn-${K}`);
    for (const w of ['lape', 'suli', 'lili', 'pona', 'ike'])
      applyEvent(shaky, { type: 'answer', t: T0, lesson: 'li', step: 'type', word: w, ok: false, typed: true, expected: w, given: '' });
    const long = buildSteps(lesson(`learn-${K}`), shaky, seeded(1), T0).steps;
    expect(long.filter((s) => s.t === 'pick')).toHaveLength(5);
    expect(long.filter((s) => s.t === 'build' || s.t === 'typeS')).toHaveLength(LEARN_MIN_S);
    expect(buildSteps(lesson('learn-1'), upTo('learn-1'), seeded(1), T0).steps.every((s) => s.t === 'type' || s.t === 'pick')).toBe(true);
    // Those two are the ones with the weakest words, whichever lesson they're from.
    const last = upTo(`learn-${K}`, 2);
    for (const w of ['pona', 'ike', 'pona', 'ike'])
      applyEvent(last, { type: 'answer', t: T0, lesson: 'pona-ike', step: 'type', word: w, ok: false, typed: true, expected: w, given: '' });
    for (let seed = 1; seed < 6; seed++) {
      const first = learnSentences(lesson(`learn-${K}`), last, 2, knownWords(last), seeded(seed), T0)[0];
      expect(lesson('pona-ike').s).toContain(first);
    }
    // e not shown or used yet (skipped ahead by a test that asked no such sentence): none with e.
    const noE = upTo(id);
    noE.taught.delete('e');
    noE.built = new Set([...noE.built].filter((k) => !k.includes('e')));
    for (let seed = 1; seed < 20; seed++)
      buildSteps(lesson(id), noE, seeded(seed), T0).steps.forEach((s) => {
        if (s.t === 'build' || s.t === 'typeS') expect(s.s.split(' ')).not.toContain('e');
        if (s.t === 'build') expect(s.tiles).not.toContain('e'); // Nor as a spare block (Codex review).
      });
    // No sentence with a word never met.
    const gap = upTo(id);
    delete gap.words.kili;
    gap.taught.delete('moku'); // (The lesson kili is in, only placed past.)
    const G = buildSteps(lesson(id), gap, seeded(1), T0).steps;
    G.forEach((s) => (s.t === 'build' || s.t === 'typeS') && expect(s.t === 'build' ? s.tiles : s.s.split(' ')).not.toContain('kili'));
  });

  // Joe, 2026-12-18: the simple starter unit has no recap or learn lesson, just its word lessons and test.
  it('the starter unit is its word lessons and its checkpoint only', () => {
    const ls = UNITS[STARTER_UNIT].ls.map((id) => lesson(id));
    expect(ls.some((l) => l.mix)).toBe(false);
    expect(ls[ls.length - 1].chk).toBe(true);
  });

  // Code review: some learners cleared the starter unit's recap before it was removed.
  it("a saved clear of the starter unit's old recap still counts", () => {
    const p = emptyProgress();
    const N = PATH_REVIEWS_SINCE + DAY;
    applyEvent(p, { type: 'lessonDone', t: N, lesson: `review-${STARTER_UNIT}`, stars: 3 });
    expect(p.lastReview).toBe(N);
  });
  it('needs two stars to open the next lesson', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'unitPassed', t: T0, unit: STARTER_UNIT, stars: {} });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-tawa', stars: 1 });
    expect(p.done.has('o-tawa')).toBe(true);
    expect(currentLesson(p)).toBe('o-tawa');
    expect(isLocked('pona-ala', p)).toBe(true);
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-tawa', stars: UNLOCK_STARS });
    // Cleared before baked-in reviews existed (T0), so the path doesn't send them back to one.
    expect(currentLesson(p)).toBe('pona-ala');
  });
  it('asks for a review once several known words have faded, and answering clears it', () => {
    const p = emptyProgress();
    for (const id of UNITS[1].ls) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    const ws = knownWords(p).slice(0, REVIEW_MIN);
    expect(ws.length).toBe(REVIEW_MIN);
    for (const w of ws) applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    expect(reviewDue(p, T0 + DAY)).toBe(false);
    const later = T0 + 120 * DAY;
    expect(dueWords(p, later).sort()).toEqual([...ws].sort());
    expect(reviewDue(p, later)).toBe(true);
    const run = new LessonRun(lesson(DUE_ID), p, seeded(5), later);
    expect(new Set(run.lesson.w)).toEqual(new Set(ws));
    // Even with mistakes, answering refreshes the words, so the review goes away.
    play(run, p, (st) => st.t !== 'pick', later);
    expect(p.done.has(DUE_ID)).toBe(false);
    expect(reviewDue(p, later)).toBe(false);
  });
  it('review words only come from finished lessons and only pictured words', () => {
    const p = emptyProgress();
    expect(knownWords(p)).toEqual([]);
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'li' });
    expect(knownWords(p)).toEqual(['lape']);
    // A word answered in an unfinished lesson is not a review word.
    applyEvent(p, { type: 'answer', t: T0, lesson: 'moku', step: 'type', word: 'kili', ok: true, typed: true, expected: 'kili', given: 'kili' });
    expect(knownWords(p)).not.toContain('kili');
  });
  it('review buttons need pali and nimi', () => {
    const p = emptyProgress();
    expect(canReview(p)).toBe(false);
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-pana' });
    expect(canReview(p)).toBe(true);
  });
});

describe('lesson steps', () => {
  const rng = seeded(42);
  it('every course lesson builds valid steps', () => {
    for (let seed = 0; seed < 30; seed++) {
      const r = seeded(seed);
      for (const id of ORDER) {
        // A baked-in review with nothing met yet is skipped by the path, so it has no steps.
        if (isBakedReview(lesson(id))) continue;
        const { steps } = buildSteps(lesson(id), emptyProgress(), r, T0);
        expect(steps.length, id).toBeGreaterThan(0);
        for (const st of steps) {
          if (st.t === 'pick') {
            expect(st.o).toContain(st.k);
            expect(new Set(st.o).size).toBe(st.o.length);
            expect(st.o.length).toBeGreaterThanOrEqual(3); // fewer than 4 while few words are met
            st.o.forEach((k) => expect(PICTURED.has(k), k).toBe(true));
          }
          if (st.t === 'pickS') expect(st.o).toContain(st.s);
          if (st.t === 'type') {
            expect(st.q.split(' ').filter((w) => w === '_')).toHaveLength(1);
            expect(st.a).toBeTruthy();
          }
          if (st.t === 'build') {
            const tiles = [...st.tiles];
            for (const w of st.s.split(' ')) {
              const i = tiles.indexOf(w);
              expect(i, `${st.s} needs ${w}`).toBeGreaterThanOrEqual(0);
              tiles.splice(i, 1);
            }
          }
        }
      }
    }
  });
  it('shows words, then picks, then typing', () => {
    const { steps } = buildSteps(lesson('nimi-open'), emptyProgress(), rng, T0);
    expect(steps.map((s) => s.t)).toEqual(['learn', 'learn', 'learn', 'pick', 'pick', 'pick', 'type', 'type', 'type']);
  });
  it('the intro only shows words', () => {
    const { steps } = buildSteps(lesson('o-open'), emptyProgress(), rng, T0);
    expect(steps.every((s) => s.t === 'learn')).toBe(true);
  });
  it('unit 0 lessons skip straight to picking after the intro', () => {
    const p = replay([{ type: 'lessonDone', t: T0, lesson: 'o-open' }]);
    const { steps } = buildSteps(lesson('o-tawa'), p, rng, T0);
    expect(steps[0].t).toBe('pick');
  });
  it('redoing a finished lesson skips the word screens', () => {
    const p = emptyProgress();
    play(new LessonRun(lesson('moku'), p, rng, T0), p, () => true);
    const { steps } = buildSteps(lesson('moku'), p, rng, T0);
    expect(steps.some((s) => s.t === 'learn')).toBe(false);
  });
  it('grammar lessons teach the pattern and build sentences', () => {
    const { steps } = buildSteps(lesson('li'), emptyProgress(), rng, T0);
    const kinds = steps.map((s) => s.t);
    expect(kinds).toContain('rule');
    expect(kinds.filter((k) => k === 'see')).toHaveLength(3);
    expect(kinds.filter((k) => k === 'build')).toHaveLength(2);
  });
  it('brings back up to two missed, unmastered words as reviews', () => {
    const p = emptyProgress();
    for (const w of ['telo', 'suno', 'jan', 'kili'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok: false, typed: true, expected: w, given: '' });
    const { steps } = buildSteps(lesson('ma'), p, rng, T0);
    const rv = steps.filter((s) => s.t === 'type' && s.rv);
    expect(rv).toHaveLength(2);
  });
  // Joe, 2026-12-29: "Should end of module quizzes maybe just be fully typed out questions?" ("soweli li ___" gave
  // most of the sentence away.)
  it('tests and the placement quiz type whole sentences, with no gaps, and still ask every word', () => {
    for (const j of PATH_UNITS) {
      const id = testOf(j);
      if (!id) continue;
      const L = lesson(id);
      for (const place of [false, true])
        for (let n = 1; n < 30; n++) {
          const { steps } = buildSteps(L, emptyProgress(), seeded(n), T0, place);
          const words = steps.flatMap((s) => (s.t === 'type' ? [s] : []));
          const lines = steps.flatMap((s) => (s.t === 'typeS' ? [s.s] : []));
          expect(words.length + lines.length, id).toBe(steps.length);
          // A word on its own only where no sentence of the unit has it.
          for (const s of words) {
            expect(s.q, id).toBe('_');
            expect(L.s2!.some((x) => x.split(' ').includes(s.a)), s.a).toBe(false);
          }
          expect(new Set(lines).size, id).toBe(lines.length);
          for (const w of L.w2!) expect(words.some((s) => s.a === w) || lines.some((x) => x.split(' ').includes(w)), `${id} ${w}`).toBe(true);
          expect(steps.length, id).toBeGreaterThanOrEqual(5);
        }
    }
  });
  it("a sentence typed right in a test credits the unit's words said in it; a missed one doesn't", () => {
    const ask = (id: string, s: string, v: string) => {
      const p = emptyProgress();
      const run = new LessonRun(lesson(id), p, seeded(1), T0);
      run.steps = [{ t: 'typeS', s }];
      const ev = run.answer('chk', v, T0);
      ev.forEach((e) => expect(isProgressEvent(JSON.parse(JSON.stringify(e)))).toBe(true));
      ev.forEach((e) => applyEvent(p, e));
      return Object.keys(p.words).filter((w) => p.words[w].r > 0);
    };
    expect(ask('test-6', 'soweli pimeja li lape', 'soweli pimeja li lape')).toEqual(['pimeja']);
    expect(ask('test-5', 'mi lukin e sina', 'mi lukin e sina').sort()).toEqual(['lukin', 'mi', 'sina']);
    // One of a thing needn't be counted, but then wan wasn't shown to be known.
    expect(ask('test-8', 'jan wan li jo e kili mute', 'jan li jo e kili mute')).toEqual(['mute']);
    expect(ask('test-6', 'soweli pimeja li lape', 'soweli li lape')).toEqual([]);
    // Lessons ask their words on their own too, so there a sentence credits none.
    expect(ask('pimeja', 'soweli li pimeja', 'soweli li pimeja')).toEqual([]);
    expect(isProgressEvent({ type: 'answer', t: 1, lesson: 'x', step: 'typeS', word: null, ok: true, typed: true, expected: '', given: '', knew: [1] })).toBe(false);
  });
  /** Answers one sentence of a unit's test, hint(typed) first if given; the event it logs. */
  const inTest = (id: string, s: string, v: string | null, hint?: string) => {
    const run = new LessonRun(lesson(id), emptyProgress(), seeded(1), T0);
    run.steps = [{ t: 'typeS', s }];
    if (hint !== undefined) run.hintLetter(hint);
    const e = (v === null ? run.answer('idk', '', T0) : run.answer('chk', v, T0))[0];
    return e.type === 'answer' ? e : null!;
  };
  // Code review, 2026-12-29: with no word on the miss, it never came back in a review.
  it("a missed sentence in a test is a miss for the unit's words that weren't given", () => {
    expect(inTest('test-13', 'len li jaki', null).lost).toEqual(['jaki']);
    expect(inTest('test-13', 'len li jaki', 'len li lete').lost).toEqual(['jaki']);
    // All there, in the wrong order: it isn't clear which isn't known.
    expect(inTest('test-6', 'soweli li pimeja', 'pimeja li soweli').lost).toBeUndefined();
    // Swapped another word: laso was typed right.
    expect(inTest('test-6', 'kasi li laso', 'kili li laso')).toMatchObject({ swap: 'kasi' });
    expect(inTest('test-6', 'kasi li laso', 'kili li laso').lost).toBeUndefined();
    // Words typed before the first ? were known.
    expect(inTest('test-5', 'mi lukin e sina', 'mi lukin e sina', 'mi lukin e s').lost).toEqual(['sina']);
    expect(inTest('test-5', 'mi lukin e sina', 'mi lukin e sina', 'mi lukin').lost).toEqual(['sina']);
    expect(inTest('test-5', 'mi lukin e sina', 'mi lukin e sina', '').lost!.sort()).toEqual(['lukin', 'mi', 'sina']);
    // One miss each, even when the word is also the one swapped, and it makes the word one to review.
    const p = emptyProgress();
    const e = inTest('test-6', 'kili li loje', 'kili li laso');
    expect(e).toMatchObject({ swap: 'loje', lost: ['loje'] });
    applyEvent(p, e);
    expect(p.words.loje).toMatchObject({ r: 0, w: 1 });
  });
  // Codex, 2026-12-29: the second swap still counted.
  it('a word swapped in two sentences of a test is one miss, the unit\'s own or an older one', () => {
    for (const [w, S, V] of [
      ['lape', ['waso li lape', 'jan li lape'], ['waso li suno', 'jan li suno']],
      ['soweli', ['soweli li lape', 'soweli li lili'], ['tomo li lape', 'tomo li lili']],
    ] as const) {
      const p = emptyProgress();
      for (const id of ORDER.slice(0, ORDER.indexOf('test-4'))) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      const run = new LessonRun(lesson('test-4'), p, seeded(1), T0);
      run.steps = S.map((s) => ({ t: 'typeS', s }));
      for (const v of V) {
        run.answer('chk', v, T0).forEach((e) => applyEvent(p, e));
        expect(run.fb!.ok).toBe(false);
        run.next();
      }
      expect(p.words[w].w, w).toBe(1);
    }
  });
  it('a test credits a word once, however many of its sentences have it', () => {
    for (let n = 1; n < 10; n++) {
      const p = emptyProgress();
      play(new LessonRun(lesson('test-10'), p, seeded(n), T0, 10), p, allRight);
      for (const w of lesson('test-10').w2!) expect(p.words[w]?.r, w).toBe(1);
    }
  });
  it("two slips still pass each unit of the placement quiz, one a unit's own test", () => {
    for (const j of PATH_UNITS) {
      if (!testOf(j)) continue;
      for (const [place, slips] of [[j, [1, 4]], [-1, [1]]] as const) {
        const p = emptyProgress();
        const run = new LessonRun(lesson(testOf(j)!), p, seeded(3), T0, place);
        let n = 0;
        play(run, p, () => !(slips as readonly number[]).includes(n++));
        expect(run.pass, `${j} ${place}`).toBe(true);
      }
    }
  });
  it("a word not given in a test's sentence costs its lesson a star, unless it was right elsewhere", () => {
    const S = ['kili li loje', 'waso li laso', 'kili li jelo'];
    expect(unitStars(6, S, [], [], ['loje', 'laso', 'jelo']).loje).toBe(3);
    expect(unitStars(6, S.slice(1), [S[0]], [], ['laso', 'jelo'], ['loje']).loje).toBe(2);
    expect(unitStars(6, S, ['mi lukin e kule'], [], ['loje', 'laso', 'jelo'], ['loje', 'kule']).loje).toBe(3);
    // kili for kasi: laso itself was right.
    expect(unitStars(6, [S[0], S[2]], ['kasi li laso'], ['kasi'], ['loje', 'jelo']).loje).toBe(3);
  });
});

describe('review modes', () => {
  function finishedThrough(ids: string[]) {
    return replay(ids.map((lesson) => ({ type: 'lessonDone' as const, t: T0, lesson, stars: 3 })));
  }
  it('shuffle review uses only words from finished lessons', () => {
    const p = finishedThrough(['o-open', 'o-tawa', 'pona-ala', 'o-luka', 'o-pana', 'nimi-open']);
    const known = new Set(knownWords(p));
    for (let seed = 0; seed < 20; seed++) {
      const { lesson: L, steps } = buildSteps(lesson(MIX_ID), p, seeded(seed), T0);
      expect(L.w!.length).toBeLessThanOrEqual(10);
      for (const st of steps) {
        const k = st.t === 'pick' ? st.k : st.t === 'type' ? st.a : '';
        expect(known.has(k), k).toBe(true);
        if (st.t === 'pick') st.o.forEach((x) => expect(known.has(x)).toBe(true));
      }
      expect(steps.some((s) => s.t === 'pick') && steps.some((s) => s.t === 'type')).toBe(true);
    }
  });
  it('weak review puts the weakest words first and includes pins', () => {
    const p = finishedThrough(['nimi-open', 'moku', 'ma', 'o-open']);
    for (const w of ['suno', 'telo', 'jan', 'moku', 'kili', 'soweli', 'tomo', 'waso', 'kasi'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok: w !== 'waso', typed: true, expected: w, given: w });
    applyEvent(p, { type: 'pin', t: T0, word: 'sitelen', on: true });
    const { lesson: L } = buildSteps(lesson(WEAK_ID), p, seeded(3), T0);
    expect(L.w![0]).toBe('sitelen');
    expect(L.w).toContain('waso');
    expect(L.w!.length).toBeLessThanOrEqual(10);
  });
  it('review lessons never change the lesson content', () => {
    const p = finishedThrough(['nimi-open']);
    buildSteps(lesson(MIX_ID), p, seeded(1), T0);
    expect(lesson(MIX_ID).w).toEqual([]);
  });
});

describe('lesson run', () => {
  it('all right gives three stars and finishes the lesson', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('nimi-open'), p, seeded(5), T0);
    const ev = play(run, p, allRight);
    expect(run.stars).toBe(3);
    expect(p.done.has('nimi-open')).toBe(true);
    expect(p.stars['nimi-open']).toBe(3);
    expect(ev.filter((e) => e.type === 'answer')).toHaveLength(6);
  });
  it('stars: 2 for one or two first-try misses, 1 for more', () => {
    expect([0, 1, 2, 3, 9].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
  });
  it('a word missed while typing gets its picture after another question, then is typed again after more, until right', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('nimi-open'), p, seeded(6), T0);
    while (run.step!.t !== 'type') run.next();
    const missed = run.step!;
    const before = run.steps.length;
    run.answer('chk', 'nope', T0);
    expect(run.fb!.ok).toBe(false);
    // Joe, 2026-12-23: "if you've forgotten it then do multiple choice".
    expect(run.steps.length).toBe(before + 2);
    // Not straight away: the answer panel has just shown it (Joe, 2026-12-31).
    const word = (missed as Extract<Step, { t: 'type' }>).a;
    const picAt = run.steps.findIndex((s, i) => i > run.i && s.t === 'pick' && s.k === word);
    expect(picAt).toBeGreaterThan(run.i + 1);
    const at = run.steps.findIndex((s, i) => i > run.i && s.t === 'type' && s.re);
    expect(at).toBeGreaterThan(picAt + 1);
    expect((run.steps[at] as typeof missed).a).toBe((missed as Extract<Step, { t: 'type' }>).a);
    // Getting the repeat wrong again adds yet another repeat.
    run.i = at;
    run.fb = null;
    const n = run.steps.length;
    run.answer('idk', '', T0);
    expect(run.steps.length).toBeGreaterThan(n);
  });
  describe('giving up on a word (Joe, 2026-12-25)', () => {
    const start = (p = emptyProgress()) => new LessonRun(lesson('nimi-open'), p, seeded(6), T0);
    /** Plays it, missing the first word typed this many times. */
    const missing = (n: number, p = emptyProgress()) => {
      const run = start(p);
      const word = (run.steps.find((s) => s.t === 'type') as Extract<Step, { t: 'type' }>).a;
      const over: (boolean | undefined)[] = [];
      let left = n;
      const ev: ProgressEvent[] = [];
      while (!run.finished) {
        const st = run.step!;
        if (st.t === 'type' && st.a === word && left > 0) {
          left--;
          ev.push(...run.answer('chk', 'zz', T0));
          over.push(run.fb!.over);
        } else if (st.t === 'type') ev.push(...run.answer('chk', st.a, T0));
        else if (st.t === 'pick') ev.push(...run.answer('opt', st.k, T0));
        run.next();
      }
      ev.push(...run.complete(T0));
      ev.forEach((e) => applyEvent(p, e));
      return { run, word, over, p, left, done: ev.at(-1), asks: ev.filter((e) => e.type === 'answer' && e.step === 'type' && e.word === word).length };
    };
    it('asks it three times at most, then moves on with no stars', () => {
      const r = missing(10);
      expect(r.asks).toBe(3);
      expect(r.over).toEqual([undefined, undefined, true]);
      expect(r.done).toMatchObject({ type: 'lessonDone', stars: 0 });
      expect(isProgressEvent(r.done)).toBe(true);
      expect(r.run.badOwn.has(r.word)).toBe(true);
      expect(veryWeak(r.p.words[r.word], T0)).toBe(true);
    });
    it('got right on the third go, it earns stars as usual', () => {
      const r = missing(2);
      expect(r.asks).toBe(3);
      expect(r.done).toMatchObject({ stars: 2 });
    });
    it('counts a word across its sentences, and a sentence typed whole apart from its gap', () => {
      const S = ['kili li pona', 'kili li suli'];
      const run = start();
      const gap = (s: string): Step => typeStep('kili', [s]);
      run.steps = [gap(S[0]), gap(S[1]), { t: 'typeS', s: S[0] }];
      const seen: string[] = [];
      while (!run.finished) {
        const st = run.step!;
        if (st.t === 'type') {
          run.answer('chk', 'zz', T0);
          if (st.a === 'kili') seen.push(run.fb!.over ? 'over' : 'miss');
        } else if (st.t === 'typeS') {
          run.answer('chk', seen.includes('S') ? st.s : 'zz zz', T0);
          if (!seen.includes('S')) expect(run.fb!.over).toBeUndefined();
          seen.push('S');
        } else if (st.t === 'pick') run.answer('opt', st.k, T0);
        run.next();
      }
      expect(seen.filter((x) => x === 'miss')).toHaveLength(2);
      expect(seen.filter((x) => x === 'over')).toHaveLength(1);
      expect(seen.filter((x) => x === 'S')).toHaveLength(2);
    });
    it("doesn't bring the word back between another word's repeats", () => {
      const p = emptyProgress();
      for (const id of ORDER.slice(0, 6)) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      for (let n = 0; n < 20; n++) {
        const run = new LessonRun({ ...lesson(PRAC_ID), w: ['telo', 'kili'] }, p, seeded(n), T0);
        // telo is given up on, then kili is missed as the last question, which puts a spacer before its repeat.
        run.steps = [...Array.from({ length: 3 }, () => typeStep('telo', [])), typeStep('kili', [])];
        let gone = '';
        while (!run.finished) {
          const st = run.step!;
          if (gone) expect([st.t === 'pick' && st.k, st.t === 'type' && st.a]).not.toContain(gone);
          run.answer('idk', '', T0);
          if (run.fb?.over && !gone) gone = (st as Extract<Step, { t: 'type' }>).a;
          run.next();
        }
        expect(gone).toBe('telo');
      }
    });
    it("doesn't open the next lesson, but keeps stars and places already earned", () => {
      const { p } = missing(3);
      expect(currentLesson(p)).toBe('nimi-open');
      missing(0, p);
      expect(p.stars['nimi-open']).toBe(3);
      const next = currentLesson(p);
      expect(next).not.toBe('nimi-open');
      missing(3, p);
      expect(p.stars['nimi-open']).toBe(3);
      expect(currentLesson(p)).toBe(next);
      // A lesson with nothing to ask still opens the next one.
      const q = replay([{ type: 'lessonDone', t: T0, lesson: 'nimi-open' }]);
      expect(currentLesson(q)).toBe(next);
    });
  });
  describe('the progress bar', () => {
    /** Plays a run, with the bar at the start and after every step. */
    const bars = (run: LessonRun, missed: (s: Step, i: number) => boolean) => {
      const out = [run.progress];
      const total = run.steps.length;
      while (!run.finished) {
        if (out.length > 500) throw new Error('lesson never ends');
        const st = run.step!;
        if (isQuestion(st)) {
          if (missed(st, run.i)) run.answer('idk', '', T0);
          else if (st.t === 'type') run.answer('chk', st.a, T0);
          else if (st.t === 'typeS') run.answer('chk', st.s, T0);
          else if (st.t === 'build') {
            st.s.split(' ').forEach((w) => run.placeTile(st.tiles.findIndex((x, j) => x === w && !run.arr.includes(j))));
            run.answer('chk', '', T0);
          } else run.answer('opt', st.t === 'pick' ? st.k : st.t === 'me' ? st.a : st.s, T0);
          expect(run.fb).toBeTruthy();
          // Answering doesn't move it, unless giving up on a word takes its other questions out; going on does.
          if (run.fb!.over) expect(run.progress).toBeGreaterThanOrEqual(out.at(-1)!);
          else expect(run.progress).toBe(out.at(-1));
        }
        // With anything still to come, there's a question's worth of room at the end.
        expect(run.progress).toBeLessThanOrEqual(100 - (100 - BAR_START) / total + 1e-9);
        run.next();
        out.push(run.progress);
      }
      expect(out[0]).toBe(0);
      // The first step always shows, right or wrong (Joe, 2026-12-29: "If you get the first question wrong progress bar is empty").
      expect(out[1]).toBeGreaterThanOrEqual(BAR_START);
      expect(out.at(-1)).toBe(100);
      out.slice(1).forEach((x, i) => expect(x).toBeGreaterThanOrEqual(out[i]));
      return out;
    };
    it('moves in even steps after its head start with nothing missed, and stays put on a miss', () => {
      const run = () => new LessonRun(lesson('nimi-open'), emptyProgress(), seeded(6), T0);
      const clean = bars(run(), () => false);
      clean.slice(1).forEach((x, i) => expect(x).toBeCloseTo(BAR_START + ((i + 1) / (clean.length - 1)) * (100 - BAR_START)));
      const last = clean.length - 2;
      const b = bars(run(), (_, i) => i === last);
      expect(b[last + 1]).toBe(b[last]);
    });
    it('is never empty after a wrong first answer (Joe, 2026-12-29)', () => {
      const p = emptyProgress();
      for (const id of ORDER.slice(0, 6)) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      const run = new LessonRun({ ...lesson(PRAC_ID), w: ['telo', 'kili'] }, p, seeded(3), T0);
      expect(isQuestion(run.step!)).toBe(true);
      expect(bars(run, (_, i) => i === 0)[1]).toBe(BAR_START);
    });
    it('never goes backwards, and is only full with nothing left, in every kind of lesson (Joe, 2026-12-22 and 25)', () => {
      const p = emptyProgress();
      // Everything taught and some of it shaky, so reviews and practice have plenty to ask.
      for (const id of ORDER) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      ALL_WORDS.forEach((w, i) => (p.words[w] = recordAnswer(undefined, i % 3 > 0, true, T0)));
      const practice = { ...lesson(PRAC_ID), w: ['telo', 'kili', 'jan'], s: ['jan li moku e kili'] };
      const rounds = [...ORDER, MIX_ID, WEAK_ID, DUE_ID].map((id) => ({ L: lesson(id), place: -1 }));
      const quiz = PATH_UNITS.filter((u) => !UNITS[u].nt).map((u) => ({ L: lesson(testOf(u)!), place: u }));
      let missedLots = 0;
      for (const { L, place } of [...rounds, { L: practice, place: -1 }, ...quiz])
        for (const [q, from] of [[emptyProgress(), 'new'], [p, 'returning']] as const)
          for (const odds of [0, 0.4, 0.8]) {
            const run = new LessonRun(L, q, seeded(9), T0 + DAY, place);
            if (!run.steps.length) continue;
            const n = run.steps.length;
            const rng = seeded(11);
            try {
              if (bars(run, () => rng() < odds).length > n * 1.5) missedLots++;
            } catch (e) {
              throw new Error(`${L.id} (${from}, placement ${place}, ${odds}): ${(e as Error).message}`);
            }
          }
      expect(missedLots).toBeGreaterThan(50);
    });
    it('counts the questions about how you look once the character is made', () => {
      const run = new LessonRun(lesson(LOOK_ID), emptyProgress(), seeded(1), T0);
      run.wear(START_LOOK);
      expect(run.steps.length).toBeGreaterThan(1);
      bars(run, () => false);
    });
  });
  it('a miss on the last question adds a different question before the repeat', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('nimi-open'), p, seeded(7), T0);
    run.i = run.steps.length - 1;
    const last = run.step as Extract<Step, { t: 'type' }>;
    run.answer('chk', 'zz', T0);
    // Another word, its own picture, another word, then typing it again.
    const after = run.steps.slice(run.i + 1);
    expect(after.map((x) => x.t)).toEqual(['pick', 'pick', 'pick', 'type']);
    expect(after.map((x) => (x.t === 'pick' ? x.k : x.t === 'type' && x.a) === last.a)).toEqual([false, true, false, true]);
    for (const x of after) if (x.t === 'pick') expect(x.o.length).toBeGreaterThanOrEqual(3); // only words up to here (Joe's rule)
  });
  // Joe, 2026-12-23: the lukin lesson started from lukin's picture again, though it was learned units before.
  it('a lesson types words already known, and starts new and shaky ones from the picture', () => {
    const say = (ok: boolean, t = T0) => ({ type: 'answer' as const, t, lesson: 'o-tawa', step: 'type' as const, word: 'lukin', ok, typed: true, expected: 'lukin', given: '' });
    const asked = (evs: ReturnType<typeof say>[], now = T0) => {
      const p = emptyProgress();
      evs.forEach((e) => applyEvent(p, e));
      return buildSteps(lesson('lukin'), p, seeded(4), now).steps.flatMap((s) => ((s.t === 'pick' && s.k === 'lukin') || (s.t === 'type' && s.a === 'lukin') ? [s.t] : []));
    };
    expect(asked([])).toEqual(['pick', 'type']);
    expect(asked([say(true)])).toEqual(['type']);
    expect(asked([say(true), say(false)])).toEqual(['pick', 'type']);
    // A missed word is asked again until it's right: that alone doesn't make it known.
    expect(asked([say(false), say(true)])).toEqual(['pick', 'type']);
    expect(asked([say(false), say(true), say(true)])).toEqual(['type']);
    // Nearly forgotten.
    expect(asked([say(true)], T0 + 200 * DAY)).toEqual(['pick', 'type']);
    // A shaky word from an earlier lesson, mixed in as a review, too.
    const p = emptyProgress();
    for (const id of ORDER.slice(0, ORDER.indexOf('li'))) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    applyEvent(p, { ...say(false), word: 'telo' });
    const telo = buildSteps(lesson('li'), p, seeded(4), T0).steps.flatMap((s) => ((s.t === 'pick' && s.k === 'telo') || (s.t === 'type' && s.a === 'telo') ? [s.t] : []));
    expect(telo).toEqual(['pick', 'type']);
  });
  it("a picture missed and then the word missed while typing doesn't ask the picture twice in a row", () => {
    const p = emptyProgress();
    for (const id of ORDER.slice(0, 6)) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    const run = new LessonRun({ ...lesson(PRAC_ID), w: ['telo'] }, p, seeded(22), T0);
    run.answer('idk', '', T0);
    run.next();
    while (run.step!.t !== 'type') {
      run.answer('opt', (run.step as Extract<Step, { t: 'pick' }>).k, T0);
      run.next();
    }
    run.answer('idk', '', T0);
    const next = run.steps.slice(run.i + 1).map((s) => (s.t === 'pick' ? s.k : s.t));
    expect(next[0]).not.toBe('telo');
    expect(next.filter((x) => x === 'telo')).toHaveLength(1);
    expect(next[next.indexOf('telo') + 1]).not.toBe('type');
    expect(next.at(-1)).toBe('type');
  });
  it('a repeated pick is not asked a third time', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('moku'), p, seeded(8), T0);
    while (run.step!.t !== 'pick') run.next();
    run.answer('idk', '', T0);
    const at = run.steps.findIndex((s, i) => i > run.i && 're' in s && s.re);
    run.i = at;
    run.fb = null;
    const n = run.steps.length;
    run.answer('idk', '', T0);
    expect(run.steps.length).toBe(n);
  });
  it('empty answers are ignored', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('nimi-open'), p, seeded(9), T0);
    while (run.step!.t !== 'type') run.next();
    expect(run.answer('chk', '   ', T0)).toEqual([]);
    expect(run.fb).toBeNull();
  });
  it('typing accepts the whole sentence too', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('li'), p, seeded(10), T0);
    while (run.step!.t !== 'type') run.next();
    const st = run.step as Extract<Step, { t: 'type' }>;
    run.answer('chk', full(st).toUpperCase() + '!', T0);
    expect(run.fb!.ok).toBe(true);
  });
  it('practice lessons log answers but no stars or completion', () => {
    const p = replay([{ type: 'lessonDone', t: T0, lesson: 'nimi-open', stars: 1 }]);
    const run = new LessonRun({ ...lesson(PRAC_ID), w: ['telo', 'suno'] }, p, seeded(11), T0);
    const ev = play(run, p, allRight);
    expect(ev.some((e) => e.type === 'lessonDone')).toBe(false);
    expect(p.done.has(PRAC_ID)).toBe(false);
    expect(run.steps.some((s) => s.t === 'learn')).toBe(false);
  });
  it('checkpoints: 80% passes the unit, no retries', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('test-3'), p, seeded(12), T0);
    const total = run.steps.length;
    let n = 0;
    play(run, p, () => n++ !== 0); // one miss
    expect(run.steps.length).toBe(total);
    expect(run.sc).toBe(total - 1);
    expect(run.pass).toBe(true);
    expect(p.done.has('test-3')).toBe(true);
    expect(p.done.has('moku')).toBe(true);
    expect(p.tests['test-3']).toEqual({ sc: total - 1, tot: total });
  });
  it('checkpoints below 80% fail and keep the next unit locked', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('test-3'), p, seeded(13), T0);
    let n = 0;
    play(run, p, () => n++ % 2 === 0);
    expect(run.pass).toBe(false);
    expect(p.done.has('test-3')).toBe(false);
    expect(p.tests['test-3']).toBeDefined();
    expect(isLocked('li', p)).toBe(true);
  });
  it('checkpoint stars per lesson come from the words right and wrong', () => {
    expect(unitStars(3, ['suno', 'telo', 'jan', 'moku', 'kili', 'soweli', 'tomo', 'waso'], ['kasi'])).toEqual({
      'nimi-open': 3,
      moku: 3,
      ma: 2,
    });
  });
});

describe('review fixes', () => {
  it('a perfect checkpoint gives the e lesson three stars', () => {
    const p = emptyProgress();
    const run = new LessonRun(lesson('test-5'), p, seeded(21), T0);
    play(run, p, allRight);
    expect(p.stars).toMatchObject({ e: 3, lukin: 3, 'mi-sina': 3 });
  });
  it('missing the last question of a one-word lesson still puts another question first', () => {
    const p = emptyProgress();
    // Fillers only use words up to where the learner is (Joe's rule), so be a few lessons in.
    for (const id of ORDER.slice(0, 6)) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
    const run = new LessonRun({ ...lesson(PRAC_ID), w: ['telo'] }, p, seeded(22), T0);
    run.i = run.steps.length - 1;
    run.answer('idk', '', T0);
    // Another word, its own picture, another word, then typing it again.
    const after = run.steps.slice(run.i + 1);
    expect(after.map((x) => (x.t === 'pick' ? x.k === 'telo' : x.t))).toEqual([false, true, false, 'type']);
    for (const x of after) if (x.t === 'pick') expect(x.o.length).toBeGreaterThanOrEqual(3);
  });
  it('rejects imported events with bad stars or step kinds', () => {
    expect(isProgressEvent({ type: 'unitPassed', t: 1, unit: 3, stars: { moku: 'x' } })).toBe(false);
    expect(isProgressEvent({ type: 'unitPassed', t: 1, unit: 3, stars: { moku: 2 } })).toBe(true);
    expect(isProgressEvent({ type: 'answer', t: 1, lesson: 'x', step: 'dance', word: null, ok: true, typed: false, expected: '', given: '' })).toBe(false);
    expect(isProgressEvent({ type: 'testScore', t: 1, lesson: 'x', sc: 5, tot: 3 })).toBe(false);
  });
});

describe('placement', () => {
  it('passing the first checkpoints unlocks those units', () => {
    const p = emptyProgress();
    for (const j of [1, 2, 3]) {
      const run = new LessonRun(lesson(testOf(j)!), p, seeded(j), T0, j);
      play(run, p, allRight);
      expect(run.pass).toBe(true);
    }
    expect(currentLesson(p)).toBe('li');
    expect(p.intro).toBe(true);
    expect(knownWords(p)).toContain('kasi');
    expect(canReview(p)).toBe(true);
    // Answers during placement count towards word strength.
    expect(p.words.kasi.r).toBe(1);
  });
});

describe('long run', () => {
  it('playing the whole course with mistakes always finishes and never mastered-flags missed words', () => {
    const p = emptyProgress();
    const rng = seeded(99);
    let t = T0;
    for (const id of ORDER) {
      let tries = 0;
      do {
        const run = new LessonRun(lesson(id), p, rng, t);
        play(run, p, () => rng() > 0.15, t);
        t += DAY;
      } while (!p.cleared.has(id) && ++tries < 20);
      expect(p.cleared.has(id), id).toBe(true);
    }
    expect(currentLesson(p)).toBeNull();
    for (const w of Object.keys(p.words)) expect(NOUN.includes(w) || PICTURED.has(w) || ['li', 'e'].includes(w)).toBe(true);
    const run = new LessonRun(lesson(WEAK_ID), p, rng, t);
    play(run, p, allRight, t);
    expect(Object.values(p.words).some((o) => mastered(o, t))).toBe(true);
  });
});

// Joe, 2026-12-18: ? in typing questions gives one letter at a time, and any hint counts as a miss.
describe('letter hints', () => {
  const typeRun = (place = -1) => {
    for (let n = 1; n < 200; n++) {
      const r = new LessonRun(lesson('moku'), emptyProgress(), seeded(n), Date.now(), place);
      for (let g = 0; g < 40 && r.step && r.step.t !== 'type'; g++) {
        const st = r.step;
        if (st.t === 'pick') r.answer('opt', st.k);
        else if (st.t === 'pickS') r.answer('opt', st.s);
        else if (st.t === 'build') r.answer('idk');
        r.next();
      }
      if (r.step && r.step.t === 'type') return r;
    }
    throw new Error('no typing question');
  };
  it('reveals one letter per tap, then shows the answer', () => {
    const r = typeRun();
    const a = (r.step as { a: string }).a;
    let shown = r.hintLetter('');
    expect(shown).toBe(a.slice(0, 1));
    for (let k = 2; k <= a.length; k++) expect((shown = r.hintLetter(shown!))).toBe(a.slice(0, k));
    expect(r.hintLetter(shown!)).toBeNull();
  });
  it('a hinted right answer counts as not known, and the word comes back', () => {
    const r = typeRun();
    const a = (r.step as { a: string }).a;
    const len = r.steps.length;
    r.hintLetter();
    const [ev] = r.answer('chk', a);
    expect(ev.type === 'answer' && ev.ok).toBeNull();
    expect(r.bad.has(a)).toBe(true);
    expect(r.steps.length).toBeGreaterThan(len);
  });
  // Joe, 2026-12-18: "te" then ? went back to "t". Keep the right start of what's typed, plus a letter.
  it('builds on the right start of what is typed', () => {
    const r = typeRun();
    const a = (r.step as { a: string }).a;
    expect(r.hintLetter(a.slice(0, 2))).toBe(a.slice(0, 3));
    expect(r.hintLetter(a.slice(0, 1) + 'x')).toBe(a.slice(0, 2));
    expect(r.hintLetter('x')).toBe(a.slice(0, 1));
    expect(r.hintLetter(a.toUpperCase())).toBeNull();
  });
  it('after a whole word, ? adds a letter of the next one, not just the space', () => {
    const r = typeRun();
    const st = r.step as { a: string };
    st.a = 'telo pona';
    expect(r.hintLetter('telo')).toBe('telo p');
    expect(r.hintLetter('telo ')).toBe('telo p');
  });
  it('the hint resets on the next question', () => {
    const r = typeRun();
    r.hintLetter();
    r.answer('idk');
    r.next();
    expect(r.hinted).toBe(0);
  });
  // Joe, 2026-12-18: ? with the whole word typed right just checks it.
  it('knows a right answer before any hint', () => {
    const r = typeRun();
    const st = r.step as { a: string };
    expect(r.typedRight(st.a.toUpperCase() + ' ')).toBe(true);
    expect(r.typedRight(st.a.slice(0, -1))).toBe(false);
    r.answer('chk', st.a);
    expect(r.fb!.ok).toBe(true);
  });
  // Joe, 2026-12-18: placement gets letter hints too, but a hinted answer is not known there.
  it('placement gives letter hints, and a hinted answer counts as not known', () => {
    const r = typeRun(0);
    const st = r.step as { a: string };
    expect(r.hintLetter()).toBe(st.a[0]);
    r.answer('chk', st.a);
    expect(r.fb!.ok).toBeNull();
  });
});


// QA play-through, 2026-12-18.
describe('play-through fixes', () => {
  it('unit titles and labels with unpictured words stay icon-only until those words are taught', () => {
    const p = emptyProgress();
    // ijo and seme have no picture and haven't been taught: "ijo li seme" showed as words to a brand-new learner.
    expect(labelLearned(p, 'ijo li seme')).toBe(false);
    // Passing that unit's test (placement, skip ahead) finishes its lessons without showing ijo or seme.
    applyEvent(p, { type: 'unitPassed', t: T0, unit: UNITS.findIndex((u) => u.ls.includes('li')), stars: {} });
    expect(labelLearned(p, 'ijo li seme')).toBe(false);
    for (const w of ['ijo', 'seme'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    expect(labelLearned(p, 'ijo li seme')).toBe(true);
  });
  it('the faded-words review still comes once the whole path is finished', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'onboarded', t: T0 });
    for (const u of PATH_UNITS) applyEvent(p, { type: 'unitPassed', t: T0, unit: u, stars: {} });
    for (const w of ['telo', 'suno', 'jan', 'moku', 'kili', 'tomo'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    expect(currentLesson(p)).toBeNull();
    expect(reviewDue(p, T0 + 200 * DAY)).toBe(true);
  });
});

// Joe, 2026-12-18: waso showed up in the first lesson (a wrong choice, never taught) and wasn't on its end screen.
describe('words in a lesson', () => {
  it("the first lesson's choices are only its own words", () => {
    for (let n = 1; n < 20; n++) {
      const run = new LessonRun(lesson('nimi-open'), emptyProgress(), seeded(n), T0);
      for (const st of run.steps) if (st.t === 'pick') for (const o of st.o) expect(['suno', 'telo', 'jan']).toContain(o);
    }
  });
  // Joe's rule: a word from a later lesson never shows, in any round, even if placement says it's known.
  it('no lesson or round shows a word from a later lesson', () => {
    const words = (st: Step): string[] =>
      st.t === 'pick' ? st.o : st.t === 'pickS' ? st.o.flatMap((s) => s.split(' ')) : st.t === 'type' ? full(st).split(' ') : st.t === 'build' ? st.tiles : st.t === 'typeS' ? st.s.split(' ') : [];
    const ROUNDS = [...LESSONS.values()].filter((L) => L.mix && !ORDER.includes(L.id));
    for (let at = 0; at < ORDER.length; at += 3) {
      // Everything before `at` done, plus answers for words far ahead (as placement could give).
      const p = emptyProgress();
      for (const id of ORDER.slice(0, at)) applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      // Right and wrong, so missed-word reviews (rv) have something to bring back.
      for (const w of ALL_WORDS)
        for (const ok of [true, false]) applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'type', word: w, ok, typed: true, expected: w, given: w });
      const here = currentLesson(p);
      if (!here) continue;
      const allowed = wordsUpTo(p, here);
      // Practice and review rounds stop before the current lesson, which hasn't been taught yet.
      const before = wordsUpTo(p, null);
      for (const L of [lesson(here), ...ROUNDS]) {
        const ok = ORDER.includes(L.id) ? allowed : before;
        for (let n = 1; n < 4; n++) {
          // Through a run, missing the last question too, so the filler it adds is checked as well.
          const run = new LessonRun(L, p, seeded(n), T0);
          if (!run.steps.length) continue;
          run.i = run.steps.length - 1;
          if (isQuestion(run.step!)) run.answer('idk', '', T0);
          for (const st of run.steps)
            for (const w of words(st)) if (PICTURED.has(w) || ['li', 'e'].includes(w)) expect(ok.has(w) ? w : `${w} (in ${L.id}, at ${here})`).toBe(w);
        }
      }
    }
  }, 20_000); // About 3 s alone, but over the usual 5 when other work shares the computer.
  // Code review, 2026-12-22.
  it('a lesson only covered by a test still shows its words; one actually done does not', () => {
    const p = replay([{ type: 'unitPassed', t: T0, unit: 3, stars: {} }]);
    const cards = () => buildSteps(lesson('ma'), p, seeded(1), T0).steps.flatMap((s) => (s.t === 'learn' ? [s] : []));
    // waso was never answered right, so its card says it's new; kasi was.
    applyEvent(p, { type: 'answer', t: T0, lesson: 'test-3', step: 'type', word: 'kasi', ok: true, typed: true, expected: 'kasi', given: 'kasi' });
    expect(cards().map((c) => [c.k, c.kn])).toEqual([['tomo', false], ['waso', false], ['kasi', true]]);
    for (const w of ['tomo', 'waso'])
      applyEvent(p, { type: 'answer', t: T0, lesson: 'ma', step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'ma', stars: 3 });
    expect(cards()).toHaveLength(0);
  });
  it('an interface lesson after an intro only skipped by a test shows its words too', () => {
    const p = replay([{ type: 'unitPassed', t: T0, unit: 1, stars: {} }]);
    const cards = () => buildSteps(lesson('o-tawa'), p, seeded(1), T0).steps.filter((s) => s.t === 'learn').length;
    expect(cards()).toBe(3);
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    expect(cards()).toBe(0);
  });
  it('? part way through a whole typed sentence keeps the right letters', () => {
    const run = new LessonRun(lesson('li'), emptyProgress(), seeded(2), T0);
    run.steps = [{ t: 'type', sc: [], q: 'soweli li _', a: 'lape' }];
    expect(run.hintLetter('soweli li la')).toBe('lap');
    expect(run.hintLetter(' la')).toBe('lap');
    expect(run.hintLetter('soweli')).toBe('l');
    run.steps = [{ t: 'type', sc: [], q: '_', a: 'telo' }];
    expect(run.hintLetter('ni li te')).toBe('tel');
  });
  it('a clock set ahead and then corrected never breaks a word', () => {
    let o = recordAnswer(undefined, true, true, T0 + 10 * DAY);
    o = recordAnswer(o, true, true, T0);
    expect(o.s!).toBeGreaterThan(0);
    expect(fade(recordAnswer(undefined, true, true, T0 + 10 * DAY), T0)).toBe(1);
    expect(fade(o, T0 + 60 * DAY)).toBeLessThan(1);
  });
  it('the end screen lists every word asked, older ones mixed in included', () => {
    const p = emptyProgress();
    for (const id of ['nimi-open', 'moku']) play(new LessonRun(lesson(id), p, seeded(1), T0), p, () => true);
    const run = new LessonRun(lesson('ma'), p, seeded(3), T0);
    const asked = new Set<string>();
    let guard = 0;
    while (!run.finished && ++guard < 500) {
      const st = run.step!;
      if (st.t === 'pick') (asked.add(st.k), run.answer('opt', st.k, T0));
      else if (st.t === 'type') (asked.add(st.a), run.answer('chk', st.a, T0));
      else run.answer('idk', '', T0);
      run.next();
    }
    for (const w of asked) expect(run.seen).toContain(w);
  });
});

// User experience test, 2026-12-22 (Joe: fix everything).
describe('names on the path', () => {
  it('use only words the course teaches, so each can appear', () => {
    const can = (t: string) => t.split(' ').map(clean).every((w) => PARTICLES.has(w) || ALL_WORDS.includes(w));
    for (const j of PATH_UNITS) {
      expect(UNITS[j].t, UNITS[j].t).toSatisfy(can);
      for (const id of UNITS[j].ls) expect(LESSONS.get(id)!.t, id).toSatisfy(can);
    }
  });
  // Joe, 2026-12-26: "Maybe comma between words on the lesson labels in the nasin".
  it('a name that lists the words of its lesson has commas between them, and a phrase has none', () => {
    const phrases = ['kepeken ilo']; // "using a tool", though both words are new in it
    const lists: string[] = [];
    for (const id of PATH_UNITS.flatMap((j) => UNITS[j].ls)) {
      const L = lesson(id);
      const ws = L.t.split(' ').map(clean);
      const own = L.n ?? L.w ?? [];
      const list = ws.length > 1 && ws.every((w) => own.includes(w)) && !phrases.includes(L.t);
      expect(L.t, id).toBe(ws.join(list ? ', ' : ' '));
      if (list) lists.push(L.t);
    }
    expect(lists).toContain('loje, jelo, laso');
    expect(lesson('waso-laso').t).toBe('waso laso');
  });
  it('a list keeps its commas in the pronunciation, and shows once its words are learned', () => {
    expect(ph('suli, lili')).toBe('SOO-lee, LEE-lee');
    const p = emptyProgress();
    expect(labelLearned(p, 'suli, lili')).toBe(false);
    for (const w of ['suli', 'lili']) p.words[w] = recordAnswer(p.words[w], true, true, T0);
    expect(labelLearned(p, 'suli, lili')).toBe(true);
  });
});

describe('placement forgives slips', () => {
  const quiz = (place: number, answer: (st: Step & { t: 'type' }, k: number) => string) => {
    const r = new LessonRun(lesson(testOf(STARTER_UNIT)!), emptyProgress(), seeded(5), T0, place);
    let k = 0;
    while (!r.finished) {
      const st = r.step!;
      if (st.t === 'type') r.answer('chk', answer(st, k++), T0);
      r.next();
    }
    r.complete(T0);
    return r;
  };
  it('two wrong in the first six still passes the unit; three do not', () => {
    expect(quiz(STARTER_UNIT, (st, k) => (k === 1 || k === 4 ? 'zzz' : st.a)).pass).toBe(true);
    expect(quiz(STARTER_UNIT, (st, k) => (k < 3 ? 'zzz' : st.a)).pass).toBe(false);
    // A unit's own test keeps its 80%.
    expect(quiz(-1, (st, k) => (k === 1 || k === 4 ? 'zzz' : st.a)).pass).toBe(false);
    expect(PLACE_PASS).toBeLessThan(0.8);
  });
  it('a one-letter typo in a longer word counts as right, but only in placement', () => {
    const swap = (a: string) => (a.length > 3 ? a[1] + a[0] + a.slice(2) : a);
    expect(quiz(STARTER_UNIT, (st) => swap(st.a)).sc).toBe(quiz(STARTER_UNIT, (st) => st.a).sc);
    expect(quiz(-1, (st) => swap(st.a)).pass).toBe(false);
  });
  it('another real word is not a typo, even one the course does not teach', () => {
    const near: Record<string, string> = { waso: 'walo', telo: 'selo', tomo: 'toma' };
    const r = quiz(STARTER_UNIT, (st) => near[st.a] ?? st.a);
    for (const w of ['waso', 'telo']) expect(r.mw).toContain(w);
    expect(r.okw).toContain('tomo');
  });
});

// Joe, 2026-12-22: pona came up as a new word, card and sona! button, in a lesson units after the one that introduced it.
describe("a new word's card shows once", () => {
  const cards = (id: string, p: Progress) =>
    buildSteps(lesson(id), p, seeded(1), T0).steps.flatMap((s) => (s.t === 'learn' ? [s.k] : []));
  /** Does every word lesson from path position `from` on, and returns the cards each one shows. */
  const walk = (p: Progress, from: number) =>
    ORDER.slice(from).flatMap((id) => {
      const L = lesson(id);
      if (L.chk || L.mix) return [];
      const c = cards(id, p);
      applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      return [[id, c] as const];
    });

  it('only in the lesson that first introduces it, all along the path', () => {
    const shown = walk(emptyProgress(), 0);
    expect(shown.flatMap(([, c]) => c)).toEqual(ALL_WORDS);
    const by = Object.fromEntries(shown);
    expect(by['o-open']).toContain('pona');
    expect(by['pona-ike']).toEqual(['ike']);
    expect(by.lukin).toEqual([]);
    expect(by['o-luka']).toEqual(['luka', 'nasin']);
    expect(by['o-pana']).toEqual(['pana', 'toki']);
  });
  it('a learner placed past the intro still gets each card once, when they first reach the word', () => {
    for (let k = 1; k < PATH_UNITS.length; k++) {
      const p = emptyProgress();
      for (const j of PATH_UNITS.slice(0, k)) {
        applyEvent(p, { type: 'unitPassed', t: T0, unit: j, stars: {} });
        // Right answers in the quiz aren't the same as seeing the card.
        for (const w of testOf(j) ? lesson(testOf(j)!).w2! : [])
          applyEvent(p, { type: 'answer', t: T0, lesson: testOf(j)!, step: 'type', word: w, ok: true, typed: true, expected: w, given: w });
      }
      const from = ORDER.indexOf(UNITS[PATH_UNITS[k]].ls[0]);
      const want = [...new Set(ORDER.slice(from).flatMap((id) => [...(lesson(id).w || []), ...(lesson(id).n || [])]))];
      expect(walk(p, from).flatMap(([, c]) => c), `placed at ${UNITS[PATH_UNITS[k]].t}`).toEqual(want);
    }
  });
  it('doing the intro again shows its cards again: it has nothing else in it', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'o-open' });
    expect(cards('o-open', p)).toEqual(lesson('o-open').w);
  });
});

// Joe, 2026-12-29: "if you're replaying the lesson, if you already know the word well maybe dont need to do the sona
// questions ... do it if its still fairly unfamiliar or if you haven't seen the word in ages".
describe('doing a lesson again teaches only what needs it', () => {
  const teach = (id: string, p: Progress, now = T0, again = false) =>
    buildSteps(lesson(id), p, seeded(1), now, false, again).steps
      .filter((s) => !isQuestion(s) && s.t !== 'look')
      .map((s) => (s.t === 'rule' ? `rule ${s.p}` : s.t === 'see' ? s.s : `${s.t} ${s.k}`));
  const typed = (p: Progress, word: string, ok: boolean, t = T0) =>
    applyEvent(p, { type: 'answer', t, lesson: 'x', step: 'type', word, ok, typed: true, expected: word, given: ok ? word : 'xx' });
  /** Every lesson up to and including `last`, all right. */
  const upTo = (last: string) => {
    const p = emptyProgress();
    for (const id of ORDER.slice(0, ORDER.indexOf(last) + 1)) {
      if (lesson(id).chk || lesson(id).mix) continue;
      play(new LessonRun(lesson(id), p, seeded(3), T0), p, () => true);
    }
    return p;
  };

  it('nothing is taught again straight after, in any lesson but the intro and the stories', () => {
    const p = emptyProgress();
    applyEvent(p, { type: 'look', t: T0, look: START_LOOK });
    for (const id of ORDER) {
      const L = lesson(id);
      if (L.chk || L.mix) continue;
      play(new LessonRun(L, p, seeded(3), T0), p, () => true);
      if (L.look === 'words') continue;
      const steps = buildSteps(L, p, seeded(1), T0).steps;
      if (L.intro) expect(teach(id, p)).toHaveLength(L.w!.length);
      else if (L.story) expect(teach(id, p)).toEqual(L.s);
      else expect(teach(id, p), id).toEqual([]);
      if (!L.intro) expect(steps.some(isQuestion), id).toBe(true);
    }
  });
  // Joe, 2026-12-29: "if you get words wrong first time then next time it does the sona card again when you hit try
  // again on the end screen, if you got them right before hitting try again maybe no need".
  it('try again on the end screen: a card for each word missed, picking or typing, and none for the rest', () => {
    for (const kind of ['pick', 'type'] as const) {
      const p = emptyProgress();
      play(new LessonRun(lesson('moku'), p, seeded(3), T0), p, (s) => !(s.t === kind && !s.re && (s.t === 'pick' ? s.k : s.a) === 'kili'));
      expect(teach('moku', p), kind).toEqual(['learn kili']);
    }
  });
  it('sentences missed the first time round come back, with the rule card', () => {
    const p = upTo('suli-lili');
    const S = lesson('li').s!;
    const run = new LessonRun(lesson('li'), p, seeded(3), T0, -1, false, false);
    play(run, p, (s) => s.t === 'type' || s.t === 'pick' || !!('re' in s && s.re));
    expect(run.badS.length).toBeGreaterThan(0);
    const shown = teach('li', p);
    expect(shown[0]).toBe('rule li');
    expect(shown.slice(1)).toEqual(S.filter((s) => run.badS.includes(s)).slice(0, 3));
    // Right the next time as well: known.
    for (const s of run.badS)
      applyEvent(p, { type: 'answer', t: T0, lesson: 'li', step: 'typeS', word: null, ok: true, typed: true, expected: s, given: s });
    expect(teach('li', p)).toEqual([]);
  });
  it("the character is made after mi's card, however well mi is known", () => {
    const p = replay([{ type: 'unitPassed', t: T0, unit: 5, stars: {} }]);
    typed(p, 'mi', true);
    typed(p, 'mi', true);
    const { steps } = buildSteps(lesson('mi-sina'), p, seeded(1), T0);
    expect(steps[steps.findIndex((s) => s.t === 'look') - 1]).toEqual({ t: 'learn', k: 'mi', kn: true });
  });
  it('a word missed since gets its card and the sentences with it, without the new-word tag', () => {
    const p = upTo('suli-lili');
    typed(p, 'lili', false);
    expect(teach('suli-lili', p)).toEqual(['learn lili', 'soweli li lili', 'jan li lili']);
    expect(buildSteps(lesson('suli-lili'), p, seeded(1), T0).steps[0]).toMatchObject({ t: 'learn', kn: true });
    // Typed right twice since: known again.
    typed(p, 'lili', true);
    typed(p, 'lili', true);
    expect(teach('suli-lili', p)).toEqual([]);
  });
  it('after a long break everything comes back, pairs of scenes and rules too', () => {
    const p = upTo('wile');
    const later = T0 + 60 * DAY;
    expect(teach('moku', p, later)).toEqual(['learn moku', 'learn kili', 'learn soweli']);
    expect(teach('li', p, later)).toContain('rule li');
    expect(teach('wile', p, later)).toEqual(['pair wile', 'pair wile', 'pair wile', 'learn wile']);
  });
  it('started again part way, only the words not known yet come back', () => {
    const p = emptyProgress();
    expect(teach('nimi-open', p)).toHaveLength(3);
    typed(p, 'telo', true);
    expect(teach('nimi-open', p, T0, true)).toEqual(['learn suno', 'learn jan']);
  });
  it('a lesson only covered by a test: a word goes without its card once mastered', () => {
    const p = replay([{ type: 'unitPassed', t: T0, unit: 3, stars: {} }]);
    typed(p, 'kasi', true);
    expect(teach('ma', p)).toContain('learn kasi');
    typed(p, 'kasi', true);
    expect(teach('ma', p)).toEqual(['learn tomo', 'learn waso']);
  });
});

// Joe, 2026-12-27: "if you just get one letter wrong it counts as a purple".
describe('one letter wrong is purple, not red', () => {
  const ask = (st: Step, place = -1) => {
    const run = new LessonRun(lesson('li'), emptyProgress(), seeded(2), T0, place);
    run.steps = [st, { t: 'typeS', s: 'mi moku' }, { t: 'typeS', s: 'sina moku' }];
    return run;
  };
  const word = (a: string, q = '_'): Step => ({ t: 'type', q, a }) as Step;
  it('one letter changed, missing, extra or swapped, in a word of three letters or more', () => {
    for (const v of ['telp', 'tel', 'teloo', 'tleo', 'ni li telp']) {
      const run = ask(word('telo'));
      const [ev] = run.answer('chk', v, T0);
      expect(run.fb, v).toMatchObject({ ok: null, near: true, txt: 'telo' });
      // Still a miss: no credit, and it's asked again.
      expect(ev, v).toMatchObject({ ok: null, word: 'telo', given: v });
      expect(run.nmiss).toBe(1);
      expect(run.steps.filter((s) => s.t === 'type' && s.a === 'telo')).toHaveLength(2);
    }
    expect(nearly('jam', 'jan')).toBe(true);
  });
  it('another word, two letters off, or a word of two letters stays red', () => {
    for (const [v, a] of [['selo', 'telo'], ['tepp', 'telo'], ['pan', 'jan'], ['ni', 'mi'], ['mo', 'mi']]) {
      const run = ask(word(a));
      run.answer('chk', v, T0);
      expect(run.fb!.ok, v).toBe(false);
      expect(run.fb!.near, v).toBeUndefined();
    }
  });
  it('in a sentence too, whole or in its gap', () => {
    const near = (st: Step, v: string) => {
      const run = ask(st);
      run.answer('chk', v, T0);
      return run.fb;
    };
    expect(near({ t: 'typeS', s: 'jan li moku' }, 'jam li moku')).toMatchObject({ ok: null, near: true });
    // A longer word's typo is let off there, as before; li has to be right.
    expect(near({ t: 'typeS', s: 'jan li moku' }, 'jan li moki')!.ok).toBe(true);
    expect(near({ t: 'typeS', s: 'jan li moku' }, 'jan le moku')!.ok).toBe(false);
    expect(near(word('jan', '_ li moku'), 'jam li moku')).toMatchObject({ ok: null, near: true, txt: 'jan li moku' });
    // Nearly another word that's true of the picture: that's the one to compare it with.
    expect(near(word('kili', '_ li pona'), 'moki')).toMatchObject({ ok: null, near: true, txt: 'kili li pona', also: 'moku li pona' });
  });
  it("in the placement quiz it isn't a ?, so it doesn't count towards stopping", () => {
    const run = ask(word('jan'), STARTER_UNIT);
    run.answer('chk', 'jam', T0);
    expect(run.fb).toMatchObject({ ok: null, near: true });
    expect([run.missRun, run.sc]).toEqual([0, 0]);
  });
  it('three times in a lesson still gives up on it', () => {
    const run = ask(word('telo'));
    for (let n = 0, g = 0; n < 3 && g < 30; g++) {
      const st = run.step!;
      if (st.t === 'type') n++;
      run.answer(st.t === 'pick' ? 'opt' : 'chk', st.t === 'type' ? 'telp' : st.t === 'pick' ? st.k : (st as { s: string }).s, T0);
      if (n < 3) run.next();
    }
    expect(run.fb).toMatchObject({ near: true, over: true });
  });
});

// Joe, 2026-12-22: type whole sentences, not just word blocks.
describe('typing whole sentences', () => {
  const built = (...ss: string[]) => {
    const p = emptyProgress();
    for (const x of ss) applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'build', word: null, ok: true, typed: false, expected: x, given: x });
    return p;
  };
  const steps = (id: string, p: Progress, seed = 1) => buildSteps(lesson(id), p, seeded(seed), T0).steps;
  const typedOf = (id: string, p: Progress, seed = 1) => steps(id, p, seed).flatMap((s) => (s.t === 'typeS' && !s.ear ? [s.s] : []));
  const ask = (s: string, place = -1) => {
    const run = new LessonRun(lesson('li'), emptyProgress(), seeded(2), T0, place);
    run.steps = [{ t: 'typeS', s }];
    return run;
  };

  const sentenceRight = (typed: string, s: string) => sentenceSaid(typed, s) !== null;

  // Joe, 2026-12-26: "let the user try again as it may have been a mistake".
  it('one word of a sentence is a slip, not a miss, typed or built', () => {
    for (const place of [-1, 4]) {
      const run = ask('jan li moku', place);
      expect(run.answer('chk', 'jan', T0)).toEqual([]);
      expect(run.answer('chk', ' Jan ', T0)).toEqual([]);
      expect([run.fb, run.short, run.nmiss, run.tot]).toEqual([null, 2, 0, 0]);
      run.answer('chk', 'jan li moku', T0);
      expect(run.fb!.ok).toBe(true);
    }
    // Two words are an answer, and so is a whole sentence typed without its spaces.
    const two = ask('jan li moku');
    two.answer('chk', 'jan li', T0);
    expect(two.fb!.ok).toBe(false);
    const joined = ask('jan li moku');
    joined.answer('chk', 'janlimoku', T0);
    expect(joined.fb!.ok).toBe(true);
    // Without its spaces and wrong is still a whole answer. Another word alone isn't.
    const off = ask('jan li moku');
    expect(off.answer('chk', 'kepeken', T0)).toEqual([]);
    for (const x of ['sowelo', 'monsuta', 'person', 'jano', 'koli']) expect(off.answer('chk', x, T0), x).toEqual([]);
    off.answer('chk', 'janlimoko', T0);
    expect(off.fb!.ok).toBe(false);
    const wrong = ask('mi lukin e sina');
    wrong.answer('chk', 'mimoku', T0);
    expect(wrong.fb!.ok).toBe(false);
    expect(ask('pona a').answer('chk', 'ponna', T0)).toEqual([]);
    const short = ask('o lape');
    expect(short.answer('chk', 'lape', T0)).toEqual([]);
    short.answer('chk', 'olapi', T0);
    expect(short.fb!.ok).toBe(false);
    // ? still gives up on it.
    const idk = ask('jan li moku');
    idk.answer('idk', '', T0);
    expect(idk.fb!.ok).toBeNull();

    const run = ask('jan li moku');
    run.steps = [{ t: 'build', s: 'jan li moku', tiles: ['moku', 'jan', 'li'] }];
    run.placeTile(1);
    expect(run.answer('chk', '', T0)).toEqual([]);
    expect([run.fb, run.short]).toEqual([null, 1]);
    const gave = ask('jan li moku');
    gave.steps = [...run.steps];
    gave.placeTile(1);
    gave.answer('chk', '', T0);
    gave.answer('idk', '', T0);
    expect(gave.short).toBe(0);
    run.placeTile(2);
    expect(run.short).toBe(0);
    run.placeTile(0);
    run.answer('chk', '', T0);
    expect(run.fb!.ok).toBe(true);
  });

  it('come only once that kind of sentence has been built from blocks', () => {
    for (const id of ORDER.filter((id) => !lesson(id).chk)) if (steps(id, emptyProgress()).some((s) => s.t === 'typeS')) throw new Error(id);
    for (let n = 1; n < 20; n++) {
      expect(typedOf('suli-lili', built('jan li moku'), n)).toHaveLength(1);
      expect(typedOf('e', built('jan li moku'), n)).toHaveLength(0);
      expect(typedOf('mi-sina', built('mi moku'), n).map(sentenceKind)).toEqual(['_ _']);
    }
    // Getting the blocks wrong isn't building it.
    const p = emptyProgress();
    applyEvent(p, { type: 'answer', t: T0, lesson: 'x', step: 'build', word: null, ok: false, typed: false, expected: 'jan li moku', given: 'li' });
    expect(typedOf('suli-lili', p)).toHaveLength(0);
  });
  it('show up along the real path: from the second sentence lesson, and in the later tests', () => {
    const p = emptyProgress();
    const got: Record<string, number> = {};
    for (const id of ORDER) {
      const run = new LessonRun(lesson(id), p, seeded(4), T0);
      got[id] = run.steps.filter((s) => s.t === 'typeS' && !s.ear).length;
      if (run.steps.length) play(run, p, allRight);
    }
    const typed = Object.keys(got).filter((id) => got[id] === 1 && unitOf(id) >= 9);
    expect(Object.keys(got).filter((id) => got[id] === 1)).toEqual(['suli-lili', 'pona-ike', 'lukin', 'loje', 'pimeja', 'waso-laso', 'jo', 'ni-seme', 'wan-tu', 'en-ale', ...typed]);
    // Later units each type at least one, in their lessons too.
    const later = PATH_UNITS.slice(PATH_UNITS.indexOf(9));
    for (const j of later) expect(UNITS[j].ls.some((id) => typed.includes(id)), UNITS[j].t).toBe(true);
    expect(Object.keys(got).filter((id) => lesson(id).chk && got[id] >= 2)).toEqual(PATH_UNITS.slice(PATH_UNITS.indexOf(4)).map((j) => `test-${j}`));
  });
  // Joe, 2026-12-23: "in a quiz sentences should only be typing it yourself".
  // Joe, 2026-12-24: the placement quiz still had blocks.
  it("no test or quiz builds a sentence from blocks: units' own tests and the placement quiz type them", () => {
    for (const j of PATH_UNITS) {
      const id = testOf(j);
      if (!id || !lesson(id).s2?.length) continue;
      for (const p of [emptyProgress(), built('jan li moku')])
        for (const place of [-1, j]) {
          const ts = new LessonRun(lesson(id), p, seeded(2), T0, place).steps.map((s) => s.t);
          expect(ts, id).not.toContain('build');
          expect(ts.filter((t) => t === 'typeS').length, id).toBeGreaterThanOrEqual(2);
        }
    }
  });
  it('the placement quiz forgives the same slips and takes the same other true sentences as a test', () => {
    for (const place of [-1, 4]) {
      const ok = (s: string, v: string) => {
        const run = ask(s, place);
        run.answer('chk', v, T0);
        return run.fb!.ok;
      };
      expect(ok('soweli li lape', 'sowli li lape')).toBe(true);
      expect(ok('kili li pona', 'moku li pona')).toBe(true);
      expect(ok('soweli li lape', 'soweli lape')).toBe(false);
    }
  });
  it("one ? is enough to say a sentence isn't known in the placement quiz; a test gives letters", () => {
    expect(ask('jan li moku', 4).hintLetter()).toBeNull();
    expect(ask('jan li moku').hintLetter()).toBe('j');
  });
  it('a sentence typed right in a test lets lessons ask for that kind typed', () => {
    const p = emptyProgress();
    const run = ask('jan li moku', 4);
    run.answer('chk', 'jan li moku', T0).forEach((e) => applyEvent(p, e));
    expect(typedOf('suli-lili', p)).toHaveLength(1);
  });
  it('take other sentences that say the same', () => {
    expect(sentenceRight('Tomo li suli.', 'tomo li suli')).toBe(true);
    expect(sentenceRight('ni li tomo suli', 'tomo li suli')).toBe(true);
    expect(sentenceRight('jan li moku e moku', 'jan li moku')).toBe(true);
    for (const x of ['tomo suli', 'suli li tomo', 'tomo li lili', 'tomo li', 'tomo e suli', '']) expect(sentenceRight(x, 'tomo li suli'), x).toBe(false);
    // mi and sina take no li: that's what their lesson teaches.
    expect(sentenceRight('mi li moku', 'mi moku')).toBe(false);
    expect(sentenceRight('jan li moku kili', 'jan li moku e kili')).toBe(false);
  });
  it('let one slip off, but never in li, e or a word that means something else', () => {
    const S = 'soweli li moku e telo';
    for (const x of ['sowli li moku e telo', 'soweli li moku e tleo', 'soweli limoku e telo']) expect(sentenceRight(x, S), x).toBe(true);
    for (const x of ['sowli li moku e tleo', 'soweli lo moku e telo', 'soweli li moku o telo', 'soweli li moku e selo', 'soweli li luka e telo'])
      expect(sentenceRight(x, S), x).toBe(false);
  });
  // Joe, 2026-12-23: an apple is food too, so "moku li pona" is true of the "kili li pona" picture.
  it('take a word that is just as true of the picture, and say which sentence was given', () => {
    expect(sentenceSaid('moku li pona', 'kili li pona')).toBe('moku li pona');
    expect(sentenceSaid('ni li moku pona', 'kili li pona')).toBe('ni li moku pona');
    expect(sentenceSaid('kili li pona', 'kili li pona')).toBe('kili li pona');
    expect(sentenceSaid('jan li moku', 'mi moku')).toBe('jan li moku');
    expect(sentenceSaid('jan li lukin e jan', 'mi lukin e sina')).toBe('jan li lukin e jan');
    // Not the other way round: a bowl of rice isn't fruit, and not without its li.
    expect(sentenceSaid('kili li pona', 'moku li pona')).toBeNull();
    expect(sentenceSaid('jan moku', 'mi moku')).toBeNull();
    expect(sentenceSaid('telo li pona', 'kili li pona')).toBeNull();
    const run = ask('kili li pona');
    run.answer('chk', 'Moku li pona', T0);
    expect(run.fb).toMatchObject({ ok: true, txt: 'kili li pona', also: 'moku li pona' });
    const exact = ask('kili li pona');
    exact.answer('chk', 'kili li poan', T0);
    expect(exact.fb!.ok).toBe(true);
    expect(exact.fb!.also).toBeUndefined();
  });
  it('? adds the next letter to the right start, across words', () => {
    const run = ask('jan li moku');
    expect(run.hintLetter('')).toBe('j');
    expect(run.hintLetter('jan')).toBe('jan l');
    expect(run.hintLetter('jan  li x')).toBe('jan li m');
    expect(run.hintLetter('ja')).toBe('jan ');
    expect(run.hintLetter('jan li moku')).toBeNull();
    run.answer('chk', 'jan li moku', T0);
    expect(run.fb!.ok).toBeNull();
  });
  it('? on a sentence with a slip in it helps, rather than marking it right', () => {
    const run = ask('soweli li moku e telo');
    expect(run.typedRight('soweli li moku e tel')).toBe(false);
    expect(run.hintLetter('soweli li moku e tel')).toBe('soweli li moku e telo');
  });
  it('? carries on with another true sentence', () => {
    const run = ask('kili li pona');
    expect(run.hintLetter('moku li pon')).toBe('moku li pona');
    expect(run.hintText).toBe('moku li pona');
    expect(run.typedRight('moku li pona')).toBe(true);
    expect(run.hintLetter('zz')).toBe('k');
  });
  it('leaving part of the picture out is wrong', () => {
    expect(sentenceRight('jan li lukin', 'jan li lukin e waso')).toBe(false);
  });
  it('are logged as typed, name no single word, and come back until right', () => {
    const run = new LessonRun(lesson('suli-lili'), built('jan li moku'), seeded(3), T0, -1, false, false);
    while (run.step!.t !== 'typeS') run.next();
    const s = (run.step as { s: string }).s;
    const [e] = run.answer('chk', 'mi li', T0);
    expect(e).toMatchObject({ step: 'typeS', word: null, ok: false, typed: true, expected: s });
    expect(isProgressEvent(e)).toBe(true);
    for (let k = 0; k < 2; k++) {
      do run.next();
      while (run.step!.t !== 'typeS');
      expect(run.step).toMatchObject({ s, re: true });
      if (k === 0) run.answer('idk', '', T0);
    }
    run.answer('chk', s, T0);
    run.next();
    expect(run.finished).toBe(true);
  });
});

// Joe, 2026-12-23, with a screenshot: "kili li pona" offered moku as a spare block, and an apple is food too.
describe('wrong choices are never also right', () => {
  it('knows which words share a picture', () => {
    for (const [a, b] of [['kili', 'moku'], ['jan', 'mi'], ['tomo', 'suli'], ['tawa', 'jan']]) {
      expect(clash(a, b)).toBe(true);
      expect(clash(b, a)).toBe(true);
    }
    expect(clash('kili', 'tomo')).toBe(false);
    expect(alsoTrue('jan li moku', 'jan li moku e kili')).toBe(true);
    expect(alsoTrue('jan li moku', 'jan li lape')).toBe(false);
  });
  it('in any question of any lesson or round, fillers after a miss included', () => {
    let builds = 0;
    const check = (st: Step, id: string) => {
      if (st.t === 'pick') {
        for (const x of st.o) if (x !== st.k) expect(clash(x, st.k), `${id}: ${x} for ${st.k}`).toBe(false);
        expect(st.o.length, `${id}: ${st.k}`).toBeGreaterThanOrEqual(3);
      }
      if (st.t === 'pickS') for (const x of st.o) if (x !== st.s) expect(alsoTrue(st.s, x), `${id}: ${x} for ${st.s}`).toBe(false);
      if (st.t === 'build') {
        builds++;
        const own = st.s.split(' ');
        const spare = st.tiles.filter((x) => !own.includes(x));
        expect(spare).toHaveLength(2);
        for (const x of spare) for (const w of own) expect(clash(x, w), `${id}: ${x} in ${st.s}`).toBe(false);
        // No other true sentence can be laid with these blocks, except by laying all its own ones another way
        // ("a pona" for "pona a"), which is right too.
        for (const y of sameSentences(st.s).slice(1)) {
          if ([...y.split(' ')].sort().join() === [...own].sort().join()) continue;
          // Wanting to eat an apple is wanting it, and an e is all it takes.
          if (/ wile( ala)? e /.test(y)) continue;
          // One of a thing needn't be counted: "jan li jo" for "jan wan li jo" is right too.
          if (y.split(' ').sort().join() === own.filter((w) => w !== 'wan').sort().join()) continue;
          // "mi sama sina", "suno la", or a thing without "ni li", says it with fewer of the same blocks, no spare one needed.
          if ((/ sama |^(suno|pimeja) la /.test(y) || st.s.startsWith('ni li ')) && y.split(' ').every((w) => own.includes(w))) continue;
          const left = [...st.tiles];
          const can = y.split(' ').every((w) => left.includes(w) && left.splice(left.indexOf(w), 1).length > 0);
          expect(can, `${id}: ${y} from ${st.tiles}`).toBe(false);
        }
      }
    };
    for (let n = 1; n < 6; n++) {
      const p = emptyProgress();
      const rounds = [...LESSONS.values()].filter((L) => L.mix && !ORDER.includes(L.id));
      for (const id of ORDER) {
        // A unit's own practice only while in that unit, and once the path is nearly done.
        const now = rounds.filter((L) => L.mix !== 6 || L.unit === unitOf(id) || id === ORDER[ORDER.length - 1]);
        for (const L of [lesson(id), ...now]) {
          const run = new LessonRun(L, p, seeded(n), T0);
          for (let g = 0; run.step && g < 200; g++) {
            check(run.step, L.id);
            if (g < run.steps.length && isQuestion(run.step) && !('re' in run.step)) run.answer('idk', '', T0);
            run.next();
          }
        }
        const run = new LessonRun(lesson(id), p, seeded(n), T0);
        if (run.steps.length) play(run, p, allRight);
      }
    }
    expect(builds).toBeGreaterThan(50);
  }, 60_000);
  it("practice of missed sentences keeps to it too, and types them once their kind has been built", () => {
    const p = emptyProgress();
    for (const id of ORDER) if (new LessonRun(lesson(id), p, seeded(2), T0).steps.length) play(new LessonRun(lesson(id), p, seeded(2), T0), p, allRight);
    for (let n = 1; n < 30; n++) {
      const { steps } = buildSteps(practiceOf(['kili', 'suli', 'kili li pona', 'jan li lukin e waso']), p, seeded(n), T0);
      for (const st of steps) {
        if (st.t === 'pick') for (const x of st.o) if (x !== st.k) expect(clash(x, st.k), `${x} for ${st.k}`).toBe(false);
        if (st.t === 'pickS') for (const x of st.o) if (x !== st.s) expect(alsoTrue(st.s, x), `${x} for ${st.s}`).toBe(false);
      }
      expect(steps.filter((s) => s.t === 'typeS')).toHaveLength(2);
    }
    expect(buildSteps(practiceOf(['kili li pona']), emptyProgress(), seeded(1), T0).steps.some((s) => s.t === 'typeS')).toBe(false);
  });
  it('a gap in a sentence takes another word that is true of the picture, and credits the word given', () => {
    const gap = () => {
      const run = new LessonRun(lesson('li'), emptyProgress(), seeded(2), T0);
      run.steps = [typeStep('kili', ['kili li pona'])];
      return run;
    };
    for (const v of ['moku', 'moku li pona']) {
      const run = gap();
      expect(run.answer('chk', v, T0)[0]).toMatchObject({ ok: true, word: 'moku' });
      expect(run.fb).toMatchObject({ ok: true, txt: 'kili li pona', also: 'moku li pona' });
    }
    expect(gap().hintLetter('mok')).toBe('moku');
    expect(gap().hintLetter('')).toBe('k');
    const wrong = gap();
    expect(wrong.answer('chk', 'telo', T0)[0]).toMatchObject({ ok: false, word: 'kili' });
    // Helped first: the miss is kili's, not moku's.
    const helped = gap();
    helped.hintLetter('');
    expect(helped.answer('chk', 'moku', T0)[0]).toMatchObject({ ok: null, word: 'kili' });
    // On its own, the word is what's being taught.
    const lone = gap();
    lone.steps = [typeStep('kili')];
    expect(lone.answer('chk', 'moku', T0)[0]).toMatchObject({ ok: false, word: 'kili' });
  });
});

// Joe, 2026-12-23: a passed test whose one miss was "kili li pona" had no practise button: practice took words only.
describe('practice of missed sentences', () => {
  const after = (n: number) => replay(ORDER.slice(0, n).map((lesson): ProgressEvent => ({ type: 'lessonDone', t: 1, lesson, stars: 3 })));
  it('asks the sentence itself: its picture, a word of it, and building it', () => {
    const L = practiceOf(['kili li pona', 'kili li pona']);
    expect(L).toMatchObject({ prac: true, w: [], s: ['kili li pona'] });
    const r = new LessonRun(L, after(ORDER.length), seeded(4), 1);
    // With an easy question about something else between (Joe, 2026-12-31).
    const own = r.steps.filter((s) => sameThing(s, { t: 'typeS', s: 'kili li pona' }));
    expect(own.map((s) => s.t)).toEqual(['pickS', 'type', 'build']);
    expect(r.steps.map((s) => own.includes(s))).toEqual([true, false, true, false, true]);
    expect((r.steps[0] as { o: string[] }).o).toHaveLength(3);
  });
  it('takes words and sentences together, and lists a sentence missed again', () => {
    const r = new LessonRun(practiceOf(['lili', 'kili li pona']), after(ORDER.length), seeded(4), 1);
    expect(new Set(r.steps.map((s) => s.t))).toEqual(new Set(['pick', 'pickS', 'type', 'build']));
    for (let g = 0; g < 40 && !r.finished; g++) {
      const st = r.step!;
      if (st.t === 'type' && st.re) r.answer('chk', st.a);
      else r.answer('idk');
      r.next();
    }
    expect(r.finished).toBe(true);
    expect(r.badS).toEqual(['kili li pona']);
    expect(r.badOwn).toContain('lili');
  });
  it('never offers a sentence with a word from a later lesson', () => {
    for (let n = 0; n <= ORDER.length; n++) {
      const p = after(n);
      const ok = wordsUpTo(p, PRAC_ID);
      const r = new LessonRun(practiceOf(['kili li pona']), p, seeded(n + 1), 1);
      for (const s of r.steps)
        if (s.t === 'pickS') for (const o of s.o) if (o !== 'kili li pona') expect(o.split(' ').every((w) => ok.has(w))).toBe(true);
    }
  });
  it('a sentence missed in any lesson is listed as itself', () => {
    const r = new LessonRun(lesson('li'), after(ORDER.indexOf('li')), seeded(2), 1);
    while (!r.finished) {
      const st = r.step!;
      if (st.t === 'pickS' || st.t === 'build') r.answer('idk');
      else if (st.t === 'pick') r.answer('opt', st.k);
      else if (st.t === 'type') r.answer('chk', st.a);
      r.next();
    }
    expect(r.badS.length).toBeGreaterThan(0);
    expect(r.badOwn.size).toBe(0);
  });
});

// The first new unit of the plan for all 120 words (Joe, 2026-12-23).
describe('the colour unit', () => {
  const met = () => {
    const p = emptyProgress();
    for (const id of ORDER) {
      const run = new LessonRun(lesson(id), p, seeded(4), T0);
      if (run.steps.length) play(run, p, () => true);
    }
    return p;
  };
  it('a colour is only ever offered beside other colours', () => {
    for (const k of PICTURED) for (const c of COLOURS) if (!COLOURS.includes(k)) expect(pickClash(k, c), `${k} ${c}`).toBe(true);
    const all = met();
    let asked = 0;
    for (const p of [emptyProgress(), all])
      for (const id of ['loje', 'pimeja', 'waso-laso', 'learn-6', MIX_ID, WEAK_ID, PRAC_ID])
        for (let n = 1; n < 15; n++) {
          const L = id === PRAC_ID ? practiceOf(['loje', 'kili', 'kili li loje']) : lesson(id);
          for (const st of buildSteps(L, p, seeded(n), T0).steps) {
            if (st.t !== 'pick') continue;
            expect(new Set(st.o.map((x) => COLOURS.includes(x))).size, st.o.join(' ')).toBe(1);
            // Never a question with nothing to choose from.
            if (p === all || id === 'loje' || id === 'pimeja') expect(st.o.length, `${id} ${st.k}`).toBeGreaterThan(1);
            asked++;
          }
        }
    expect(asked).toBeGreaterThan(50);
  });
  it('a colour paints its thing, with a splash of it after li', () => {
    expect(sceneOf('waso li laso')).toEqual([{ k: 'waso', c: 'laso' }, { k: 'laso', p: 'li', c: 'laso' }]);
    expect(sceneOf('mi lukin e waso laso')).toEqual([{ k: 'mi' }, { k: 'lukin' }, { k: 'waso', p: 'e', c: 'laso', tag: true }]);
    // laso is green too: a leaf is green, a bird is blue.
    expect(hueOf('laso', 'kasi')).toBe('green');
    expect(sceneOf('kasi li laso')[1]).toEqual({ k: 'laso', p: 'li', c: 'green' });
    expect(sceneOf('soweli pimeja li suli').map((i) => i.c)).toEqual(['pimeja', 'pimeja']);
  });
  // Code review, 2026-12-24: a hand cups an ear in kute's collage, headphones play music, and noka's has a flamingo.
  it('a collage is never a wrong choice for something it always shows', () => {
    for (const [a, b] of [['kute', 'luka'], ['kute', 'musi'], ['kute', 'jan'], ['noka', 'waso'], ['noka', 'jan'], ['suno', 'ilo']]) expect(pickClash(a, b), `${a} ${b}`).toBe(true);
  });
  it('the word-by-word line has the same colours as the scene (it had a yellow duck for waso li laso)', () => {
    expect(coloursIn('waso li laso'.split(' '))).toEqual(['laso', undefined, 'laso']);
    expect(coloursIn('mi lukin e waso laso'.split(' '))).toEqual([undefined, undefined, undefined, 'laso', 'laso']);
    expect(coloursIn('kasi li laso'.split(' '))).toEqual(['green', undefined, 'green']);
  });
  it('a picture that is also true is never a wrong choice', () => {
    expect(alsoTrue('soweli li lape', 'soweli pimeja li lape')).toBe(true);
    expect(alsoTrue('soweli li pimeja', 'soweli pimeja li lape')).toBe(true);
    // The apple is drawn red when no colour is said.
    expect(alsoTrue('kili li loje', 'kili li pona')).toBe(true);
    expect(alsoTrue('mi lukin e waso laso', 'mi lukin e waso')).toBe(true);
    // Another colour is a fair wrong choice, and so is another thing.
    expect(alsoTrue('kili li loje', 'kili li jelo')).toBe(false);
    expect(alsoTrue('soweli li walo', 'soweli pimeja li lape')).toBe(false);
    expect(alsoTrue('waso li laso', 'kasi li laso')).toBe(false);
  });
  it('saying the colour a thing is drawn in is right, and never a trap', () => {
    const s = 'waso pimeja li moku e kili';
    expect(sentenceSaid(`${s} loje`, s)).toBe(`${s} loje`);
    expect(sentenceSaid('kili loje li pona', 'kili li pona')).toBe('kili loje li pona');
    // Not a colour it isn't, nor in place of the one said.
    expect(sentenceSaid(`${s} walo`, s)).toBeNull();
    expect(sentenceSaid('waso laso li moku e kili', s)).toBeNull();
    expect(sentenceSaid('kili laso li loje', 'kili li loje')).toBeNull();
    for (let n = 1; n < 80; n++)
      for (const st of buildSteps(lesson('learn-6'), met(), seeded(n), T0).steps)
        if (st.t === 'build' && st.s === s) for (const c of ['loje', 'laso']) expect(st.tiles).not.toContain(c);
  }, 60_000);
  it('comes next for someone who had finished the path, who keeps their place', () => {
    const p = emptyProgress();
    for (const unit of PATH_UNITS.filter((j) => j < 6)) applyEvent(p, { type: 'unitPassed', t: T0, unit, stars: {} });
    expect(currentLesson(p)).toBe('loje');
  });
});

// Joe, 2026-12-30: "Just done the pona a lesson and no further forward on what o or a" mean. Stories got them across.
// Joe, 2027-01-01: "I can't tell what ale means", then "We need direct comparisons to really show the diff".
describe('ale is taught right beside mute', () => {
  const L = lesson('en-ale');
  const steps = (p: Progress) => buildSteps(L, p, seeded(1), T0).steps;
  const taught = (p: Progress) => steps(p).filter((s) => !isQuestion(s)).map((s) => `${s.t} ${'k' in s ? s.k : 's' in s ? s.s : ''}`);
  const ALE = ['pair ale', 'pair ale', 'pair ale', 'learn ale'];
  const upToHere = () => {
    const p = emptyProgress();
    for (const id of ORDER.slice(0, ORDER.indexOf('en-ale'))) if (!lesson(id).chk && !lesson(id).mix) play(new LessonRun(lesson(id), p, seeded(3), T0), p, () => true);
    return p;
  };
  it('its pairs come before its card, en keeps its own, and every word is known by then', () => {
    expect(taught(upToHere()).slice(0, 5)).toEqual(['learn en', ...ALE]);
    expect(taught(upToHere()).slice(5)).toEqual(['see mi en sina li moku', 'see jan ale li pona', 'see soweli en waso li lape']);
    const ok = wordsUpTo(emptyProgress(), 'en-ale');
    for (const s of [...L.pr!.ale.flat(), ...L.vs!.flatMap((v) => v.o)]) for (const w of s.split(' ')) expect(ok.has(w), s).toBe(true);
  });
  it('someone who did the lesson before it had its pairs gets them once', () => {
    const p = upToHere();
    play(new LessonRun(L, p, seeded(1), T0), p, () => true);
    expect(taught(p)).toEqual([]);
    p.told.clear(); // as after an event from before
    expect(taught(p).slice(0, 4)).toEqual(ALE);
  });
  it('the colour said of them goes to the thing, not the number', () => {
    expect(coloursIn('tomo ale li loje'.split(' '))).toEqual(['loje', undefined, undefined, 'loje']);
  });
  // Code review: the sentence isn't one of the lesson's own, so missing it brought nothing back.
  it('missing it between its scenes brings the pairs back', () => {
    const p = upToHere();
    play(new LessonRun(L, p, seeded(1), T0), p, () => true);
    p.missedS['soweli ale li lape'] = 2;
    // And jan ale li pona, which has it in, but nothing that's known.
    expect(taught(p)).toEqual([...ALE, 'see jan ale li pona']);
  });
  it('asks for ale between the same scenes, where only it is right', () => {
    for (let n = 0; n < 20; n++) {
      const qs = buildSteps(L, emptyProgress(), seeded(n), T0).steps.filter((s) => s.t === 'pickS');
      // Many is true of all, but not the other way: a picture of mute is never asked for beside ale.
      expect(qs.map((q) => q.s).sort()).toEqual(['mi moku e kili ale', 'soweli ale li lape']);
      for (const q of qs) {
        expect(q.vs).toBe(true);
        for (const x of q.o) if (x !== q.s) expect(alsoTrue(q.s, x), x).toBe(false);
      }
    }
  });
});

describe('o and a are taught by stories', () => {
  const L = lesson('o-a');
  const teach = (p: Progress, again = false) =>
    buildSteps(L, p, seeded(1), T0, false, again).steps.filter((s) => !isQuestion(s)).map((s) => `${s.t} ${'k' in s ? s.k : 's' in s ? s.s : ''}`);
  // The one sentence neither the stories nor the pairs have said is still shown before it's asked (code review).
  const ALL = [...['o', 'a'].flatMap((k) => [`tale ${k}`, `tale ${k}`, `tale ${k}`, `pair ${k}`, `learn ${k}`]), 'see o lukin e ni'];
  const upToHere = () => {
    const p = emptyProgress();
    for (const id of ORDER.slice(0, ORDER.indexOf('o-a'))) if (!lesson(id).chk && !lesson(id).mix) play(new LessonRun(lesson(id), p, seeded(3), T0), p, () => true);
    return p;
  };
  // Code review: 🎯 brought it back as a bare scene among unrelated rows.
  it('a missed scene is practised between the same scenes', () => {
    const p = upToHere();
    const picked = (s: string) => buildSteps(practiceOf([s]), p, seeded(1), T0).steps.find((x) => x.t === 'pickS');
    expect(picked('soweli li lape')).not.toHaveProperty('vs');
    finish(p);
    for (const v of L.vs!) for (const s of v.s) {
      const q = picked(s)!;
      expect(q).toMatchObject({ s, vs: true });
      expect([...(q as { o: string[] }).o].sort()).toEqual([...v.o].sort());
    }
  });
  const finish = (p: Progress) => play(new LessonRun(L, p, seeded(1), T0), p, () => true);
  it('three stories, then a pair of scenes, then the card, for each', () => {
    expect(teach(upToHere())).toEqual(ALL);
  });
  it('says the word in each story, and nothing from a later lesson', () => {
    const ok = wordsUpTo(emptyProgress(), 'o-a');
    for (const [k, fs] of Object.entries(L.tales!)) for (const f of fs) {
      expect(f).toHaveLength(3);
      const said = f.flatMap((x) => x.s?.split(' ') ?? []);
      expect(said).toContain(k);
      for (const w of said) expect(ok.has(w), w).toBe(true);
    }
    for (const w of [...Object.values(L.pr!).flat(2), ...L.vs!.flatMap((v) => v.o)].flatMap((s) => s.split(' '))) expect(ok.has(w), w).toBe(true);
  });
  it('someone who did the lesson before it had stories sees them once', () => {
    const p = upToHere();
    finish(p);
    expect(teach(p)).toEqual([]);
    p.told.clear(); // as after an event from before
    expect(teach(p)).toEqual(ALL);
    // Not when it's started again part way: they've just been shown.
    expect(teach(p, true)).toEqual([]);
    finish(p);
    expect(teach(p)).toEqual([]);
  });
  it('the finished lesson says it had them, and older events still load', () => {
    const e = { type: 'lessonDone', t: T0, lesson: 'o-a', stars: 3 } as const;
    expect(isProgressEvent(e) && isProgressEvent({ ...e, told: true })).toBe(true);
    expect(isProgressEvent({ ...e, told: 1 })).toBe(false);
    expect(replay([e]).told.has('o-a')).toBe(false);
    expect(replay([{ ...e, told: true }]).told.has('o-a')).toBe(true);
  });
  it('asks between the scenes, with only one right', () => {
    const asked = new Set<string>();
    for (let n = 0; n < 20; n++) {
      const qs = buildSteps(L, emptyProgress(), seeded(n), T0).steps.filter((s) => s.t === 'pickS');
      expect(qs).toHaveLength(2);
      for (const q of qs) if (q.t === 'pickS') {
        expect(q.vs).toBe(true);
        asked.add(q.s);
        expect(q.o).toContain(q.s);
        for (const x of q.o) if (x !== q.s) expect(alsoTrue(q.s, x), `${q.s} / ${x}`).toBe(false);
      }
    }
    expect(asked).toEqual(new Set(['soweli o lape', 'soweli li lape', 'moku li pona a']));
  });
  it('"soweli li lape" is still a row of pictures everywhere else, and "o lape" is right for "soweli o lape"', () => {
    expect(sceneOf('soweli li lape')).toHaveLength(2);
    expect(sceneOf('soweli o lape')[0].whole).toBe('soweli o lape');
    expect(sentenceSaid('o lape', 'soweli o lape')).toBe('o lape');
    expect(sentenceSaid('soweli li lape', 'soweli o lape')).toBeNull();
  });
});

describe('the asking and having unit', () => {
  it('mi, sina and ona are told apart after the card for ona, and not again once it is known', () => {
    const p = emptyProgress();
    const t = buildSteps(lesson('jo'), p, seeded(1), T0).steps;
    expect(t[t.findIndex((s) => s.t === 'learn' && s.k === 'ona') + 1]).toEqual({ t: 'among', k: 'ona', a: ['mi', 'sina', 'ona'] });
    // Its example sentences are still shown.
    expect(t.filter((s) => s.t === 'see')).toHaveLength(3);
    play(new LessonRun(lesson('jo'), p, seeded(1), T0), p, () => true);
    expect(buildSteps(lesson('jo'), p, seeded(1), T0).steps.some((s) => s.t === 'among')).toBe(false);
  });
  it('ona can be a cat or a house, and jo a ball, a book, a house or a flower, so none is a wrong choice for the other', () => {
    for (const [a, b] of [['ona', 'soweli'], ['ona', 'tomo'], ['jo', 'sike'], ['jo', 'lipu'], ['jo', 'tomo'], ['jo', 'kasi']]) {
      expect(pickClash(a, b), `${a} ${b}`).toBe(true);
      expect(pickClash(b, a), `${b} ${a}`).toBe(true);
    }
  });
  it('another way to say what the picture shows is right', () => {
    for (const [typed, s] of [
      ['jan li jo e kili', 'ona li jo e kili'],
      ['sina o pana e kili', 'o pana e kili'],
      ['a pona', 'pona a'],
      ['ni li waso laso', 'ni li waso'],
    ])
      expect(sentenceSaid(typed, s), typed).toBe(typed);
    // Leaving out the asking or the wow leaves out part of the picture, and nobody says "ni li ni waso".
    expect(sentenceSaid('pana e kili', 'o pana e kili')).toBeNull();
    expect(sentenceSaid('pona', 'pona a')).toBeNull();
    expect(sentenceSaid('ni li ni waso', 'ni li waso')).toBeNull();
  });
  it('building it another way with the same blocks is right', () => {
    const run = new LessonRun(lesson('o-a'), emptyProgress(), seeded(2), T0);
    run.steps = [{ t: 'build', s: 'pona a', tiles: ['pona', 'a', 'lape', 'e'] }];
    run.placeTile(1);
    run.placeTile(0);
    run.answer('chk', '', T0);
    expect(run.fb).toMatchObject({ ok: true, txt: 'pona a', also: 'a pona' });
  });
  it('another true sentence typed in full into a gap is right', () => {
    for (const [q, a, v] of [['_ pana e kili', 'o', 'sina o pana e kili'], ['pona _', 'a', 'a pona']]) {
      const run = new LessonRun(lesson('o-a'), emptyProgress(), seeded(2), T0);
      run.steps = [{ t: 'type', sc: [], q, a }];
      run.answer('chk', v, T0);
      expect(run.fb).toMatchObject({ ok: true, also: v });
    }
  });
  it('o and a make their own kinds of sentence, built before they are typed', () => {
    expect(sentenceKind('o lape')).toBe('o _');
    expect(sentenceKind('pona a')).toBe('_ a');
  });
  it('words that fit almost anything are never spare blocks, and nothing is an ijo in a question for ijo', () => {
    const p = emptyProgress();
    for (const id of ORDER) {
      const run = new LessonRun(lesson(id), p, seeded(4), T0);
      if (run.steps.length) play(run, p, () => true);
    }
    for (const id of ['jo', 'ni-seme', 'o-a', 'learn-7', MIX_ID, WEAK_ID])
      for (let n = 1; n < 30; n++)
        for (const st of buildSteps(lesson(id), n % 2 ? p : emptyProgress(), seeded(n), T0).steps) {
          if (st.t === 'build') {
            const extra = [...st.tiles];
            for (const w of st.s.split(' ')) extra.splice(extra.indexOf(w), 1);
            for (const w of ['ona', 'ni', 'ijo', 'o', 'a']) expect(extra, st.s).not.toContain(w);
          }
          if (st.t === 'pick' && st.k === 'ijo') {
            expect(st.o.length).toBeGreaterThan(2);
            for (const w of [...NOUN, 'suli', 'lili', 'open', 'sitelen', 'nimi', 'pali', 'nasin']) expect(st.o).not.toContain(w);
          }
        }
  });
  it('a picture with the thing in it is never a wrong choice for "this is one"', () => {
    expect(alsoTrue('ni li waso', 'sina jo e waso')).toBe(true);
    expect(alsoTrue('ni li waso', 'ni li seme')).toBe(false);
    // An apple held is a thing held.
    expect(alsoTrue('ona li jo e ijo', 'ona li jo e kili')).toBe(true);
    expect(alsoTrue('ona li jo e ijo', 'ona li jo e waso laso')).toBe(true);
    expect(alsoTrue('ona li jo e ijo', 'sina jo e waso')).toBe(false);
    for (const [a, b] of [['ni', 'luka'], ['ni', 'sina'], ['ona', 'toki'], ['o', 'toki']]) expect(clash(a, b)).toBe(true);
  });
});

describe('the numbers unit', () => {
  const met = () => {
    const p = emptyProgress();
    for (const id of ORDER) {
      const run = new LessonRun(lesson(id), p, seeded(4), T0);
      if (run.steps.length) play(run, p, () => true);
    }
    return p;
  };
  it('a number shows that many of its thing, in the scene and word by word', () => {
    expect(sceneOf('mi jo e soweli tu')).toEqual([{ k: 'mi' }, { k: 'jo' }, { k: 'soweli', p: 'e', n: 'tu' }]);
    expect(sceneOf('waso laso mute li lape')[0]).toEqual({ k: 'waso', n: 'mute', c: 'laso', tag: true });
    expect(countsIn('mi jo e soweli tu'.split(' '))).toEqual([undefined, undefined, undefined, 'tu', undefined]);
    // nanpa wan is a place, not one of something. A number on its own is its own picture.
    expect(sceneOf('sina nanpa wan')).toEqual([{ k: 'sina' }, { k: 'nanpa', n: 'wan' }]);
    expect(sceneOf('tu')).toEqual([{ k: 'tu' }]);
  });
  it('en is a + between two, said either way round', () => {
    expect(sceneOf('mi en sina li moku')).toEqual([{ k: 'mi' }, { k: 'sina', p: 'en' }, { k: 'moku', p: 'li', does: { by: ['mi', 'sina'] } }]);
    for (const typed of ['sina en mi li moku', 'jan en sina li moku']) expect(sentenceSaid(typed, 'mi en sina li moku'), typed).toBe(typed);
    expect(sentenceSaid('mi li moku', 'mi en sina li moku')).toBeNull();
    // Each of the two is asleep, so that picture is never a wrong choice for one of them.
    expect(alsoTrue('soweli li lape', 'soweli en waso li lape')).toBe(true);
    expect(alsoTrue('mi moku', 'mi en sina li moku')).toBe(true);
    expect(alsoTrue('jan li lape', 'soweli en waso li lape')).toBe(false);
  });
  it('one of a thing may be counted or not, and any other number has to be said', () => {
    expect(sentenceSaid('mi jo e soweli wan', 'mi jo e soweli')).toBe('mi jo e soweli wan');
    expect(sentenceSaid('jan li jo e kili mute', 'jan wan li jo e kili mute')).toBe('jan li jo e kili mute');
    expect(sentenceSaid('mi jo e soweli', 'mi jo e soweli tu')).toBeNull();
    expect(sentenceSaid('mi jo e soweli wan', 'mi jo e soweli tu')).toBeNull();
    // With a colour too, said or only drawn.
    expect(sentenceSaid('mi lukin e waso laso wan', 'mi lukin e waso laso')).toBe('mi lukin e waso laso wan');
    expect(sentenceSaid('kili loje wan li pona', 'kili li pona')).toBe('kili loje wan li pona');
    expect(sentenceSaid('mi lukin e waso laso', 'mi lukin e waso laso wan')).toBe('mi lukin e waso laso');
    // Everyone is many people, but many aren't everyone.
    expect(sentenceSaid('jan mute li pona', 'jan ale li pona')).toBe('jan mute li pona');
    expect(sentenceSaid('waso ale li lape', 'waso mute li lape')).toBeNull();
    expect(alsoTrue('mi lukin e waso', 'mi lukin e waso mute')).toBe(true);
    expect(alsoTrue('waso tu li lape', 'waso mute li lape')).toBe(false);
    for (let n = 1; n < 60; n++)
      for (const st of buildSteps(lesson('learn-5'), met(), seeded(n), T0).steps) if (st.t === 'build') expect(st.tiles, st.s).not.toContain('wan');
  }, 60_000);
  it('a gap that asks for wan needs wan', () => {
    const at = (v: string) => {
      const run = new LessonRun(lesson('wan-tu'), emptyProgress(), seeded(2), T0);
      run.steps = [{ t: 'type', sc: [], q: 'jan _ li jo e kili mute', a: 'wan' }];
      run.answer('chk', v, T0);
      return run.fb?.ok;
    };
    expect(at('jan wan li jo e kili mute')).toBe(true);
    expect(at('jan li jo e kili mute')).toBe(false);
  });
  it('someone in first place is still someone', () => {
    expect(alsoTrue('jan li pona', 'jan nanpa wan li pona')).toBe(true);
    expect(alsoTrue('jan li pona', 'sina nanpa wan')).toBe(false);
  });
  it("ali, ale's other spelling, is right", () => {
    const run = new LessonRun(lesson('en-ale'), emptyProgress(), seeded(2), T0);
    run.steps = [{ t: 'type', sc: [{ k: 'ale' }], q: '_', a: 'ale' }];
    run.answer('chk', 'ali', T0);
    expect(run.fb?.ok).toBe(true);
    expect(sentenceSaid('jan ali li pona', 'jan ale li pona')).toBe('jan ale li pona');
    // ? carries on from it.
    run.steps = [{ t: 'typeS', s: 'jan ale li pona' }];
    run.fb = null;
    expect(run.hintLetter('jan ali li po')).toBe('jan ale li pon');
  });
  it('a number is only ever offered beside other numbers', () => {
    const all = met();
    let asked = 0;
    for (const p of [emptyProgress(), all])
      for (const id of ['wan-tu', 'en-ale', 'nanpa', 'review-8', 'learn-8', MIX_ID, WEAK_ID])
        for (let n = 1; n < 20; n++)
          for (const st of buildSteps(lesson(id), p, seeded(n), T0).steps) {
            if (st.t !== 'pick' || !st.o.some((x) => NUMBERS.includes(x))) continue;
            expect(st.o.every((x) => NUMBERS.includes(x)), st.o.join(' ')).toBe(true);
            expect(st.o.length, st.k).toBeGreaterThan(2);
            asked++;
          }
    expect(asked).toBeGreaterThan(50);
  });
  it('comes next for someone who had finished the path', () => {
    const p = emptyProgress();
    for (const unit of PATH_UNITS.filter((j) => j < 8)) applyEvent(p, { type: 'unitPassed', t: T0, unit, stars: {} });
    expect(currentLesson(p)).toBe('wan-tu');
  });
});

describe('the animals and body unit', () => {
  it('whose body it is comes after it, as its own picture', () => {
    expect(sceneOf('lawa mi li ike')).toEqual([{ k: 'lawa' }, { k: 'mi' }, { k: 'ike', p: 'li' }]);
    expect(sceneOf('pipi li jo e noka mute')).toEqual([{ k: 'pipi' }, { k: 'jo', p: 'li' }, { k: 'noka', p: 'e', n: 'mute' }]);
  });
  it('an animal making its sound makes a sound', () => {
    expect(sentenceSaid('soweli li kalama', 'soweli li mu')).toBe('soweli li kalama');
    expect(sentenceSaid('pipi li mu', 'pipi li kalama')).toBeNull();
    expect(pickClash('mu', 'kalama')).toBe(true);
    // Someone calling out is on kalama's card, and is o's and a's picture (code review).
    for (const w of ['o', 'a']) expect(pickClash('kalama', w), w).toBe(true);
    // Code review: what's heard is a sound too, whether typed or built, so neither word is a spare block.
    for (const x of ['mi kute e kalama', 'mi kute e mu']) expect(sentenceSaid(x, 'mi kute e waso'), x).toBe(x);
    for (let n = 1; n < 40; n++)
      for (const st of buildSteps(lesson('mu'), emptyProgress(), seeded(n), T0).steps) if (st.t === 'build' && st.s === 'mi kute e waso') for (const x of ['kalama', 'mu']) expect(st.tiles).not.toContain(x);
    expect(sentenceSaid('soweli li lukin e moku', 'soweli li lukin e kala')).toBe('soweli li lukin e moku');
  });
  it('a whole body is never a wrong choice for one of its parts, nor for someone', () => {
    for (const w of ['jan', 'mi', 'lawa', 'noka', 'uta', 'luka', 'soweli', 'tawa', 'jo', 'pana']) expect(pickClash('sijelo', w), w).toBe(true);
    // Fish is food.
    expect(pickClash('kala', 'moku')).toBe(true);
  });
});

describe('the places unit', () => {
  it('a place inside or beside a thing is still at that thing', () => {
    expect(alsoTrue('soweli li lon tomo', 'soweli li lon insa tomo')).toBe(true);
    expect(alsoTrue('waso li lon sewi', 'waso li lon sewi tomo')).toBe(true);
    expect(alsoTrue('mi kama', 'mi kama tan tomo')).toBe(true);
    expect(alsoTrue('soweli li lon insa tomo', 'soweli li lon sewi tomo')).toBe(false);
    // Typed, the side has to be said: it's what's being learned.
    expect(sentenceSaid('soweli li lon tomo', 'soweli li lon insa tomo')).toBeNull();
  });
  it('lon and tan make their own kinds of sentence, built before they are typed', () => {
    expect(sentenceKind('soweli li lon tomo')).toBe('_ li lon _');
    expect(sentenceKind('mi kama tan tomo')).toBe('_ _ tan _');
  });
  it('the six sides are wrong choices for each other, but not for lon', () => {
    // Code review: building "soweli li lon insa tomo" never offered another side.
    let sides = 0;
    for (let n = 1; n < 30; n++)
      for (const st of buildSteps(lesson('insa'), emptyProgress(), seeded(n), T0).steps) if (st.t === 'build' && st.s === 'soweli li lon insa tomo' && st.tiles.includes('poka')) sides++;
    expect(sides).toBeGreaterThan(0);
    for (const x of ['poka', 'sewi', 'anpa', 'sinpin', 'monsi']) {
      expect(pickClash('insa', x), x).toBe(false);
      expect(pickClash('lon', x), x).toBe(true);
    }
  });
});

describe('the wile and ken unit', () => {
  it('shows a word in pairs of scenes first, then its card, and skips both once taught', () => {
    const p = emptyProgress();
    for (let j = 1; j < 11; j++) applyEvent(p, { type: 'unitPassed', t: T0, unit: j, stars: {} });
    applyEvent(p, { type: 'lessonDone', t: T0, lesson: 'wile', stars: 3 });
    const t = buildSteps(lesson('ken'), p, seeded(1), T0).steps.map((s) => s.t);
    expect(t.slice(0, 5)).toEqual(['pair', 'pair', 'pair', 'learn', 'pick']);
    play(new LessonRun(lesson('ken'), p, seeded(1), T0), p, () => true);
    expect(buildSteps(lesson('ken'), p, seeded(1), T0).steps.some((s) => s.t === 'pair' || s.t === 'learn')).toBe(false);
  });
  it('those sentences are drawn as one scene, and others as a row', () => {
    expect(sceneOf('jan li wile moku')).toEqual([{ k: 'wile', whole: 'jan li wile moku' }]);
    expect(sceneOf('jan li moku')).toHaveLength(2);
    expect(sceneOf('mi wile awen')).toHaveLength(3);
  });
  it('wanting to eat something is wanting it, and not wanting to is not', () => {
    expect(sentenceSaid('jan li wile e kili', 'jan li wile moku e kili')).toBe('jan li wile e kili');
    expect(sentenceSaid('jan li wile e moku', 'jan li wile moku')).toBe('jan li wile e moku');
    expect(sentenceSaid('jan li wile moku e kili', 'jan li wile ala moku e kili')).toBeNull();
    expect(alsoTrue('jan li moku', 'jan li wile moku')).toBe(false);
    expect(sentenceSaid('o kepeken e ilo', 'o kepeken ilo')).toBe('o kepeken e ilo');
    // Code review: wanting sleep, and someone who looks can look.
    expect(sentenceSaid('jan li wile e lape', 'jan li wile lape')).toBe('jan li wile e lape');
    expect(alsoTrue('jan li ken lukin', 'jan li lukin e waso')).toBe(true);
    expect(alsoTrue('jan li ken ala lukin', 'jan li lukin e waso')).toBe(false);
    for (let n = 1; n < 30; n++)
      for (const id of ['wile', 'ilo'])
        for (const st of buildSteps(lesson(id), emptyProgress(), seeded(n), T0).steps) if (st.t === 'build' && / (wile|kepeken) /.test(st.s) && !st.s.split(' ').includes('e')) expect(st.tiles, st.s).not.toContain('e');
  });
});

describe('the objects and shapes unit', () => {
  const words = ['len', 'lipu', 'poki', 'supa', 'sike', 'palisa', 'linja', 'lupa', 'nena', 'selo'];
  it('teaches its ten words after wile and ken, a few at a time', () => {
    const ls = ['len', 'poki', 'sike', 'lupa'].map((id) => lesson(id));
    expect(ls.flatMap((l) => l.n ?? [])).toEqual(words);
    expect(ORDER.indexOf('len')).toBeGreaterThan(ORDER.indexOf('ilo'));
    for (const l of ls) for (const w of l.n ?? []) expect(l.s?.some((s) => s.split(' ').includes(w)), w).toBe(true);
  });
  it('never offers something else round beside sike, or a pencil beside ilo', () => {
    for (const w of ['suno', 'kili', 'insa', 'sewi', 'tawa']) expect(pickClash('sike', w), w).toBe(true);
    expect(pickClash('palisa', 'ilo')).toBe(true);
    expect(pickClash('sike', 'palisa')).toBe(false);
    // Code review: a globe is round, a face has a nose, an open box is a box, and shoes are clothes.
    for (const [a, b] of [['sike', 'ma'], ['sike', 'lili'], ['nena', 'jan'], ['poki', 'open'], ['poki', 'jo'], ['lipu', 'pana'], ['supa', 'weka'], ['len', 'sin']]) expect(pickClash(a, b), a).toBe(true);
    // The peel is on a fruit, so no fruit among the spare blocks.
    expect(clash('selo', 'kili')).toBe(true);
  });
  it('takes the colour a shirt or a ball is drawn in', () => {
    expect(sentenceSaid('mi wile e len loje', 'mi wile e len')).toBe('mi wile e len loje');
    expect(sentenceSaid('mi wile e len laso', 'mi wile e len')).toBeNull();
  });
});

describe('the materials unit', () => {
  it('teaches its seven words after the shapes, a few at a time', () => {
    const ls = ['seli', 'mun', 'kiwen'].map((id) => lesson(id));
    expect(ls.flatMap((l) => l.n ?? [])).toEqual(['seli', 'lete', 'mun', 'kon', 'kiwen', 'ko', 'jaki']);
    expect(ORDER.indexOf('seli')).toBeGreaterThan(ORDER.indexOf('lupa'));
    for (const l of ls) for (const w of l.n ?? []) expect(l.s?.some((s) => s.split(' ').includes(w)), w).toBe(true);
  });
  it('sets hot against cold, never against light, and dirty never against bad', () => {
    expect(pickClash('seli', 'lete')).toBe(false);
    for (const [a, b] of [['seli', 'suno'], ['mun', 'suno'], ['mun', 'sike'], ['jaki', 'ike'], ['ko', 'ma'], ['jaki', 'pipi'], ['lete', 'len'], ['ko', 'nena'], ['kiwen', 'sewi']]) expect(pickClash(a, b), a).toBe(true);
    // Code review: the bin bag in "o weka e jaki" is a bag.
    expect(clash('jaki', 'poki')).toBe(true);
  });
  it('takes what is just as true: a yellow moon, a bird up high, a dirty shirt that is bad', () => {
    expect(sentenceSaid('mi lukin e mun jelo', 'mi lukin e mun')).toBe('mi lukin e mun jelo');
    expect(sentenceSaid('waso li lon sewi', 'waso li lon kon')).toBe('waso li lon sewi');
    expect(sentenceSaid('mun li lon kon', 'mun li lon sewi')).toBeNull();
    expect(sentenceSaid('len li ike', 'len li jaki')).toBe('len li ike');
  });
});

describe('the feelings and events unit', () => {
  it('teaches its eight words after the materials, a few at a time', () => {
    const ls = ['pilin', 'wawa', 'nasa'].map((id) => lesson(id));
    expect(ls.flatMap((l) => l.n ?? [])).toEqual(['pilin', 'olin', 'musi', 'wawa', 'utala', 'pakala', 'nasa', 'moli']);
    expect(ORDER.indexOf('pilin')).toBeGreaterThan(ORDER.indexOf('kiwen'));
    for (const l of ls) for (const w of l.n ?? []) expect(l.s?.some((s) => s.split(' ').includes(w)), w).toBe(true);
  });
  it('never sets a feeling against good or bad, nor broken against bad', () => {
    for (const [a, b] of [['pilin', 'pona'], ['pilin', 'ike'], ['pakala', 'ike'], ['moli', 'ike'], ['olin', 'wile'], ['nasa', 'noka'], ['pilin', 'pakala'], ['utala', 'musi'], ['olin', 'poka']]) expect(pickClash(a, b), a).toBe(true);
    // Code review: breaking a thing isn't "mi ike e ilo", and a feeling can take e.
    expect(sentenceSaid('mi ike e ilo', 'mi pakala e ilo')).toBeNull();
    expect(sentenceSaid('sina pilin e seme', 'sina pilin seme')).toBe('sina pilin e seme');
    expect(sentenceSaid('poki li ike', 'poki li pakala')).toBe('poki li ike');
    expect(sentenceSaid('mi pilin ike', 'mi pilin pona')).toBeNull();
  });
});

describe('the people, food and buying unit', () => {
  it('teaches its nine words after the feelings, a few at a time', () => {
    const ls = ['mama', 'pan', 'esun'].map((id) => lesson(id));
    expect(ls.flatMap((l) => l.n ?? [])).toEqual(['mama', 'meli', 'mije', 'kulupu', 'pan', 'suwi', 'alasa', 'esun', 'mani']);
    expect(ORDER.indexOf('mama')).toBeGreaterThan(ORDER.indexOf('nasa'));
    for (const l of ls) for (const w of l.n ?? []) expect(l.s?.some((s) => s.split(' ').includes(w)), w).toBe(true);
  });
  it('sets a woman against a man, never against a person', () => {
    expect(pickClash('meli', 'mije')).toBe(false);
    for (const [a, b] of [['meli', 'jan'], ['mije', 'mi'], ['mama', 'meli'], ['kulupu', 'mute'], ['pan', 'moku'], ['esun', 'tomo'], ['mani', 'sike']]) expect(pickClash(a, b), a).toBe(true);
  });
  it('takes jan for any of them, and moku for bread', () => {
    expect(sentenceSaid('jan li lukin e jan', 'meli li lukin e mije')).toBe('jan li lukin e jan');
    expect(sentenceSaid('mi wile e moku', 'mi wile e pan')).toBe('mi wile e moku');
    expect(sentenceSaid('mije li lukin e meli', 'meli li lukin e mije')).toBeNull();
    // Code review: a shop is a building, a group is people, and the parent drawn is a woman.
    expect(sentenceSaid('mi lon tomo', 'mi lon esun')).toBe('mi lon tomo');
    expect(sentenceSaid('jan mute li musi', 'kulupu li musi')).toBe('jan mute li musi');
    expect(sentenceSaid('meli li pana e moku', 'mama li pana e moku')).toBe('meli li pana e moku');
  });
});

describe('the time and stories unit', () => {
  it('teaches its six words last, a few at a time', () => {
    const ls = ['tenpo', 'sama', 'taso'].map((id) => lesson(id));
    expect(ls.flatMap((l) => l.n ?? [])).toEqual(['tenpo', 'la', 'sama', 'ante', 'anu', 'taso']);
    expect(ORDER.indexOf('tenpo')).toBeGreaterThan(ORDER.indexOf('esun'));
    for (const l of ls) for (const w of l.n ?? []) expect(l.s?.some((s) => s.split(' ').includes(w)), w).toBe(true);
  });
  it('shows la and taso in pairs of scenes, and draws their sentences as one', () => {
    for (const id of ['tenpo', 'taso']) {
      expect(Object.values(lesson(id).pr ?? {}).flat()).toHaveLength(3);
      for (const s of lesson(id).s ?? []) expect(sceneOf(s)[0].whole, s).toBe(s);
    }
  });
  it('takes the same thing said another way', () => {
    for (const [said, s] of [
      ['mi pali lon tenpo suno', 'tenpo suno la mi pali'],
      ['suno la mi pali', 'tenpo suno la mi pali'],
      ['jan li pali lon tenpo suno', 'tenpo suno la mi pali'],
      ['mi moku e pan anu kili', 'mi moku e kili anu pan'],
      ['mi moku e kili anu e pan', 'mi moku e kili anu pan'],
      ['sina sama mi', 'mi en sina li sama'],
      ['mi sama ona', 'ona li sama mi'],
      ['pimeja la mi lape', 'tenpo pimeja la mi lape'],
      ['sina o pana e kili anu telo', 'o pana e telo anu kili'],
      ['mi en sina li sama ala', 'mi en sina li ante'],
      ['mi wile e lape taso waso li mu', 'mi wile lape taso waso li mu'],
      ['mi wile e moku taso moku li weka', 'mi wile moku taso moku li weka'],
      ['pipi li lili taso pipi li wawa', 'pipi li lili taso ona li wawa'],
    ]) expect(sentenceSaid(said, s), said).toBe(said);
    expect(sentenceSaid('pipi li lili taso jan li wawa', 'pipi li lili taso ona li wawa')).toBeNull();
    expect(gapAlso({ q: 'pipi li lili taso _ li wawa', a: 'ona' })).toEqual(['pipi']);
    expect(sentenceSaid('tenpo pini la mi moku', 'tenpo kama la mi moku')).toBeNull();
    expect(sentenceSaid('mi en sina li ante', 'mi en sina li sama')).toBeNull();
    expect(sentenceSaid('tenpo suno la jan pali', 'tenpo suno la mi pali')).toBeNull();
  });
  it('keeps new words off pictures that show them too', () => {
    for (const [a, b] of [['tenpo', 'awen'], ['taso', 'kalama'], ['ante', 'anu'], ['anu', 'seme']]) expect(pickClash(a, b), a).toBe(true);
    expect(pickClash('sama', 'ante')).toBe(false);
  });
  it('never sets part of a sentence against the whole', () => {
    expect(alsoTrue('mi pali', 'tenpo suno la mi pali')).toBe(true);
    expect(alsoTrue('mi wile moku', 'mi wile moku taso moku li weka')).toBe(true);
    expect(alsoTrue('waso li mu', 'mi wile lape taso waso li mu')).toBe(true);
    expect(alsoTrue('mi jo e kili', 'mi jo e kili wan taso')).toBe(true);
    expect(alsoTrue('tenpo suno la mi pali', 'tenpo pimeja la mi lape')).toBe(false);
  });
});

describe('pi, pu and the stories', () => {
  it('come last', () => {
    expect(ORDER.indexOf('pi')).toBeGreaterThan(ORDER.indexOf('taso'));
    expect(['pi', 'pu', 'toki-soweli', 'toki-jan'].flatMap((id) => lesson(id).n ?? [])).toEqual(['pi', 'pu']);
  });
  it('pi changes what a sentence says', () => {
    for (const [a, b] of lesson('pi').pr!.pi) {
      expect(alsoTrue(`ni li ${a}`, `ni li ${b}`), a).toBe(false);
      expect(alsoTrue(`ni li ${b}`, `ni li ${a}`), b).toBe(false);
      expect(sentenceSaid(`ni li ${a}`, `ni li ${b}`), a).toBeNull();
      expect(sentenceSaid(`ni li ${b}`, `ni li ${a}`), b).toBeNull();
      expect(sentenceSaid(b, `ni li ${b}`)).toBe(b);
    }
    // A big box of fruit, either way round, but not with pi.
    expect(sentenceSaid('ni li poki suli kili', 'ni li poki kili suli')).toBe('ni li poki suli kili');
    expect(sentenceSaid('ni li poki pi suli kili', 'ni li poki pi kili suli')).toBeNull();
  });
  // Code review, 2026-12-23: with two new words, the unit's learn lesson was skipped and one miss failed its test.
  it('the last unit has its learn lesson, and a test one miss can pass', () => {
    const p = emptyProgress();
    const now = PATH_LEARN_SINCE + DAY;
    for (const unit of PATH_UNITS.filter((j) => j < 17)) applyEvent(p, { type: 'unitPassed', t: now, unit, stars: {} });
    for (let g = 0; g < 9 && currentLesson(p) !== 'learn-17'; g++) play(new LessonRun(lesson(currentLesson(p)!), p, seeded(g), now), p, () => true, now);
    expect(currentLesson(p)).toBe('learn-17');
    const { steps } = buildSteps(lesson('test-17'), p, seeded(1), now);
    expect(steps.length).toBeGreaterThanOrEqual(5);
  });
  it('another scene of the story that fits too is never a wrong choice', () => {
    expect(alsoTrue('tenpo suno la soweli li wile moku', 'soweli li wile e kala taso poki li suli')).toBe(true);
    for (let n = 1; n < 30; n++)
      for (const id of ['toki-soweli', 'toki-jan'])
        for (const st of buildSteps(lesson(id), emptyProgress(), seeded(n), T0).steps)
          if (st.t === 'pickS') {
            expect(st.o.length).toBeGreaterThanOrEqual(3);
            for (const x of st.o) if (x !== st.s) expect(alsoTrue(st.s, x), `${x} for ${st.s}`).toBe(false);
          }
  });
  it('the two people of the story can be called jan tu', () => {
    expect(sentenceSaid('jan tu li pilin pona lon tenpo suno', 'tenpo suno la ona li pilin pona')).not.toBeNull();
    expect(sentenceSaid('jan tu li wile lape taso tomo li weka', 'ona li wile lape taso tomo li weka')).not.toBeNull();
    expect(gapAlso({ q: 'tenpo suno la _ li pilin pona', a: 'ona' })).toContain('jan tu');
  });
  it('a story is shown in order, all of it, before it is asked', () => {
    for (const id of ['toki-soweli', 'toki-jan']) {
      const { steps } = buildSteps(lesson(id), emptyProgress(), seeded(3), T0);
      expect(steps.slice(0, 4)).toEqual(lesson(id).s!.map((s) => ({ t: 'see', s })));
      expect(steps.slice(4).every(isQuestion)).toBe(true);
      expect(steps.slice(4).length).toBeGreaterThanOrEqual(8);
      for (const s of lesson(id).s!) expect(sceneOf(s)[0].whole).toBe(s);
    }
  });
});

// The check of the whole app Joe asked for, 2026-12-23.
describe('the check of every sentence', () => {
  it('a wrong choice that also fits the picture is never offered', () => {
    for (const [s, shown] of [
      ['soweli li lon tomo', 'soweli li awen lon tomo'], // staying at home is being there
      ['telo li lete', 'mi wile e telo lete'], // cold water is water that's cold
      ['soweli li lukin e kala', 'soweli li lukin e poki pi kala lili'], // a tank of fish
      ['kasi li lon ma', 'jan tu li lon ma pi kasi mute'],
    ])
      expect(alsoTrue(s, shown), `${s} for ${shown}`).toBe(true);
    expect(alsoTrue('telo li pona', 'telo seli li pona')).toBe(false);
    expect(alsoTrue('telo li lete', 'telo seli li pona')).toBe(false);
  });
  it('beside goes both ways round', () => {
    expect(sentenceSaid('sina lon poka mi', 'mi lon poka sina')).toBe('sina lon poka mi');
    expect(sentenceSaid('tomo li lon poka waso', 'waso li lon poka tomo')).toBe('tomo li lon poka waso');
    // Only beside: in and on don't.
    expect(sentenceSaid('tomo li lon insa soweli', 'soweli li lon insa tomo')).toBeNull();
  });
  it('a sentence whose word needs one drawing always gets it', () => {
    const taught = new Set(ORDER.flatMap((id) => lesson(id).s ?? []));
    for (const [s, words] of Object.entries(SHOWN_AS)) {
      expect(taught, s).toContain(s);
      for (const w of Object.keys(words)) expect(s.split(' '), s).toContain(w);
    }
    expect(sceneOf('kili li jo e selo')[0]).toEqual({ k: 'kili', d: 'orange' });
  });
});

describe('every word on the list', () => {
  // The 120 words of the first toki pona book, but for unpa (Joe, 2026-12-23: "120, no sex").
  const BOOK = `a akesi ala alasa ale anpa ante anu awen e en esun ijo ike ilo insa jaki jan jelo jo kala kalama kama kasi ken
    kepeken kili kiwen ko kon kule kulupu kute la lape laso lawa len lete li lili linja lipu loje lon luka lukin lupa ma
    mama mani meli mi mije moku moli monsi mu mun musi mute nanpa nasa nasin nena ni nimi noka o olin ona open pakala pali
    palisa pan pana pi pilin pimeja pini pipi poka poki pona pu sama seli selo seme sewi sijelo sike sin sina sinpin sitelen
    sona soweli suli suno supa suwi tan taso tawa telo tenpo toki tomo tu unpa uta utala walo wan waso wawa weka wile`.split(/\s+/);
  it('is taught by a lesson on the path, except unpa', () => {
    expect(new Set(BOOK).size).toBe(120);
    const taught = new Set(ORDER.map((id) => lesson(id)).flatMap((l) => [...(l.w ?? []), ...(l.n ?? []), ...(l.p ? [l.p] : [])]));
    expect(BOOK.filter((w) => !taught.has(w))).toEqual(['unpa']);
  });
});

// Joe, 2026-12-28: "with kasi li laso if i do kili li laso it will count that as against kasi". It counted against no word.
// Joe, 2026-12-29, of soweli typed for a bird: "could we do a purple thing [...] is a waso a type of soweli".
describe('soweli for another animal is purple', () => {
  const all = () => replay(ORDER.map((lesson): ProgressEvent => ({ type: 'lessonDone', t: 1, lesson, stars: 3 })));
  const answer = (st: Step, v: string) => {
    const r = new LessonRun(lesson('ni-seme'), all(), seeded(3), T0);
    r.steps = [st];
    if (st.t === 'build') v.split(' ').forEach((w) => r.placeTile(st.tiles.indexOf(w)));
    return { r, ev: r.answer('chk', v, T0)[0] };
  };
  const word = (a: string, q = '_'): Step => ({ t: 'type', a, q }) as Step;

  it('typed or built, whole or alone, showing the better word', () => {
    for (const [st, v, txt] of [
      [{ t: 'typeS', s: 'ni li waso' }, 'ni li soweli', 'ni li waso'],
      [{ t: 'typeS', s: 'jan li lukin e waso' }, 'jan li lukin e soweli', 'jan li lukin e waso'],
      [{ t: 'build', s: 'ni li waso', tiles: ['soweli', 'li', 'ni', 'waso'] }, 'ni li soweli', 'ni li waso'],
      [word('waso'), 'soweli', 'waso'],
      [word('waso'), 'ni li soweli', 'waso'],
      [word('waso', '_ li lape'), 'soweli', 'waso li lape'],
      // The same for the other kinds with a word of their own.
      [{ t: 'typeS', s: 'soweli li lukin e kala' }, 'soweli li lukin e soweli', 'soweli li lukin e kala'],
      [word('pipi'), 'soweli', 'pipi'],
      [word('akesi'), 'soweli', 'akesi'],
    ] as [Step, string, string][]) {
      const { r, ev } = answer(st, v);
      expect(r.fb, `${v} for ${txt}`).toMatchObject({ ok: null, near: true, txt, v });
      expect(ev).toMatchObject({ ok: null });
    }
  });
  it('is still a miss of waso, so its picture comes next and then the question again', () => {
    const { r, ev } = answer({ t: 'typeS', s: 'ni li waso' }, 'ni li soweli');
    expect(ev).toMatchObject({ swap: 'waso' });
    expect(r.steps[1]).toMatchObject({ t: 'pick', k: 'waso' });
    expect(r.steps.slice(2)).toContainEqual(expect.objectContaining({ t: 'typeS', s: 'ni li waso', re: true }));
  });
  // Code review: "jax" is a slip in "jan li moku", which is as true as "mi moku", so mi wasn't missed.
  it('a slip of one letter is never a swapped word', () => {
    const { r, ev } = answer({ t: 'typeS', s: 'mi moku' }, 'jax li moku');
    expect(r.fb).toMatchObject({ near: true });
    expect(ev).not.toHaveProperty('swap');
  });
  // No bird is drawn black or white in a sentence, now the penguin and chicken are out.
  it('a colour no bird is drawn in is wrong', () => {
    for (const c of ['walo', 'pimeja']) expect(sentenceSaid(`waso ${c} li lape`, 'waso li lape'), c).toBeNull();
    expect(sentenceSaid('waso laso li lape', 'waso li lape')).toBe('waso laso li lape');
  });
  it('only that way round, and only if the rest is right', () => {
    for (const [st, v] of [
      [{ t: 'typeS', s: 'ni li soweli' }, 'ni li waso'],
      [word('soweli'), 'waso'],
      [word('kili'), 'soweli'],
      [{ t: 'typeS', s: 'jan li lukin e waso' }, 'mi li lukin e soweli'],
      [{ t: 'typeS', s: 'ni li waso' }, 'li ni soweli'],
    ] as [Step, string][]) {
      const { r } = answer(st, v);
      expect(r.fb, v).toMatchObject({ ok: false });
      expect(r.fb!.near, v).toBeUndefined();
    }
  });
});

describe('one word swapped for another', () => {
  const S = 'kasi li laso';
  const all = () => replay(ORDER.map((lesson): ProgressEvent => ({ type: 'lessonDone', t: 1, lesson, stars: 3 })));
  const run = (steps: Step[], id = 'li') => {
    const r = new LessonRun(lesson(id), all(), seeded(3), T0);
    r.steps = steps;
    return r;
  };
  const build: Step = { t: 'build', s: S, tiles: ['kili', 'laso', 'li', 'kasi'] };
  const place = (r: LessonRun, words: string[]) => words.forEach((w) => r.placeTile((r.step as { tiles: string[] }).tiles.indexOf(w)));

  it('is found only when nothing else is wrong', () => {
    expect(swappedWord('kili li laso', S)).toBe('kasi');
    expect(swappedWord('kasi li loje', S)).toBe('laso');
    expect(swappedWord('kili li loje', S)).toBeNull();
    expect(swappedWord('laso li kasi', S)).toBeNull();
    expect(swappedWord('kasi laso', S)).toBeNull();
    // A particle isn't a word to practise.
    expect(swappedWord('kasi e laso', S)).toBeNull();
    for (const [v, s] of [['mi lape', 'o lape'], ['mi e sina li moku', 'mi en sina li moku'], ['tenpo suno li mi pali', 'tenpo suno la mi pali'], ['ni li poki e kili suli', 'ni li poki pi kili suli']])
      expect(swappedWord(v, s), v).toBeNull();
    // mi and sina take no li: swapped with the li is still one swap, and a li left out isn't one.
    expect(swappedWord('ona li jo e soweli', 'mi jo e soweli')).toBe('mi');
    expect(swappedWord('soweli li moku', 'mi moku')).toBe('mi');
    expect(swappedWord('mi lape', 'sina lape')).toBe('sina');
    expect(swappedWord('mi moku', 'soweli li moku')).toBe('soweli');
    expect(swappedWord('tenpo suno la ona li pali', 'tenpo suno la mi pali')).toBe('mi');
    expect(swappedWord('jan jo e soweli', 'mi jo e soweli')).toBeNull();
    expect(swappedWord('jan lape', 'sina lape')).toBeNull();
    expect(swappedWord('mi wile lape anu waso li mu', 'mi wile lape taso waso li mu')).toBe('taso');
    for (const [v, s] of [['soweli moku', 'mi moku'], ['kasi lape', 'sina lape'], ['mi li moku', 'soweli li moku'], ['tenpo suno la soweli pali', 'tenpo suno la mi pali']])
      expect(swappedWord(v, s), v).toBeNull();
    expect(swappedWord('jan o pana e kili', 'sina o pana e kili')).toBeNull();
    expect(swappedWord('waso o pana e kili', 'sina o pana e kili')).toBe('sina');
    // Beside another true sentence: the food is good, for an apple.
    expect(swappedWord('moku li ike', 'kili li pona')).toBe('pona');
    expect(swappedWord('telo li pona', 'kili li pona')).toBe('kili');
    // Never a word that was given, or only misspelled (code review).
    expect(swappedWord('jan li moku e kili', 'jan li moku')).toBeNull();
    expect(swappedWord('mo lukin e sina', 'mi lukin e sina')).toBeNull();
    expect(swappedWord('ona li lukin e sina', 'mi lukin e sina')).toBe('mi');
    // One colour or number for another is a swap like any other.
    for (const [v, s, k] of [['mi lukin e waso loje', 'mi lukin e waso laso', 'laso'], ['soweli loje li lape', 'soweli pimeja li lape', 'pimeja'], ['waso wan li lape', 'waso tu li lape', 'tu'], ['mi jo e lipu wan', 'mi jo e lipu mute', 'mute']])
      expect(swappedWord(v, s), v).toBe(k);
    // Nor when a word is left out, or it's true of the picture too, in any sentence of the course.
    expect(swappedWord('tenpo la mi pali', 'tenpo suno la mi pali')).toBeNull();
    expect(swappedWord('kili li loje', 'kili li pona')).toBeNull();
    const all = [...new Set([...LESSONS.values()].flatMap((l) => l.s ?? []))];
    const wrong = all.flatMap((s) => {
      const w = s.split(' ');
      return w.filter((_, i) => swappedWord(w.filter((_, j) => j !== i).join(' '), s)).map((k) => `${s} without ${k}`);
    });
    expect(wrong).toEqual([]);
    // And any word put in place of another counts against that one, or none: never against a different word.
    const other = all.flatMap((s) => {
      const w = s.split(' ');
      return w.flatMap((k, i) => ['kili', 'mi', 'lape', 'laso', 'tu', 'xxxxxx'].filter((x) => {
        const b = x === k ? null : swappedWord(w.map((y, j) => (j === i ? x : y)).join(' '), s);
        return b && b !== k;
      }).map((x) => `${x} for ${k} in ${s}`));
    });
    expect(other).toEqual([]);
  });
  it('counts against the right word, typed or built, and not against the one given', () => {
    const typed = run([{ t: 'typeS', s: S }]);
    const built = run([build]);
    place(built, ['kili', 'li', 'laso']);
    for (const ev of [typed.answer('chk', 'kili li laso', T0), built.answer('chk', '', T0)]) {
      expect(ev[0]).toMatchObject({ ok: false, word: null, swap: 'kasi' });
      expect(isProgressEvent(ev[0])).toBe(true);
      const p = replay([{ type: 'answer', t: T0 - DAY, lesson: 'li', step: 'type', word: 'kasi', ok: true, typed: true, expected: 'kasi', given: 'kasi' }, ...ev]);
      expect(p.words.kasi).toMatchObject({ r: 1, w: 1, ty: 0 });
      expect(Object.keys(p.words)).toEqual(['kasi']);
    }
  });
  it('asks its picture next, then the sentence again, and practises that word', () => {
    for (const first of [{ t: 'typeS', s: S } as Step, build]) {
      const r = run([first, typeStep('jan'), typeStep('telo'), typeStep('moku')]);
      if (first.t === 'build') place(r, ['kili', 'li', 'laso']);
      const before = r.progress;
      r.answer('chk', 'kili li laso', T0);
      // The bar stays where it is (pitfall 133).
      expect(r.progress).toBe(before);
      expect(r.steps[1]).toMatchObject({ t: 'pick', k: 'kasi' });
      expect(r.steps.slice(2).filter((x) => x.t === first.t && 's' in x && x.s === S)).toHaveLength(1);
      expect(r.missed).toEqual(['kasi', S]);
      expect(r.seen).toContain('kasi');
      for (let n = 1; n < 10; n++) {
        const types = buildSteps(practiceOf(r.missed), all(), seeded(n), T0).steps.filter((x) => x.t === 'type');
        expect(types).toEqual([expect.objectContaining({ a: 'kasi' })]);
      }
    }
  });
  it('is not counted for a word never met, which reviews must not ask (pitfall 12)', () => {
    const unit = UNITS.findIndex((u) => u.ls.some((id) => lesson(id).w?.includes('kasi') && !lesson(id).mix));
    const swap: ProgressEvent = { type: 'answer', t: T0, lesson: testOf(unit)!, step: 'typeS', word: null, ok: false, typed: true, expected: S, given: 'kili li laso', swap: 'kasi' };
    const placed = replay([swap, { type: 'unitPassed', t: T0, unit, stars: {}, ls: [...UNITS[unit].ls] }]);
    expect(placed.words.kasi).toBeUndefined();
    expect(knownWords(placed)).not.toContain('kasi');
    // Shown its card, though never asked it: that counts.
    expect(applyEvent(all(), swap).words.kasi).toMatchObject({ w: 1 });
  });
  it('is not asked its picture twice in a row at the end of its practice', () => {
    for (let n = 1; n < 20; n++) {
      const r = new LessonRun(practiceOf(['kasi', S]), all(), seeded(n), T0);
      r.steps = [{ t: 'typeS', s: S }];
      r.answer('chk', 'kili li laso', T0);
      expect(r.steps.slice(1).map((x) => (x.t === 'pick' ? x.k : x.t))).toEqual(['kasi', expect.not.stringMatching(/^(kasi|typeS)$/), 'typeS']);
    }
  });
  it('is one wrong answer in a test, which then practises the word', () => {
    const r = new LessonRun(lesson(testOf(PATH_UNITS[4])!), all(), seeded(3), T0);
    r.steps = [typeStep('kasi'), { t: 'typeS', s: S }];
    r.answer('chk', 'kasi', T0);
    r.next();
    expect(r.answer('chk', 'kili li laso', T0)[0]).toMatchObject({ swap: 'kasi' });
    expect([r.sc, r.tot, r.steps.length]).toEqual([1, 2, 2]);
    expect(new Set(r.missed)).toEqual(new Set(['kasi', S]));
    // The word's own lesson doesn't get three stars from it.
    const unit = UNITS.findIndex((u) => u.ls.some((id) => lesson(id).w?.includes('kasi') && !lesson(id).mix));
    const id = UNITS[unit].ls.find((l) => lesson(l).w?.includes('kasi'))!;
    expect(unitStars(unit, lesson(id).w!, [S])[id]).toBe(3);
    expect(unitStars(unit, lesson(id).w!, [S], ['kasi'])[id]).toBeLessThan(3);
  });
  it('is never read into ?, letter hints or a slip of one letter', () => {
    const idk = run([{ t: 'typeS', s: S }]);
    expect(idk.answer('idk', 'kili li laso', T0)[0]).not.toHaveProperty('swap');
    const hinted = run([{ t: 'typeS', s: S }]);
    hinted.hintLetter('');
    const [ev] = hinted.answer('chk', 'kili li laso', T0);
    expect(ev).toMatchObject({ ok: false });
    expect(ev).not.toHaveProperty('swap');
    const near = run([{ t: 'typeS', s: 'mun li suli' }]);
    expect(near.answer('chk', 'mum li suli', T0)[0]).not.toHaveProperty('swap');
    expect(near.fb!.near).toBe(true);
  });
  it('leaves a word already given up on alone', () => {
    const r = run([typeStep('kasi'), typeStep('kasi'), typeStep('kasi')]);
    for (let g = 0; g < 12 && !r.finished; g++) {
      if (r.step!.t === 'pick') r.answer('opt', (r.step as { k: string }).k, T0);
      else r.answer('chk', r.step!.t === 'type' && (r.step as { a: string }).a === 'kasi' ? 'tomo' : 'jan', T0);
      r.next();
    }
    expect(r.gaveUp).toBe(true);
    r.steps.push({ t: 'typeS', s: S }, typeStep('jan'));
    r.answer('chk', 'kili li laso', T0);
    expect(r.fb!.ok).toBe(false);
    expect(r.steps.slice(r.i + 1).some((x) => x.t === 'pick' && x.k === 'kasi')).toBe(false);
  });
});

// Joe, 2026-12-29: "just add this, I think its going to be useful. we just need to be careful not to have lessons be too long".
describe('listening questions', () => {
  const ears = (steps: Step[]) => steps.filter((s) => 'ear' in s && s.ear);
  const only = (st: Step, id = 'li') => {
    const run = new LessonRun(lesson(id), emptyProgress(), seeded(2), T0);
    run.steps = [st];
    return run;
  };

  /** Works through the path up to `id` (all of it without one), a day between every few lessons, all right. */
  const walk = (id?: string, each: (id: string, p: Progress, now: number) => void = () => {}, seed = 4) => {
    const p = emptyProgress();
    let now = T0;
    for (const [n, x] of ORDER.entries()) {
      if (x === id) break;
      each(x, p, now);
      const run = new LessonRun(lesson(x), p, seeded(seed + n), now);
      play(run, p, allRight, now);
      if (n % 4 === 3) now += 864e5;
    }
    return { p, now };
  };
  /** Whether every word in it that has a picture has been typed right twice in a row and hasn't faded. */
  const wellKnown = (s: string, p: Progress, now: number) => s.split(' ').every((w) => !PICTURED.has(w) || (mastered(p.words[w], now) && !needsPicture(p.words[w], now)));

  // Joe, 2026-12-29: "Listening sentences should probably only be once you know all the words well right? And listening
  // for single words is probably too easy".
  it('are whole sentences whose words are all known well, in place of other questions, never adding any', () => {
    let longer = 0;
    for (const seed of [1, 2, 3]) {
      const n = { lessons: 0, reviews: 0, withThem: 0, picked: 0, typed: 0, longer: 0 };
      walk(undefined, (id, p, now) => {
        const L = lesson(id);
        const plain = buildSteps(L, p, seeded(seed), now, false, false, false).steps;
        const { steps } = buildSteps(L, p, seeded(seed), now);
        const e = ears(steps);
        expect(steps.length, id).toBe(plain.length);
        expect(ears(plain), id).toEqual([]);
        expect(e.length, id).toBeLessThanOrEqual(EAR_MAX);
        if (L.chk) expect(e, id).toEqual([]);
        const said = e.map((s) => {
          if (s.t !== 'pickS' && s.t !== 'typeS') throw new Error(`${id}: ${s.t} by ear`);
          // "The point should be a longer sentence": "pona a" was too easy (Joe, 2026-12-30).
          const len = s.s.split(' ').length;
          expect(len, s.s).toBeGreaterThanOrEqual(EAR_MIN);
          if (s.t === 'typeS') expect(len, s.s).toBeLessThanOrEqual(EAR_TYPE);
          if (len > EAR_MIN) n.longer++;
          expect(wellKnown(s.s, p, now), `${id}: ${s.s}`).toBe(true);
          if (s.t === 'pickS') {
            // No one word gives it away (Joe, 2026-12-31): two wrong pictures, each with a different word changed, to one
            // from earlier on the path.
            expect(s.o).toHaveLength(3);
            expect(s.o).toContain(s.s);
            const near = s.o.filter((x) => x !== s.s).map((x) => nearMisses(s.s).find((y) => y.s === x)!);
            expect(new Set(near.map((x) => x.at)).size, s.o.join(' / ')).toBe(2);
            for (const x of near) expect(wordsUpTo(p, id).has(x.w), `${id}: ${x.s}`).toBe(true);
          }
          n[s.t === 'pickS' ? 'picked' : 'typed']++;
          return s.s;
        });
        expect(new Set(said).size, id).toBe(said.length);
        if (L.mix) {
          n.reviews++;
          if (e.length) n.withThem++;
          // What made room was a word that's neither shaky nor faded.
          const words = (ss: Step[]) => ss.flatMap((s) => (s.t === 'pick' ? [s.k] : s.t === 'type' ? [s.a] : []));
          for (const w of words(plain)) if (!words(steps).includes(w)) expect(familiar(p.words[w], now), `${id}: ${w}`).toBe(true);
        } else n.lessons += e.length;
      });
      // Few in lessons with new words, and in nearly every review.
      expect(n.withThem).toBeGreaterThan(n.reviews * 0.75);
      expect(n.lessons).toBeLessThan(20);
      expect(Math.min(n.picked, n.typed)).toBeGreaterThan(15);
      longer += n.longer;
    }
    // (Together: one walk alone has from 4 to 13, by luck.)
    expect(longer).toBeGreaterThan(15);
  });
  it('no one word of a sentence gives its picture away (Joe, 2026-12-31)', () => {
    const all = [...new Set([...LESSONS.values()].flatMap((l) => l.s ?? []))];
    for (const s of all)
      for (const x of nearMisses(s)) {
        const [a, b] = [s, x.s].map((y) => y.split(' ').filter((w) => w !== 'li'));
        // One word is another one, and only li may come or go with it (mi and sina take none).
        expect(a.length, x.s).toBe(b.length);
        expect(a.filter((w, i) => w !== b[i]), `${s} / ${x.s}`).toEqual([s.split(' ')[x.at]]);
        expect(alsoTrue(s, x.s), `${s} / ${x.s}`).toBe(false);
        expect(/^(mi|sina) li /.test(x.s), x.s).toBe(false);
      }
    const said = (s: string) => nearMisses(s).map((x) => x.s);
    expect(said('jan li moku e kili')).toEqual(expect.arrayContaining(['soweli li moku e kili', 'jan li jo e kili', 'jan li moku e pan']));
    // Someone eating a fruit has it, so that isn't wrong for having one (code review).
    expect(said('ona li jo e kili')).not.toContain('ona li moku e kili');
    expect(said('mi lukin e waso laso')).toEqual(expect.arrayContaining(['soweli li lukin e waso laso', 'mi lukin e kili laso']));
    expect(said('soweli li lukin e kala')).toContain('mi lukin e kala');
    // Drinking is only drawn in the animal's own colour.
    expect(said('waso pimeja li moku e kili')).not.toContain('waso pimeja li moku e telo');
    // Drawn as one scene, it would stand out beside rows.
    expect(said('tenpo suno la mi pali')).toEqual([]);
  });
  // Joe, 2026-12-31, of "waso tu li lape" beside two pictures with nobody asleep: "some slack is fair" while words are
  // new, and closer pictures later, "for consistency".
  it('a sentence to read gets pictures as close, once its words are known well', () => {
    const { p, now } = walk();
    const S = 'waso tu li lape';
    const reads = (q: Progress, seed: number) => buildSteps(lesson('wan-tu'), q, seeded(seed), now, false, false, false).steps.flatMap((s) => (s.t === 'pickS' ? [s] : []));
    const near = (s: string) => nearMisses(s).map((x) => x.s);
    let n = 0;
    for (let i = 0; i < 20; i++)
      for (const st of reads(p, i)) {
        if (st.s !== S) continue;
        n++;
        expect(st.o).toHaveLength(3);
        for (const x of st.o) if (x !== S) expect(near(S), x).toContain(x);
      }
    expect(n).toBeGreaterThan(0);
    // New to these words, or after missing the sentence, any other sentence of the lesson does.
    const fresh = walk('wan-tu');
    const missed = { ...p, missedS: { ...p.missedS, [S]: 1 } };
    for (const q of [fresh.p, missed])
      for (let i = 0; i < 20; i++) for (const st of reads(q, i)) if (st.s === S) for (const x of st.o) expect(lesson('wan-tu').s).toContain(x);
    // Too few close ones: the most alike of its own lesson, never a story's scene beside rows (code review).
    const all = new Set([...LESSONS.values()].flatMap((l) => (l.s ?? []).flatMap((x) => x.split(' '))));
    const path = sentencesFrom(all);
    for (const x of path)
      for (let i = 0; i < 3; i++) {
        const o = closest(x, path, all, seeded(i));
        expect(o, x).toHaveLength(2);
        for (const y of o) {
          expect(alsoTrue(x, y), `${x} / ${y}`).toBe(false);
          expect(SCENED.has(y), `${x} / ${y}`).toBe(SCENED.has(x));
        }
      }
    // Nor with only its own lesson's sentences to choose from, some of which have one scene (code review).
    for (const id of ORDER) {
      const L = lesson(id);
      if (L.chk || L.mix) continue;
      const upto = wordsUpTo(emptyProgress(), id);
      for (const x of L.s ?? []) {
        const easy = L.s!.filter((y) => !alsoTrue(x, y)).length;
        expect(closest(x, L.s!, upto, seeded(1)).length, `${id}: ${x}`).toBeGreaterThanOrEqual(Math.min(2, easy));
      }
    }
    expect(lesson('ni-seme').s).toEqual(expect.arrayContaining(closest('ni li waso', path, all, seeded(1))));
  });
  it('are typed, not picked, once every word is known very well (Joe, 2026-12-31)', () => {
    const { p, now } = walk();
    const kinds = (ty: number, one = false) => {
      for (const o of Object.values(p.words)) Object.assign(o!, { ty, one, t: now });
      return Array.from({ length: 40 }, (_, i) => ears(buildSteps(lesson(MIX_ID), p, seeded(i), now).steps)).flat();
    };
    // Known well: one typed, one picked. Known very well: typed, but for those too long to type.
    expect(kinds(EAR_SURE - 1).filter((s) => s.t === 'pickS')).toHaveLength(40);
    const sure = kinds(EAR_SURE);
    expect(sure.length).toBeGreaterThan(70);
    // (Or of a kind never built on the way, which is never typed.)
    for (const s of sure) if (s.t === 'pickS') expect(s.s.split(' ').length > EAR_TYPE || !p.built.has(sentenceKind(s.s)), s.s).toBe(true);
    // Not if that was all in one sitting.
    expect(kinds(EAR_SURE, true).filter((s) => s.t === 'pickS')).toHaveLength(40);
    // A sentence typed by ear isn't built or typed again in the lesson, its answer just seen (code review).
    for (const ty of [EAR_SURE - 1, EAR_SURE]) {
      for (const o of Object.values(p.words)) Object.assign(o!, { ty, one: false });
      for (const id of ORDER)
        for (let i = 0; i < 5; i++) {
          const all = buildSteps(lesson(id), p, seeded(i), now).steps.flatMap((s) => (s.t === 'typeS' || s.t === 'build' ? [s.s] : []));
          if (!lesson(id).mix && !lesson(id).chk) expect(new Set(all).size, `${id}: ${all.join(' / ')}`).toBe(all.length);
        }
    }
  });
  it('favour longer sentences, but not the same few (code review)', () => {
    const { p, now } = walk();
    const picked: string[] = [];
    for (let i = 0; i < 200; i++) for (const s of ears(buildSteps(lesson(MIX_ID), p, seeded(i), now).steps)) if (s.t === 'pickS') picked.push(s.s);
    const len = (s: string) => s.split(' ').length;
    expect(picked.length).toBeGreaterThan(80);
    // Shorter ones still come up, and no sentence takes over.
    for (const n of [5, 6, 7]) expect(picked.some((s) => len(s) === n), `${n} words`).toBe(true);
    expect(Math.max(...[...new Set(picked)].map((s) => picked.filter((x) => x === s).length))).toBeLessThan(picked.length / 6);
  });
  it('are in shuffle and one unit\'s practice, never in practice of missed, weakest or faded words, and not once words have faded', () => {
    const { p, now } = walk('review-7');
    expect(ears(buildSteps(lesson(MIX_ID), p, seeded(1), now).steps)).toHaveLength(EAR_MAX);
    const own = buildSteps(lesson(unitPracticeId(4)), p, seeded(1), now).steps;
    for (const s of ears(own)) if ('s' in s) expect(UNITS[4].ls.some((id) => lesson(id).s?.includes(s.s)), s.s).toBe(true);
    for (const L of [practiceOf(['kili', 'moku', 'jan li moku', 'kili li pona']), lesson(WEAK_ID), lesson(DUE_ID)]) {
      const { steps } = buildSteps(L, p, seeded(1), now);
      expect(ears(steps)).toEqual([]);
    }
    expect(ears(buildSteps(lesson(MIX_ID), p, seeded(1), now + 60 * 864e5).steps)).toEqual([]);
    // Nor a sentence that was missed, until it's right again.
    for (const s of sentencesFrom(new Set(Object.keys(p.words).concat('li', 'e')))) p.missedS[s] = 1;
    expect(ears(buildSteps(lesson(MIX_ID), p, seeded(1), now).steps)).toEqual([]);
  });
  it('are left out while the app is muted, and turn into ordinary ones part way, the one on screen included', () => {
    const { p, now } = walk('review-7');
    const run = new LessonRun(lesson(MIX_ID), p, seeded(1), now);
    run.i = run.steps.findIndex((s) => 'ear' in s);
    const [st, n] = [run.step, run.steps.length];
    expect(st).toBeDefined();
    run.unhear();
    expect(ears(run.steps)).toEqual([]);
    expect(run.step).toBe(st);
    expect(run.steps).toHaveLength(n);
    applyEvent(p, { type: 'setting', t: now, key: 'mute', value: true });
    expect(ears(new LessonRun(lesson(MIX_ID), p, seeded(1), now).steps)).toEqual([]);
  });
  it('typed by ear, only what was said is right; one letter off is still close', () => {
    // From its picture, "moku li pona" is right for an apple. Heard, it isn't what was said.
    const st: Step = { t: 'typeS', s: 'kili li pona' };
    const seen = only({ ...st });
    seen.answer('chk', 'moku li pona', T0);
    expect(seen.fb!.ok).toBe(true);
    const heard = only({ ...st, ear: true });
    expect(heard.typedRight('moku li pona')).toBe(false);
    heard.answer('chk', 'moku li pona', T0);
    expect(heard.fb!.ok).toBe(false);
    const slip = only({ ...st, ear: true });
    slip.answer('chk', 'kilo li pona', T0);
    expect(slip.fb!.ok).toBe(true);
    // Nor is another word for its picture close, and the word missed is blamed.
    const bird = only({ t: 'typeS', s: 'waso li pona', ear: true });
    bird.answer('chk', 'soweli li pona', T0);
    expect(bird.fb!.ok).toBe(false);
    expect(only({ ...st, ear: true }).answer('chk', 'moku li pona', T0)[0]).toMatchObject({ swap: 'kili' });
    // ? carries on with what was said, not another true sentence.
    expect(only({ ...st, ear: true }).hintLetter('moku li po')).toBe('k');
  });
  it('a sentence missed by ear comes back from its picture; a word typed by ear in an older version still earns no credit', () => {
    const st: Step = { t: 'typeS', s: 'kili li pona', ear: true };
    const run = only({ ...st }, 'moku');
    expect(run.answer('chk', 'xx xx', T0)[0]).toMatchObject({ ear: true, ok: false });
    expect(run.steps.filter((s) => s.t === 'typeS')).toEqual([st, { t: 'typeS', s: 'kili li pona', re: true }]);
    const p = emptyProgress();
    const old = (ok: boolean): ProgressEvent => ({ type: 'answer', t: T0, lesson: 'moku', step: 'type', word: 'kili', ok, typed: true, expected: 'kili', given: 'x', ear: true });
    expect(isProgressEvent(old(true))).toBe(true);
    applyEvent(p, old(true));
    expect(p.words.kili).toBeUndefined();
    applyEvent(p, old(false));
    expect(p.words.kili).toMatchObject({ w: 1, ty: 0 });
  });
  it("a sentence typed by ear doesn't clear one missed from its picture", () => {
    const p = emptyProgress();
    const ev = (ok: boolean, ear?: true): ProgressEvent => ({ type: 'answer', t: T0, lesson: 'x', step: 'typeS', word: null, ok, typed: true, expected: 'jan li moku', given: 'x', ...(ear && { ear }) });
    applyEvent(p, ev(false));
    applyEvent(p, ev(true, true));
    applyEvent(p, ev(true, true));
    expect(p.missedS['jan li moku']).toBe(2);
    expect(p.built.size).toBe(0);
  });
});

// Joe, 2026-12-31: "I sometimes do a question on one format then the same question in another format is directly after.
// Makes it a bit too easy".
describe('the same thing is never asked twice in a row', () => {
  const pickS = (s: string): Step => ({ t: 'pickS', s, o: [s] });
  const pick = (k: string): Step => ({ t: 'pick', k, o: [k] });
  it('a word, a sentence, and a sentence with a gap for the word are the same thing in any form', () => {
    const gap = typeStep('kili', ['kili li pona']);
    expect(sameThing(pick('kili'), typeStep('kili'))).toBe(true);
    expect(sameThing(pick('kili'), gap)).toBe(true);
    expect(sameThing(pickS('kili li pona'), gap)).toBe(true);
    expect(sameThing(gap, typeStep('pona', ['kili li pona']))).toBe(true);
    expect(sameThing(pick('kili'), pickS('kili li pona'))).toBe(false);
    expect(sameThing(pickS('kili li suli'), gap)).toBe(false);
  });
  it('moves as little as it can, keeps the steps before, and keeps a picture before typing it', () => {
    const st = [pick('telo'), pick('jan'), pick('suno'), typeStep('suno'), typeStep('telo'), typeStep('jan')];
    const out = spread(st);
    expect(new Set(out)).toEqual(new Set(st));
    expect(out).toHaveLength(st.length);
    out.forEach((x, i) => i && expect(sameThing(out[i - 1], x)).toBe(false));
    for (const k of ['telo', 'jan', 'suno']) {
      const at = (t: string) => out.findIndex((x) => x.t === t && (x.t === 'pick' ? x.k : x.t === 'type' && x.a) === k);
      expect(at('pick')).toBeLessThan(at('type'));
    }
    expect(spread(st, 3).slice(0, 3)).toEqual(st.slice(0, 3));
    const fine = [pick('telo'), pick('jan'), pick('suno'), typeStep('telo'), typeStep('jan'), typeStep('suno')];
    expect(spread(fine)).toEqual(fine);
  });
  // Code review.
  it('giving up on a word leaves no other word twice in a row', () => {
    for (let n = 1; n < 20; n++) {
      const run = new LessonRun(lesson('nimi-open'), emptyProgress(), seeded(n), T0);
      const again = { ...typeStep('jan') };
      run.steps = [typeStep('jan'), typeStep('jan'), typeStep('jan'), pick('telo'), again, typeStep('telo')];
      for (let i = 0; i < 40 && !run.finished; i++) {
        const st = run.step!;
        if (st.t === 'pick') run.answer('opt', st.k, T0);
        else run.answer('chk', st.t === 'type' && st.a !== 'jan' ? st.a : 'zz', T0);
        if (run.fb?.over) run.steps.slice(run.i + 1).reduce((a, b) => (expect(sameThing(a, b)).toBe(false), b), st);
        run.next();
      }
      expect(run.gaveUp).toBe(true);
    }
  });
  it('a word swapped in a sentence still gets its picture straight after, whatever came before', () => {
    const p = replay(ORDER.map((id): ProgressEvent => ({ type: 'lessonDone', t: T0, lesson: id, stars: 3 })));
    for (const rest of [[], [typeStep('jan'), typeStep('telo'), typeStep('moku')]]) {
      const run = new LessonRun({ ...lesson(PRAC_ID), w: ['kasi'] }, p, seeded(3), T0);
      run.steps = [typeStep('kasi'), { t: 'typeS', s: 'kasi li laso' }, ...rest];
      run.answer('chk', 'kasi', T0);
      run.next();
      run.answer('chk', 'kili li laso', T0);
      expect(run.steps[2]).toMatchObject({ t: 'pick', k: 'kasi' });
    }
  });
  it('in a lesson, no sentence comes before typing a word that is in it', () => {
    let longer = 0;
    let all = 0;
    for (let n = 0; n < 4; n++) {
      const p = emptyProgress();
      for (const id of ORDER) {
        const L = lesson(id);
        if (!L.mix && !L.chk && !L.look) {
          const { steps } = new LessonRun(L, p, seeded(n), T0, -1, false, false);
          const said = new Set<string>();
          for (const x of steps) {
            if (x.t === 'type') expect(said.has(x.a) ? `${id}: ${x.a}` : '').toBe('');
            if (x.t === 'pickS' || x.t === 'build' || x.t === 'typeS') x.s.split(' ').forEach((w) => said.add(w));
          }
          all++;
          const more = steps.length - buildSteps(L, p, seeded(n), T0, false, false, false).steps.length;
          expect(more).toBeLessThanOrEqual(2);
          if (more) longer++;
        }
        applyEvent(p, { type: 'lessonDone', t: T0, lesson: id, stars: 3 });
      }
    }
    // An extra question is the exception.
    expect(longer / all).toBeLessThan(0.3);
  });
  it('an extra question is never the same as those beside it, even with nearly every word given up on', () => {
    for (let n = 0; n < 60; n++) {
      const run = new LessonRun(lesson('nimi-open'), emptyProgress(), seeded(n), T0);
      const rng = seeded(n + 100);
      let last: Step | null = null;
      for (let g = 0; !run.finished && g < 200; g++) {
        const st = run.step!;
        if (st.t === 'pick' || st.t === 'type') {
          if (last?.t === 'pick' && st.t === 'pick') expect(st.k).not.toBe(last.k);
          last = st;
          const a = st.t === 'pick' ? st.k : st.a;
          run.answer(rng() < 0.2 ? (st.t === 'pick' ? 'opt' : 'chk') : 'idk', a, T0);
        }
        run.next();
      }
    }
  });
  it('an extra question there from the start counts like any other', () => {
    const p = replay(ORDER.map((id): ProgressEvent => ({ type: 'lessonDone', t: T0, lesson: id, stars: 3 })));
    const run = new LessonRun(practiceOf(['kili li pona']), p, seeded(4), T0);
    const n = run.steps.length;
    run.next();
    expect(sameThing(run.step!, { t: 'typeS', s: 'kili li pona' })).toBe(false);
    run.answer('idk', '', T0);
    expect(run.nmiss).toBe(1);
    expect(run.steps.length).toBeGreaterThan(n);
  });
  /** Every lesson and round, by learners who get this share right. */
  const twice = (share: number, seed: number) => {
    const p = emptyProgress();
    const rng = seeded(seed + 50);
    let now = T0;
    let asked = 0;
    const out: string[] = [];
    const go = (L: ReturnType<typeof lesson>) => {
      const run = new LessonRun(L, p, seeded(seed), now);
      let prev: Step | null = null;
      while (!run.finished) {
        const st = run.step!;
        if (isQuestion(st)) {
          asked++;
          if (prev && sameThing(prev, st)) out.push(`${L.id}: ${JSON.stringify(prev)} then ${JSON.stringify(st)}`);
          prev = st;
          let ev: ProgressEvent[];
          if (rng() >= share) ev = run.answer('idk', '', now);
          else if (st.t === 'type' || st.t === 'me') ev = run.answer(st.t === 'me' ? 'opt' : 'chk', st.a, now);
          else if (st.t === 'pick') ev = run.answer('opt', st.k, now);
          else if (st.t === 'build') {
            st.s.split(' ').forEach((w) => run.placeTile(st.tiles.findIndex((x, j) => x === w && !run.arr.includes(j))));
            ev = run.answer('chk', '', now);
          } else ev = run.answer(st.t === 'pickS' ? 'opt' : 'chk', st.s, now);
          ev.forEach((e) => applyEvent(p, e));
        }
        run.next();
        if (asked > 20000) throw new Error('lesson never ends');
      }
      return run;
    };
    ORDER.forEach((id, i) => {
      const run = go(lesson(id));
      if (!p.done.has(id)) applyEvent(p, { type: 'lessonDone', t: now, lesson: id, stars: 3 });
      now += DAY / 3;
      if (run.missed.length) go(practiceOf(run.missed));
      if (i % 5 === 4) for (const x of [MIX_ID, WEAK_ID, DUE_ID]) go(lesson(x));
    });
    return { out, asked };
  };
  it.each([1, 0.8, 0.5])('in any lesson, recap, shuffle or practice, with this share of answers right: %d', (share) => {
    for (const seed of [3, 10, 17, 24]) {
      const { out, asked } = twice(share, seed);
      expect(out).toEqual([]);
      expect(asked).toBeGreaterThan(900);
    }
  });
});
