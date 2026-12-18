import {
  DUE_ID, LOCKED_UNIT, PASS_MARK, UNITS, barPercent, canReview, currentLesson, reviewOpenable, isLocked, knownWords, lesson, mastered, testOf,
  weakestFirst,
  type Lesson,
} from '@toki/core';
import { Hsvg, Pic } from '../art/Art';
import { D, I } from '../art/pictures';
import { useEffect, useRef, useState } from 'react';
import { Icon, Lbl, Stars, Tp } from './common';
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
  // A review with nothing to ask yet (placed past it by a test) can't be opened.
  if (isLocked(id, p) || (id === c && ctl.needsReview()) || (L.mix === 4 && !reviewOpenable(p, id)))
    return (
      <div className="node lk">
        <div className="ring">
          <Ricon L={L} />
        </div>
        <Tp t={L.t} />
      </div>
    );
  // A lesson finished with one star stays current (coral, "o open!") until it earns two.
  const dn = p.done.has(id);
  const cl = id === c ? 'cu' : dn ? 'dn' : 'lt';
  const ts = p.tests[id];
  return (
    <button className={`node ${cl}${L.mix ? ' rvp' : ''}`} onClick={() => act({ type: 'les', id })}>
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
        <Lbl t="o pali sin e nimi" />
      </button>
      <button className="btn mixc wk" onClick={() => act({ type: 'weak' })}>
        <span className="mi">
          <Icon n="sona" />
          <Icon n="tgt" />
        </span>
        <Lbl t="o sona e nimi" />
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

/** Unit colours, in path order. */
const UCOL = ['#58cc02', '#1cb0f6', '#ce82ff', '#ff9600', '#ff4b8b', '#00c2a8', '#ffc800'];
const ucol = (j: number) => UCOL[j % UCOL.length];
/** A unit's picture: its first lesson's icon. */
const uicon = (j: number) => (j < UNITS.length ? lesson(UNITS[j].ls[0]).ic : LOCKED_UNIT.ls[0].ic);

/** The card pinned to the top of the path: the unit in view, its name once learned, and how far along it is. */
function UnitBanner({ j }: { j: number }) {
  const { p } = useApp();
  const u = UNITS[j];
  const ls = u ? u.ls : [];
  const n = ls.filter((id) => p.cleared.has(id)).length;
  return (
    <div className="ubar" style={{ background: ucol(j) }} data-testid="unit-banner">
      <span className="unum">{j}</span>
      <span className="uic">
        <Pic k={uicon(j)} />
      </span>
      <span className="unm">{u ? <Lbl t={u.t} /> : <Lbl t={LOCKED_UNIT.t} />}</span>
      {u && ls.length > 0 && (
        <span className="uprog" aria-label={`${n} / ${ls.length}`}>
          <i style={{ width: `${(n / ls.length) * 100}%` }} />
        </span>
      )}
    </div>
  );
}

/** The thin line between units, with the unit's number, picture and (once learned) name in the gap. */
function UnitDivider({ j, t }: { j: number; t: string }) {
  return (
    <div className="udiv">
      <span className="udl">
        <span className="unum" style={{ background: ucol(j) }}>
          {j}
        </span>
        <span className="uic">
          <Pic k={uicon(j)} />
        </span>
        <Lbl t={t} />
      </span>
    </div>
  );
}

export function PathScreen() {
  const { ctl, p, act } = useApp();
  const c = currentLesson(p);
  const due = ctl.needsReview();
  // The unit in view, for the pinned banner: the last one whose top has scrolled past the banner.
  const col = useRef<HTMLDivElement>(null);
  const [vu, setVu] = useState(0);
  useEffect(() => {
    const sc = col.current?.closest('.body');
    if (!sc) return;
    const on = () => {
      const top = sc.getBoundingClientRect().top + 140;
      let k = 0;
      sc.querySelectorAll<HTMLElement>('section.unit').forEach((el, i) => {
        if (el.getBoundingClientRect().top <= top) k = i;
      });
      setVu(k);
    };
    on();
    sc.addEventListener('scroll', on, { passive: true });
    return () => sc.removeEventListener('scroll', on);
  }, []);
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
        <div className="pcol" ref={col}>
          <UnitBanner j={vu} />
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
                {j > 0 && <UnitDivider j={j} t={u.t} />}
                <div className="nodes">
                  {u.ls.map((id) => (
                    // The review sits right above the next new lesson, which waits behind it.
                    <div className={`nw${due && id === c ? ' hasrv' : ''}`} key={id}>
                      {due && id === c && <ReviewNode />}
                      <div className="nwi">
                        <Node id={id} skip={id === skipTo} />
                        {!lesson(id).chk && !lesson(id).mix && (
                          <button className="qb" aria-label="seme" onClick={() => act({ type: 'ov', id })}>
                            ?
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
          <section className="unit">
            <UnitDivider j={UNITS.length} t={LOCKED_UNIT.t} />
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
