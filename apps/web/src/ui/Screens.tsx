import {
  ALL_WORDS,
  PATH_UNITS,
  PICTURED,
  PLACED,
  UNITS,
  UNLOCK_STARS,
  currentLesson,
  barPercent,
  canReview,
  isLocked,
  labelLearned,
  lesson,
  mastered,
  sceneOf,
  testOf,
} from '@toki/core';
import { Pic, Ppk, Scene, Svg100, Vg } from '../art/Art';
import { D, VAR } from '../art/pictures';
import { Bl, Icon, Lbl, PartBar, PinB, Spk, Stars, SysIcon, Tp } from './common';
import { useApp } from './context';
import { MemoryStorage } from '../storage/memory';
import { GO_SETTLE_MS, IDK_SETTLE_MS, useSettled } from './Lesson';

const Sun = () => (
  <div className="sun">
    <Pic k="suno" />
  </div>
);

/** Paper falling behind a unit just passed. Fixed places, so it's the same shower each time; none with reduced motion. */
const Confetti = () => (
  <div className="conf" aria-hidden="true">
    {Array.from({ length: 28 }, (_, i) => (
      <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 53) % 500}ms`, animationDuration: `${1300 + ((i * 71) % 700)}ms` }} />
    ))}
  </div>
);

const unitPic = (j: number) => lesson(UNITS[j].ls[0]).ic;

/**
 * Between two units of the placement quiz (Joe, 2026-12-24): the one just passed, all of them with how far the quiz
 * has got, and the way on. It's saved by now, so the app also opens here when the quiz was left part way. ✕ in a
 * question comes here too, on the first unit as well. It says in English what's saved, with the two ways on (Joe,
 * 2026-12-24: "I was just worried clicking it would make me lose my progress").
 */
export function Milestone() {
  const { ctl, act } = useApp();
  const settled = useSettled(GO_SETTLE_MS);
  const next = ctl.placeNext;
  const won = ctl.justPassed;
  // Counted by what was passed: a unit added to the course part way through the quiz wasn't.
  const got = (u: number) => u !== next && !!ctl.placeRes[u];
  const n = PLACED.filter(got).length;
  // Passed: that unit. Picking the quiz up again: the one it goes on with.
  const j = won ?? next;
  // Stopped part way through a unit: its answers last only while the app stays open.
  const part = !!ctl.run && !ctl.run.finished && ctl.run.place === next;
  const { store } = ctl;
  // Said here, as there's no way to Settings from this screen.
  const saved = store.notSaving
    ? `Your progress isn't being saved. ${
        store.saveError !== null
          ? 'The app keeps trying, so keep it open.'
          : store.storage instanceof MemoryStorage && store.storage.behind
            ? "Your saved progress couldn't be opened. Close the app fully and reopen it to try again."
            : 'What you do now is gone when you close the app.'
      }`
    : n > 0
      ? `The ${n === 1 ? 'unit' : `${n} units`} you've passed ${n === 1 ? 'is' : 'are'} saved.${part ? " If you close the app, you'll start this unit again." : ''}`
      : ctl.store.progress.started
        ? "You haven't passed a unit in this quiz yet. The rest of your progress is safe."
        : "Nothing is saved until you pass a unit. If you finish here, you'll start with the first lesson.";
  return (
    <>
      <div className={`hero mile${won === null ? '' : ' won'}`}>
        <Sun />
        {won !== null && <Confetti />}
        <div className={`mring${won === null ? ' cu' : ''}`}>
          <Pic k={unitPic(j)} />
          {won !== null && (
            <span className="ok">
              <Icon n="yes" />
            </span>
          )}
        </div>
        {won !== null && (
          <h2>
            <Lbl t="pona!" />
          </h2>
        )}
        <div className="mname">
          <Lbl t={UNITS[j].t} />
        </div>
        <div className="land" />
      </div>
      <div className="body cen">
        <div className="mcount">{`${n} / ${PLACED.length}`}</div>
        <p className="msaved" lang="en">
          {saved}
        </p>
        <div className="mgrid">
          {PLACED.map((u) => (
            <span key={u} className={got(u) ? `dn${u === won ? ' jp' : ''}` : u === next ? 'cu' : ''}>
              <Pic k={unitPic(u)} />
            </span>
          ))}
        </div>
      </div>
      <div className="act">
        {/* Carrying on is where the last answer's → was, so a stray tap there never finishes the quiz. */}
        <button className="btn gh" lang="en" onClick={() => settled() && act({ type: 'placeEnd' })}>
          Finish placement quiz here
        </button>
        <button className="btn" lang="en" onClick={() => settled() && act({ type: 'placeOn' })}>
          <Icon n="arrow" /> Carry on with the quiz
        </button>
      </div>
    </>
  );
}

/** Placement results: which units were passed. */
export function PlaceResults() {
  const { ctl, p, act } = useApp();
  // Finish was just tapped near the →: a second tap mustn't skip the results (pitfall 75).
  const settled = useSettled(GO_SETTLE_MS);
  const R = ctl.placeRes;
  // Every unit up to where you start has a row, so the numbers never jump (user experience test, 2026-12-22): one with
  // no test (the one that shows the buttons) counts as passed once a later one is, and one done some other time is too.
  const done = (j: number) => (UNITS[j].nt ? UNITS[j].ls.every((id) => p.done.has(id)) : p.cleared.has(testOf(j)!));
  const last = Math.max(...PATH_UNITS.map((x, i) => (R[x] ? i : -1)));
  // Where you start: the first unit after the last one passed that isn't done, or the one failed.
  let start = last + 1;
  while (start < PATH_UNITS.length && R[PATH_UNITS[start]] !== false && done(PATH_UNITS[start])) start++;
  const at = (j: number, k: number): 'g' | 'rd' | 'nx' | null => {
    if (j in R) return R[j] ? 'g' : 'rd';
    if (last < 0 || k > start) return null;
    if (k === start) return 'nx';
    return k > last || UNITS[j].nt || done(j) ? 'g' : null;
  };
  return (
    <>
      <div className="hero">
        <Sun />
        {/* Every unit passed. */}
        {PLACED.every((j) => R[j]) && <Confetti />}
        <h2>
          <Lbl t="pona!" />
        </h2>
        <div className="land" style={{ height: 40 }} />
      </div>
      <div className="body">
        {/* Number and picture as on the path; the name only once its words are learned (review, 2026-12-22). */}
        {PATH_UNITS.map((j, k) =>
          at(j, k) ? (
            <div key={j} className={`urow ${at(j, k)}`}>
              <Icon n={{ g: 'yes', rd: 'no', nx: 'play' }[at(j, k)!]} />
              <b className="un">{k + 1}</b>
              <Pic k={lesson(UNITS[j].ls[0]).ic} />
              <Lbl t={UNITS[j].t} />
              <Pic k={at(j, k) === 'rd' ? 'lock' : 'unlock'} />
            </div>
          ) : null,
        )}
      </div>
      <div className="act">
        <button className="btn" onClick={() => settled() && act({ type: 'path' })}>
          <Bl i="arrow" t="tawa" />
        </button>
      </div>
    </>
  );
}

/** The words a lesson teaches (the ? button on the path). */
export function Overview() {
  const { ctl, p, act } = useApp();
  const L = lesson(ctl.ov!);
  const ws = [...(L.w || L.n || []), ...(L.p ? [L.p] : [])];
  const part = ctl.partDone(L.id);
  return (
    <>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'path' })}>
          <SysIcon n="x" />
        </button>
        <h1>
          {/* Its name only once learned (review, 2026-12-22: "nimi open" showed in the starter unit). */}
          <Lbl t={L.t} />
        </h1>
      </div>
      <div className="body ovw">
        {/* The character's lesson has no new words: who it's about. */}
        {L.look === 'words' && (
          <div className="card mkq">
            <Pic k="mi" />
          </div>
        )}
        {ws.map((k) => (
          <div className="srow" key={k} data-row={k}>
            {VAR[k] ? (
              <Vg k={k} />
            ) : D[k] ? (
              <Pic k={k} />
            ) : (
              <span className="ppat">
                {k === 'e' ? (
                  <>
                    ▢ li ▢ <b>e</b> ▢
                  </>
                ) : (
                  <>
                    ▢ <b>{k}</b> ▢
                  </>
                )}
              </span>
            )}
            <div className="sw">
              <Tp t={k} />
            </div>
            <Spk t={k} />
            {/* Mark it as a word to work on (Joe, 2026-12-26). Not a particle: practice asks those in sentences. */}
            {k !== L.p && <PinB k={k} />}
          </div>
        ))}
        {/* A story has no new words: its scenes, with what they say. */}
        {L.story && (L.s ?? []).map((s) => (
          <div className="srow st" key={s}>
            <div className="card">
              <Scene items={sceneOf(s)} />
            </div>
            <div className="sw">
              <Tp t={s} />
            </div>
            <Spk t={s} />
          </div>
        ))}
      </div>
      {/* A way on from here (QA, 2026-12-18: the overview was a dead end): start the lesson, if it's open. */}
      {!isLocked(L.id, p) && (
        <div className="act">
          <button className="btn" aria-label="open" onClick={() => act({ type: 'les', id: L.id })}>
            {part === null ? (
              <Bl i="play" t="o open!" />
            ) : (
              <>
                <Icon n="play" />
                <PartBar n={part} />
              </>
            )}
          </button>
        </div>
      )}
    </>
  );
}

export function Stats() {
  const { p, act } = useApp();
  const now = Date.now();
  const nm = ALL_WORDS.filter((k) => mastered(p.words[k], now)).length;
  return (
    <>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'path' })}>
          <SysIcon n="x" />
        </button>
        <h1>
          <Lbl t="sona" />
        </h1>
        <span className="mst">
          <i className="mbar">
            <b style={{ width: `${(nm / ALL_WORDS.length) * 100}%` }} />
          </i>
          {`${nm} / ${ALL_WORDS.length}`}
        </span>
      </div>
      <div className="body">
        {/* Weakest first, then words not met yet (QA, 2026-12-18; pitfall 2). */}
        {[...ALL_WORDS]
          .sort((a, b) => (p.words[a] ? 0 : 1) - (p.words[b] ? 0 : 1) || barPercent(p.words[a], now) - barPercent(p.words[b], now))
          .map((k) => {
            const o = p.words[k];
            const m = mastered(o, now);
            return (
              <div className={`srow${o ? '' : ' nv'}`} key={k} data-row={k}>
                <Pic k={k} />
                <div className="sw">
                  <Tp t={k} />
                  <div className={`sb${m ? ' m' : ''}`}>
                    <i style={{ width: `${barPercent(o, now)}%` }} />
                  </div>
                </div>
                <div className="sc">
                  {o && (
                    <>
                      <span className="g">✓ {o.r}</span>
                      <span className="rd">✗ {o.w}</span>
                    </>
                  )}
                </div>
                <PinB k={k} />
              </div>
            );
          })}
      </div>
    </>
  );
}

const Chip = ({ w }: { w: string }) =>
  D[w] ? (
    <div className="chip">
      <Pic k={w} />
      <Tp t={w} />
    </div>
  ) : (
    <div className="chip st">
      {w.includes(' ') && (
        <div className="msc">
          <Scene items={sceneOf(w)} />
        </div>
      )}
      <Tp t={w} />
    </div>
  );

/**
 * The words asked, on a lesson's and a test's end screen: right ones first (Joe, 2026-12-21: wrong first read as
 * messed up), then the wrong ones with their 🎯 practise button inside that box (Joe, 2026-12-18: loose at the
 * bottom it was unclear). With any wrong, everything above them is small, so they're on screen (user experience
 * test, 2026-12-22). The button just sits under the words in its box: kept in view, it covered them (Joe, 2026-12-22).
 */
function Words({ good, bad, onPrac }: { good: string[]; bad: string[]; onPrac: () => void }) {
  const { p } = useApp();
  return (
    <>
      {good.length > 0 && (
        <div className={`grp g${bad.length ? ' sm' : ''}`}>
          <h4>
            <Icon n="yes" />
            <span className="n">{good.length}</span>
          </h4>
          <div className="chips">
            {good.map((w) => (
              <Chip key={w} w={w} />
            ))}
          </div>
        </div>
      )}
      {bad.length > 0 && (
        <div className="grp b">
          <h4>
            <Icon n="no" />
            <span className="n">{bad.length}</span>
          </h4>
          <div className="chips">
            {bad.map((w) => (
              <Chip key={w} w={w} />
            ))}
          </div>
          {/* Always offered, the starter unit included (Joe, 2026-12-18): it used to need the practice words known.
              The target, not ↻: beside "try the test again" two ↻ buttons looked the same (play-through, 2026-12-18). */}
          {bad.some((w) => PICTURED.has(w) || w.includes(' ')) && (
            <button className="btn prac grpb" onClick={onPrac}>
              <Bl i="tgt" t={canReview(p) ? 'o pali sin e nimi' : 'o lukin sin'} />
            </button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * An end screen's buttons take no taps for a moment. They come up right where the last answer's → was, so a double tap
 * there went straight on to the path, or started the lesson again, with the end screen never seen (2026-12-29).
 */
function useOnEnd() {
  const settled = useSettled(IDK_SETTLE_MS);
  return (f: () => void) => () => {
    if (settled()) f();
  };
}

/** End of a checkpoint: score against the 80% mark, right and wrong words. */
function TestDone() {
  const { run, act } = useApp();
  const on = useOnEnd();
  const r = run!;
  const ok = r.pass;
  const mw = r.missed;
  const gw = [...new Set(r.okw)].filter((w) => !mw.includes(w));
  const pct = Math.round((r.sc / r.tot) * 100);
  return (
    <>
      <div className={`hero${ok && !mw.length ? '' : ' mini'}`}>
        {ok && !mw.length && <Sun />}
        <div className={`res ${ok ? 'g' : 'rd'}`}>
          <span className="bdg">
            <Icon n={ok ? 'yes' : 'no'} />
          </span>
          <div className="lk">
            <Pic k={ok ? 'unlock' : 'lock'} />
          </div>
        </div>
        <div className="sbar">
          <i className={ok ? 'g' : 'rd'} style={{ width: `${pct}%` }} />
          <b />
        </div>
        <div className={`score ${ok ? 'g' : 'rd'}`}>{`${r.sc} / ${r.tot}`}</div>
      </div>
      <div className="body cen">
        <Words good={gw} bad={mw} onPrac={on(() => act({ type: 'tprac' }))} />
      </div>
      {/* Taking the test again is always offered with the yellow →, passed or not (Joe, 2026-12-21: a pass had no
          way back in). After a pass it's the small one beside →, as replay is on a lesson. After a fail it leads,
          full width above →: beside it, its two icons and "o lukin sin" squeezed into a wrapped column. */}
      <div className={`act${ok ? ' two' : ''}`}>
        <button className={`btn retk${ok ? ' gh' : ''}`} aria-label="again" onClick={on(() => act({ type: 'retake' }))}>
          <span className="rti">
            <Icon n="redo" />
            <Svg100 body={D.flag} />
          </span>
          {!ok && <Lbl t="o lukin sin" />}
        </button>
        <button className="btn" aria-label="next" onClick={on(() => act({ type: 'path' }))}>
          <Bl i="arrow" t="tawa" />
        </button>
      </div>
    </>
  );
}

/** End of a lesson: stars, then new words, or right and wrong words. */
export function Done() {
  const { p, run, act } = useApp();
  const on = useOnEnd();
  const r = run!;
  if (r.lesson.chk) return <TestDone />;
  const W = r.lesson.w || r.lesson.n || [];
  // Every word asked, the lesson's own first, then older ones mixed in (Joe, 2026-12-18: waso was left out).
  const all = [...W, ...r.seen.filter((w) => !W.includes(w))];
  // A missed sentence is listed as itself, not as every word in it: three slips in the e lesson listed all seven
  // words as wrong (user experience test, 2026-12-22), and a sentence missed in the li lesson wasn't listed at all.
  const bad = [...all.filter((w) => r.badOwn.has(w)), ...r.badS];
  const good = all.filter((w) => !r.badOwn.has(w) && (r.right.has(w) || !r.bad.has(w)));
  // Practice of missed sentences lists the ones now right too.
  if (r.lesson.prac) good.push(...r.okS.filter((s) => !r.badS.includes(s)));
  // A course lesson with too few stars to open the next one: offer it again, and say why.
  // No stars at all if something was given up on (Joe, 2026-12-25).
  const rated = !r.lesson.prac && r.asked;
  const low = rated && r.stars < UNLOCK_STARS && currentLesson(p) === r.id;
  // The shuffle, weakest-words and one-unit rounds can go again straight away, with fresh words.
  const again = low || [1, 2, 6].includes(r.lesson.mix ?? 0);
  const rl = low ? 'o lukin sin' : again ? 'o pali sin' : '';
  return (
    <>
      {/* With words to go over, the smile and stars are one short row, so those words are on screen (Joe, 2026-12-22). */}
      <div className={`hero${bad.length ? ' mini' : ''}`}>
        {!bad.length && <Sun />}
        <h2>
          <Lbl t="pona!" />
        </h2>
        {rated && (
          <div className="strs big">
            <Stars n={r.stars} />
          </div>
        )}
        {low && (
          <div className="need strs" aria-label="two stars to open the next lesson">
            <Stars n={UNLOCK_STARS} />
            <Icon n="arrow" />
            <span className="nl">
              <Svg100 body={D.unlock} />
            </span>
          </div>
        )}
        <div className="land">
          <div className="it" style={{ width: '34cqw' }}>
            <Pic k="pona" />
          </div>
        </div>
      </div>
      <div className="body cen">
        {!r.asked && W.length > 0 && (
          <>
            <span className="tag">
              <Icon n="star" />
              <Lbl t="nimi sin" />
            </span>
            <div className="chips" style={{ width: '100%', marginTop: 12 }}>
              {W.map((w) => (
                <div className="chip" key={w}>
                  <Ppk k={w} />
                  <Tp t={w} />
                  <Spk t={w} />
                </div>
              ))}
            </div>
          </>
        )}
        {/* Not W: the e lesson has no words of its own, but older ones are asked in it (review, 2026-12-22). */}
        {r.asked && <Words good={good} bad={bad} onPrac={on(() => act({ type: 'prac' }))} />}
      </div>
      {/* Replay always sits beside the yellow → (Joe, 2026-12-18). It leads when the stars are too few to go on. */}
      <div className="act two">
        {/* Small only when it's just the icon: with a label it squashed into a tall narrow column (Joe, 2026-12-21). */}
        <button
          className={`btn retk${low ? '' : ' gh'}${rl && labelLearned(p, rl) ? ' lbl' : ''}`}
          aria-label="again"
          onClick={on(() => act({ type: 'retake' }))}
        >
          <Bl i="redo" t={rl} />
        </button>
        <button className="btn" aria-label="next" onClick={on(() => act({ type: 'path' }))}>
          <Bl i="arrow" t="tawa" />
        </button>
      </div>
    </>
  );
}
