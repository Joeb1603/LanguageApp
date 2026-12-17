import {
  DUE_ID, LOCKED_UNIT, PASS_MARK, UNITS, barPercent, canReview, currentLesson, isLocked, knownWords, lesson, mastered, testOf,
  weakestFirst,
  type Lesson,
} from '@toki/core';
import { Hsvg, Pic } from '../art/Art';
import { D, I } from '../art/pictures';
import { Icon, Stars, Tp } from './common';
import { useApp } from './context';

/** Path node picture: up to four of the lesson's word pictures, or its icon. */
export function Ricon({ L }: { L: Lesson }) {
  const ws = (L.w || L.n || []).filter((k) => D[k]);
  if (L.chk || ws.length < 2) return <Pic k={L.ic} />;
  const q = ws.slice(0, 4);
  return (
    <div className={`mg n${q.length}`}>
      {q.map((k) => (
        <Pic key={k} k={k} />
      ))}
    </div>
  );
}

/**
 * A path node. `skip` marks the current unit's checkpoint while it is still ahead of the
 * learner: it stays tappable and says so, so the learner can test out of the unit.
 */
function Node({ id, skip }: { id: string; skip?: boolean }) {
  const { ctl, p, act } = useApp();
  const L = lesson(id);
  if (skip)
    return (
      <button className="node sk" aria-label="test out" onClick={() => act({ type: 'les', id })}>
        <div className="ring">
          <Ricon L={L} />
        </div>
        <Tp t={L.t} />
        <span className="go sk">
          <Icon n="skip" />
          <Tp t="o tawa" />
        </span>
      </button>
    );
  const c = currentLesson(p);
  // While a review is due, the next new lesson waits behind it.
  if (isLocked(id, p) || (id === c && ctl.needsReview()))
    return (
      <div className="node lk">
        <div className="ring">
          <Ricon L={L} />
        </div>
        <Tp t={L.t} />
      </div>
    );
  // A lesson finished with one star stays current (coral, "o open!") until it earns two.
  const dn = p.cleared.has(id);
  const cl = id === c ? 'cu' : dn ? 'dn' : 'lt';
  const ts = p.tests[id];
  return (
    <button className={`node ${cl}`} onClick={() => act({ type: 'les', id })}>
      <div className="ring">
        <Ricon L={L} />
        {dn && <span className="ok" dangerouslySetInnerHTML={{ __html: I.ok }} />}
      </div>
      <Tp t={L.t} />
      {!!p.stars[id] && (
        <span className="strs">
          <Stars n={p.stars[id]} />
        </span>
      )}
      {L.chk && ts && <span className={`tsc${ts.sc / ts.tot >= PASS_MARK ? ' g' : ' rd'}`}>{`${ts.sc} / ${ts.tot}`}</span>}
      {id === c && (
        <span className="go">
          <Icon n="play" />o open!
        </span>
      )}
    </button>
  );
}

/** The review the path asks for when learned words have faded. */
function ReviewNode() {
  const { act } = useApp();
  return (
    <button className="node rv" aria-label="review" onClick={() => act({ type: 'due' })}>
      <div className="ring">
        <Pic k="again" />
      </div>
      <Tp t={lesson(DUE_ID).t} />
      <span className="go rv">
        <Icon n="redo" />o open!
      </span>
    </button>
  );
}

export function ReviewButtons() {
  const { act } = useApp();
  return (
    <>
      <button className="btn mixc" onClick={() => act({ type: 'mix' })}>
        <span className="mi">
          <Icon n="redo" />
          <Icon n="mix" />
        </span>
        <Tp t="o pali sin e nimi" />
      </button>
      <button className="btn mixc wk" onClick={() => act({ type: 'weak' })}>
        <span className="mi">
          <Icon n="sona" />
          <Icon n="tgt" />
        </span>
        <Tp t="o sona e nimi" />
      </button>
    </>
  );
}

/** Side panel on wide screens: review buttons and the five weakest words. */
function Side() {
  const { p, act } = useApp();
  const now = Date.now();
  const kw = knownWords(p);
  const nm = kw.filter((k) => mastered(p.words[k], now)).length;
  // Every known word, weakest first: words not answered yet (empty bar) lead, mastered ones
  // only fill the list when there's nothing weaker, so it is never empty once words are known.
  const weak = weakestFirst(p.words, kw, now).slice(0, 5);
  return (
    <div className="side">
      {canReview(p) && (
        <div className="sbx">
          <ReviewButtons />
        </div>
      )}
      <div className="sbx">
        <div className="sh">
          <Icon n="stats" />
          <Tp t="sona" />
          <span className="mst">
            <i className="mbar" />
            {`${nm} / ${kw.length}`}
          </span>
        </div>
        {weak.map((k) => {
          const m = mastered(p.words[k], now);
          return (
            <div className="srow" key={k}>
              <Pic k={k} />
              <div className="sw">
                <Tp t={k} />
                <div className={`sb${m ? ' m' : ''}`}>
                  <i style={{ width: `${barPercent(p.words[k], now)}%` }} />
                </div>
              </div>
            </div>
          );
        })}
        <button className="btn stl" onClick={() => act({ type: 'stats' })}>
          <Icon n="stats" />
          <Tp t="sona" />
        </button>
      </div>
    </div>
  );
}

export function PathScreen() {
  const { ctl, p, act } = useApp();
  const c = currentLesson(p);
  const due = ctl.needsReview();
  return (
    <>
      <div className="bar">
        <h1>
          <Tp t="nasin" />
        </h1>
        <button className={`tg${p.phon ? ' on' : ''}`} aria-pressed={p.phon} onClick={() => act({ type: 'phon' })}>
          TOH-kee
          <s />
        </button>
        {/* Hidden on wide screens, where the side panel has its own stats button. */}
        <button className="ib stb" aria-label="sona" onClick={() => act({ type: 'stats' })}>
          <Icon n="stats" />
        </button>
        <button className="ib" aria-label="settings" onClick={() => act({ type: 'notes' })}>
          i
        </button>
      </div>
      <div className="body pathb">
        <div className="pcol">
          {canReview(p) && (
            <div className="mixrow">
              <ReviewButtons />
            </div>
          )}
          {UNITS.map((u, j) => {
            const tid = testOf(j);
            // The unit's checkpoint doubles as "skip ahead" while the learner is still inside the unit.
            // Not while a review is due: the faded words come first.
            const skipTo = !due && !u.nt && c && c !== tid && u.ls.includes(c) && tid && !p.done.has(tid) ? tid : null;
            return (
              <section className="unit" data-u={j} key={j}>
                <h3>
                  <span>{j}</span>
                  <Tp t={u.t} />
                </h3>
                <div className="nodes">
                  {u.ls.flatMap((id) => [
                    // The review sits right before the next new lesson, which waits behind it.
                    ...(due && id === c
                      ? [
                          <div className="nw rvw" key="review">
                            <ReviewNode />
                          </div>,
                        ]
                      : []),
                    <div className="nw" key={id}>
                      <Node id={id} skip={id === skipTo} />
                      {!lesson(id).chk && (
                        <button className="qb" aria-label="seme" onClick={() => act({ type: 'ov', id })}>
                          ?
                        </button>
                      )}
                    </div>,
                  ])}
                </div>
              </section>
            );
          })}
          <section className="unit">
            <h3>
              <span>{UNITS.length}</span>
              <Tp t={LOCKED_UNIT.t} />
            </h3>
            <div className="nodes">
              {LOCKED_UNIT.ls.map((l) => (
                <div className="nw" key={l.t}>
                  <div className="node lk">
                    <div className="ring">
                      <Hsvg k={l.t} />
                    </div>
                    <Tp t={l.t} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <Side />
      </div>
    </>
  );
}
