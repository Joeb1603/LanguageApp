import {
  ALL_WORDS,
  PATH_UNITS,
  PICTURED,
  UNITS,
  UNLOCK_STARS,
  currentLesson,
  barPercent,
  canReview,
  isLocked,
  labelLearned,
  lesson,
  mastered,
} from '@toki/core';
import { Pic, Ppk, RawSvg, Scene, Svg100, Vg, Hsvg } from '../art/Art';
import { BRAIN, D, TPB, VAR, WAVE } from '../art/pictures';
import { Bl, Icon, Lbl, PinB, Spk, Stars, SysIcon, Tp } from './common';
import { useApp } from './context';

const Sun = () => (
  <div className="sun">
    <Pic k="suno" />
  </div>
);

export function Home() {
  const { act, p } = useApp();
  return (
    <>
      <div className="hero tall">
        <button className="ib" aria-label="settings" onClick={() => act({ type: 'notes' })}>
          i
        </button>
        <Sun />
        <div className="wave">
          <RawSvg html={WAVE} />
        </div>
        <h2 style={{ marginTop: 8 }}>
          <Tp t="toki!" />
          <Spk t="toki" />
        </h2>
        <div className="land">
          <Scene items={[{ k: 'tomo', s: 1.15 }, { k: 'jan' }, { k: 'soweli', s: 0.75 }, { k: 'kasi', s: 0.7 }, { k: 'waso', s: 0.6 }]} />
        </div>
      </div>
      <div className="act">
        {/* No English outside the tour: someone who hasn't started answers the start question there. */}
        <button className="btn" onClick={() => act(p.started ? { type: 'ask' } : { type: 'tour', at: 'end' })}>
          <Bl show i="wave" t="toki!" />
        </button>
      </div>
    </>
  );
}

export function Ask() {
  const { act } = useApp();
  return (
    <>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'home' })}>
          <Icon n="back" />
        </button>
      </div>
      <div className="body cen">
        <div className="card ask">
          <RawSvg html={BRAIN} />
          <RawSvg html={TPB} />
          <Hsvg k="seme" />
        </div>
        <p className="sent">
          <Tp t="sina sona ala sona e toki pona?" />
        </p>
      </div>
      <div className="act">
        <button className="btn yes" onClick={() => act({ type: 'test' })}>
          <Bl show i="up" t="sona" />
        </button>
        <button className="btn no" onClick={() => act({ type: 'new' })}>
          <Bl show i="down" t="sona ala" />
        </button>
      </div>
    </>
  );
}

/** Placement results: which units were passed. */
export function PlaceResults() {
  const { ctl, act } = useApp();
  const R = ctl.placeRes;
  return (
    <>
      <div className="hero">
        <Sun />
        <h2>
          <Lbl t="pona!" />
        </h2>
        <div className="land" style={{ height: 40 }} />
      </div>
      <div className="body">
        {PATH_UNITS.map((j) => [UNITS[j], j] as const).map(([u, j]) =>
          j in R ? (
            <div key={j} className={`urow ${R[j] ? 'g' : 'rd'}`}>
              <Icon n={R[j] ? 'yes' : 'no'} />
              <Tp t={u.t} />
              <Pic k={R[j] ? 'unlock' : 'lock'} />
            </div>
          ) : null,
        )}
      </div>
      <div className="act">
        <button className="btn" onClick={() => act({ type: 'path' })}>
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
  return (
    <>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'path' })}>
          <SysIcon n="x" />
        </button>
        <h1>
          <Tp t={L.t} />
        </h1>
      </div>
      <div className="body ovw">
        {ws.map((k) => (
          <div className="srow" key={k}>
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
          </div>
        ))}
      </div>
      {/* A way on from here (QA, 2026-12-18: the overview was a dead end): start the lesson, if it's open. */}
      {!isLocked(L.id, p) && (
        <div className="act">
          <button className="btn" aria-label="open" onClick={() => act({ type: 'les', id: L.id })}>
            <Bl i="play" t="o open!" />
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
              <div className={`srow${o ? '' : ' nv'}`} key={k}>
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
      <Tp t={w} />
    </div>
  );

/** End of a checkpoint: score against the 80% mark, right and wrong words. */
function TestDone() {
  const { p, run, act } = useApp();
  const r = run!;
  const ok = r.pass;
  const mw = [...new Set(r.mw)];
  const gw = [...new Set(r.okw)];
  const pct = Math.round((r.sc / r.tot) * 100);
  return (
    <>
      <div className="hero">
        {ok && <Sun />}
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
        {gw.length > 0 && (
          <div className="grp g">
            <h4>
              <Icon n="yes" />
              <span className="n">{gw.length}</span>
            </h4>
            <div className="chips">
              {gw.map((w) => (
                <Chip key={w} w={w} />
              ))}
            </div>
          </div>
        )}
        {/* As on a lesson's end screen: right words first (Joe, 2026-12-21), then the wrong ones with their
            🎯 practise button inside that box. */}
        {mw.length > 0 && (
          <div className="grp b">
            <h4>
              <Icon n="no" />
              <span className="n">{mw.length}</span>
            </h4>
            <div className="chips">
              {mw.map((w) => (
                <Chip key={w} w={w} />
              ))}
            </div>
            {/* Always offered, the starter unit included (Joe, 2026-12-18): it used to need the practice words known.
                The target, not ↻: beside "try the test again" two ↻ buttons looked the same (play-through, 2026-12-18). */}
            {mw.some((w) => PICTURED.has(w)) && (
              <button className="btn prac grpb" onClick={() => act({ type: 'tprac' })}>
                <Bl i="tgt" t={canReview(p) ? 'o pali sin e nimi' : 'o lukin sin'} />
              </button>
            )}
          </div>
        )}
      </div>
      {/* Taking the test again is always offered with the yellow →, passed or not (Joe, 2026-12-21: a pass had no
          way back in). After a pass it's the small one beside →, as replay is on a lesson. After a fail it leads,
          full width above →: beside it, its two icons and "o lukin sin" squeezed into a wrapped column. */}
      <div className={`act${ok ? ' two' : ''}`}>
        <button className={`btn retk${ok ? ' gh' : ''}`} aria-label="again" onClick={() => act({ type: 'retake' })}>
          <span className="rti">
            <Icon n="redo" />
            <Svg100 body={D.flag} />
          </span>
          {!ok && <Lbl t="o lukin sin" />}
        </button>
        <button className="btn" aria-label="next" onClick={() => act({ type: 'path' })}>
          <Bl i="arrow" t="tawa" />
        </button>
      </div>
    </>
  );
}

/** End of a lesson: stars, then new words, or right and wrong words. */
export function Done() {
  const { p, run, act } = useApp();
  const r = run!;
  if (r.lesson.chk) return <TestDone />;
  const W = r.lesson.w || r.lesson.n || [];
  // Every word asked, the lesson's own first, then older ones mixed in (Joe, 2026-12-18: waso was left out).
  const all = [...W, ...r.seen.filter((w) => !W.includes(w))];
  const bad = all.filter((w) => r.bad.has(w));
  const good = all.filter((w) => !r.bad.has(w));
  // A course lesson with too few stars to open the next one: offer it again, and say why.
  const low = !r.lesson.prac && r.stars > 0 && r.stars < UNLOCK_STARS && currentLesson(p) === r.id;
  // The shuffle and weakest-words rounds can go again straight away, with fresh words.
  const again = low || r.lesson.mix === 1 || r.lesson.mix === 2;
  const rl = low ? 'o lukin sin' : again ? 'o pali sin' : '';
  const ch = (w: string) => (
    <div className="chip" key={w}>
      <Pic k={w} />
      <Tp t={w} />
    </div>
  );
  return (
    <>
      <div className="hero">
        <Sun />
        <h2>
          <Lbl t="pona!" />
        </h2>
        {r.stars > 0 && (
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
        {r.asked && W.length > 0 && (
          <>
            {good.length > 0 && (
              <div className="grp g">
                <h4>
                  <Icon n="yes" />
                  <span className="n">{good.length}</span>
                </h4>
                <div className="chips">{good.map(ch)}</div>
              </div>
            )}
            {/* Right words first, then the wrong ones (Joe, 2026-12-21: wrong first read as messed up). */}
            {bad.length > 0 && (
              <div className="grp b">
                <h4>
                  <Icon n="no" />
                  <span className="n">{bad.length}</span>
                </h4>
                <div className="chips">{bad.map(ch)}</div>
                {/* In the box with the words it practises (Joe, 2026-12-18: loose at the bottom it was unclear). */}
                {bad.some((w) => PICTURED.has(w)) && (
                  <button className="btn prac grpb" onClick={() => act({ type: 'prac' })}>
                    <Bl i="tgt" t={canReview(p) ? 'o pali sin e nimi' : 'o lukin sin'} />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {/* Replay always sits beside the yellow → (Joe, 2026-12-18). It leads when the stars are too few to go on. */}
      <div className="act two">
        {/* Small only when it's just the icon: with a label it squashed into a tall narrow column (Joe, 2026-12-21). */}
        <button
          className={`btn retk${low ? '' : ' gh'}${rl && labelLearned(p, rl) ? ' lbl' : ''}`}
          aria-label="again"
          onClick={() => act({ type: 'retake' })}
        >
          <Bl i="redo" t={rl} />
        </button>
        <button className="btn" aria-label="next" onClick={() => act({ type: 'path' })}>
          <Bl i="arrow" t="tawa" />
        </button>
      </div>
    </>
  );
}
