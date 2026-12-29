import {
  canLook, canPractiseUnit, DUE_ID, LOCKED_UNIT, PASS_MARK, PLACE_PASS, PATH_UNITS, UNITS, isSimplePath, barPercent, currentLesson, isBakedReview, reviewOpenable, isLocked, knownWords, lesson, mastered, newBehind, testOf,
  weakestFirst,
  type Lesson,
} from '@toki/core';
import { Hsvg, Pic, drawing } from '../art/Art';
import { D, I } from '../art/pictures';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Icon, Lbl, PartBar, Stars, Tp } from './common';
import { REVEAL_KEY } from '../seen';
import { useApp } from './context';
import { VersionTag } from './VersionTag';
import { IDK_SETTLE_MS, useSettled } from './Lesson';

/**
 * True once the path has been up long enough to take a tap on what's in it. A double tap on an end screen's →
 * opened the path and its second tap landed on the next lesson's ? (Joe, 2026-12-25). Tour demos of the path
 * aren't the real path screen, so they take taps straight away.
 */
const PathSettled = createContext<() => boolean>(() => true);
/** `f`, run only once the path has settled. */
function useOnPath() {
  const settled = useContext(PathSettled);
  return (f: () => void) => () => {
    if (settled()) f();
  };
}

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
  const on = useOnPath();
  const L = lesson(id);
  // Left part way: ▶ and how far it had got, since opening it carries on from there (Joe, 2026-12-27: "is it obvious
  // that when you resume a lesson you are resuming it").
  const part = ctl.partDone(id);
  const goOn = part !== null && (
    <>
      <Icon n="play" />
      <PartBar n={part} />
    </>
  );
  if (skip)
    return (
      <button className="node sk" aria-label="test out" onClick={on(() => act({ type: 'les', id }))}>
        <div className="ring">
          <Ricon L={L} />
        </div>
        <Lbl t={L.t} beside />
        <span className="go sk">
          {goOn || (
            <>
              <Icon n="skip" />
              <Lbl t="o tawa" />
            </>
          )}
        </span>
      </button>
    );
  const c = currentLesson(p);
  // While a review is due, the next new lesson waits behind it.
  // A review with nothing to ask yet (placed past it by a test) can't be opened.
  if (isLocked(id, p) || (id === c && ctl.needsReview()) || (isBakedReview(L) && !reviewOpenable(p, id)))
    return (
      <div className="node lk">
        <div className="ring">
          <Ricon L={L} />
        </div>
        <Lbl t={L.t} beside />
      </div>
    );
  // A lesson finished with one star stays current (coral, "o open!") until it earns two.
  const dn = p.done.has(id);
  // Added to the course behind the learner, who hasn't done it (Joe, 2026-12-24).
  const nu = !dn && newBehind(p).includes(id);
  const cl = id === c ? 'cu' : dn ? 'dn' : nu ? 'lt nu' : 'lt';
  const ts = p.tests[id];
  return (
    <button className={`node ${cl}${L.mix === 5 ? ' lnp' : L.mix ? ' rvp' : ''}`} onClick={on(() => act({ type: 'les', id }))}>
      <div className="ring">
        <Ricon L={L} />
        {dn && <span className="ok" dangerouslySetInnerHTML={{ __html: I.ok }} />}
        {nu && <span className="ok nus">✨</span>}
      </div>
      <Lbl t={L.t} beside />
      {!!p.stars[id] && (
        <span className="strs">
          <Stars n={p.stars[id]} />
        </span>
      )}
      {L.chk && ts && <span className={`tsc${ts.sc / ts.tot >= (dn ? PLACE_PASS : PASS_MARK) ? ' g' : ' rd'}`}>{`${ts.sc} / ${ts.tot}`}</span>}
      {(id === c || goOn) && (
        <span className="go">
          {goOn || (
            <>
              <Icon n="play" />
              <Lbl t="o open!" />
            </>
          )}
        </span>
      )}
    </button>
  );
}

/** The review the path asks for when learned words have faded. */
function ReviewNode() {
  const { act } = useApp();
  const on = useOnPath();
  return (
    <button className="node rv" aria-label="review" onClick={on(() => act({ type: 'due' }))}>
      <div className="ring">
        <Pic k="again" />
      </div>
      <Lbl t={lesson(DUE_ID).t} beside />
      <span className="go rv">
        <Icon n="redo" />
        <Lbl t="o open!" />
      </span>
    </button>
  );
}

/**
 * Beside what's next on the path, a way up to a lesson added behind the learner: the path opens far below it, so it
 * would never be seen (Joe, 2026-12-24). It scrolls there; the lesson itself is theirs to do or not.
 */
function NewBehind() {
  const { p } = useApp();
  const id = newBehind(p)[0];
  if (!id) return null;
  const go = (e: { currentTarget: HTMLElement }) => {
    const sc = e.currentTarget.closest<HTMLElement>('.body');
    const el = sc?.querySelector<HTMLElement>(`.nw[data-id="${id}"]`);
    // Only the path's own scroller moves (pitfall 24), to put the lesson mid-screen.
    if (sc && el) sc.scrollTo({ top: sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - (sc.clientHeight - el.offsetHeight) / 2, behavior: 'smooth' });
  };
  return (
    <button className="nuup" aria-label="sin" onClick={go}>
      <span>✨</span>
      <Pic k={lesson(id).ic} />
      <span className="up">
        <Icon n="arrow" />
      </span>
    </button>
  );
}

export function ReviewButtons() {
  const { act } = useApp();
  const on = useOnPath();
  return (
    <>
      <button className="btn mixc" onClick={on(() => act({ type: 'mix' }))}>
        <span className="mi">
          <Icon n="redo" />
          <Icon n="mix" />
        </span>
        <Lbl t="o pali sin e nimi" />
      </button>
      <button className="btn mixc wk" onClick={on(() => act({ type: 'weak' }))}>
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
      {!isSimplePath(p) && (
        <div className="sbx">
          <ReviewButtons />
        </div>
      )}
      <div className="sbx">
        <div className="sh">
          <Icon n="stats" />
          <Lbl t="sona" />
          <span className="mst">
            <i className="mbar">
              <b style={{ width: `${kw.length ? (nm / kw.length) * 100 : 0}%` }} />
            </i>
            {`${nm} / ${kw.length}`}
          </span>
        </div>
        {weak.map((k) => {
          const m = mastered(p.words[k], now);
          return (
            <div className="srow" key={k} data-row={k}>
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
          <Lbl t="sona" />
        </button>
      </div>
    </div>
  );
}

/** Unit colours, in path order. */
export const UCOL = ['#58cc02', '#1cb0f6', '#ce82ff', '#ff9600', '#ff4b8b', '#00c2a8', '#ffc800'];
const ucol = (k: number) => UCOL[k % UCOL.length];
/** Text on a unit colour: whichever of dark ink or white reads better on it (QA: white on yellow was 1.6, on blue 2.4). */
export const uink = (k: number) => {
  const h = ucol(k);
  const L = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
  // Against white (1.05 / (lum + 0.05)) versus against #2a1636 (luminance about 0.014).
  return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.064 ? '#fff' : '#2a1636';
};
/** The unit at path position k, or undefined for the locked "more to come" unit after the last. */
const unitAt = (k: number) => (k < PATH_UNITS.length ? UNITS[PATH_UNITS[k]] : undefined);
/** A unit's picture: its first lesson's icon. */
const uicon = (k: number) => {
  const u = unitAt(k);
  return u ? lesson(u.ls[0]).ic : (LOCKED_UNIT?.ls[0].ic ?? 'pona');
};

/** The card pinned to the top of the path: the unit in view (by path position), its name once learned, practice of it, and how far along it is. */
export function UnitBanner({ k }: { k: number }) {
  const { p, act } = useApp();
  const on = useOnPath();
  const u = unitAt(k);
  const ls = u ? u.ls : [];
  const n = ls.filter((id) => p.cleared.has(id)).length;
  return (
    <div className="ubar" style={{ background: ucol(k), color: uink(k) }} data-testid="unit-banner">
      <span className="unum">{k + 1}</span>
      {/* Keyed, so another unit's picture and name fade in as the path scrolls. */}
      <span className="uic" key={`p${k}`}>
        <Pic k={uicon(k)} />
      </span>
      <span className="unm" key={`n${k}`}>
        <Lbl t={u?.t ?? LOCKED_UNIT?.t ?? ''} />
      </span>
      {/* Practice of just this unit (Joe, 2026-12-29), once a word of it has been met. The starter unit stays simple. */}
      {u && !isSimplePath(p) && canPractiseUnit(p, PATH_UNITS[k]) && (
        <button className="upra" aria-label="o sona e nimi" onClick={on(() => act({ type: 'unit', j: PATH_UNITS[k] }))}>
          <Icon n="sona" />
        </button>
      )}
      {u && ls.length > 0 && (
        <span className="uprw" aria-label={`${n} / ${ls.length}`}>
          <b className="ucnt">
            {n}/{ls.length}
          </b>
          <span className="uprog">
            <i style={{ width: `${(n / ls.length) * 100}%` }} />
          </span>
        </span>
      )}
    </div>
  );
}

/** The thin line between units, with the unit's number, picture and (once learned) name in the gap. */
function UnitDivider({ k }: { k: number }) {
  const u = unitAt(k);
  return (
    <div className="udiv">
      <span className="udl">
        <span className="unum" style={{ background: ucol(k), color: uink(k) }}>
          {k + 1}
        </span>
        <span className="uic">
          <Pic k={uicon(k)} />
        </span>
        <Lbl t={u?.t ?? LOCKED_UNIT?.t ?? ''} />
      </span>
    </div>
  );
}

/**
 * The path stays simple (the starter unit only) until the starter unit is passed. Passing it
 * opens the whole path, once, with a small reveal.
 */
function useReveal(simple: boolean, ctl: { simpleAtOpen: boolean; revealing: boolean }): boolean {
  const [show] = useState(() => {
    if (simple) return false;
    try {
      if (localStorage.getItem(REVEAL_KEY)) return false;
    } catch {
      return false;
    }
    ctl.revealing = ctl.simpleAtOpen;
    return ctl.simpleAtOpen;
  });
  useEffect(() => {
    if (simple) return;
    try {
      localStorage.setItem(REVEAL_KEY, '1');
    } catch {
      /* private mode */
    }
  }, [simple]);
  return show;
}

/** One unit of the path: its divider and its lesson circles. The tour's path step shows real ones too. */
export function UnitSection({ k, divider = true }: { k: number; divider?: boolean }) {
  const { ctl, p, act } = useApp();
  const on = useOnPath();
  const c = currentLesson(p);
  const due = ctl.needsReview();
  const nu = newBehind(p).length > 0;
  const j = PATH_UNITS[k];
  const u = UNITS[j];
  const tid = testOf(j);
  // The unit's checkpoint doubles as "skip ahead" while the learner is still inside the unit.
  // Not while a review is due: the faded words come first.
  const skipTo = !due && !u.nt && c && c !== tid && u.ls.includes(c) && tid && !p.done.has(tid) ? tid : null;
  return (
    <section className="unit" data-u={j} style={{ ['--i' as string]: k }}>
      {k > 0 && divider && <UnitDivider k={k} />}
      <div className="nodes">
        {u.ls.map((id) => (
          // The review sits right above the next new lesson, which waits behind it.
          <div className={`nw${id === c && (due || nu) ? ' hasrv' : ''}`} key={id} data-id={id}>
            {id === c && <NewBehind />}
            {due && id === c && <ReviewNode />}
            <div className="nwi">
              <Node id={id} skip={id === skipTo} />
              {!lesson(id).chk && !lesson(id).mix && (
                <button className={`qb${isLocked(id, p) ? ' lk' : ''}`} aria-label="seme" onClick={on(() => act({ type: 'ov', id }))}>
                  ?
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PathScreen() {
  const { ctl, p, act } = useApp();
  const c = currentLesson(p);
  const due = ctl.needsReview();
  const simple = isSimplePath(p);
  const reveal = useReveal(simple, ctl);
  const shown = simple ? [0] : PATH_UNITS.map((_, k) => k);
  // The unit in view, for the pinned banner: the last one whose top has scrolled past the banner.
  const col = useRef<HTMLDivElement>(null);
  const [vu, setVu] = useState(0);
  // The banner pins just below the practice buttons, whose height depends on their labels.
  const mixRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = mixRef.current;
    const c = col.current;
    if (!c) return;
    const set = () => c.style.setProperty('--mixh', m && m.offsetHeight ? `${m.offsetHeight + 8}px` : '0px');
    set();
    if (!m || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(set);
    ro.observe(m);
    return () => ro.disconnect();
  });
  useEffect(() => {
    const sc = col.current?.closest('.body');
    if (!sc) return;
    const on = () => {
      const top = sc.getBoundingClientRect().top + 140 + (mixRef.current?.offsetHeight ?? 0);
      let k = 0;
      sc.querySelectorAll<HTMLElement>('section.unit:not(.more)').forEach((el, i) => {
        if (el.getBoundingClientRect().top <= top) k = i;
      });
      setVu(k);
    };
    on();
    sc.addEventListener('scroll', on, { passive: true });
    return () => sc.removeEventListener('scroll', on);
  }, []);
  const settled = useSettled(IDK_SETTLE_MS);
  return (
    <PathSettled.Provider value={settled}>
      <div className="bar">
        {/* No page title: the unit banner below says where you are (Joe, 2026-12-18). */}
        <VersionTag />
        <span className="bsp" />
        {/* The learner's character, to change, or to make for anyone past the mi lesson who hasn't (+). */}
        {canLook(p) && (
          <button className="ib meb" aria-label="mi" onClick={() => act({ type: 'me' })}>
            <svg viewBox="23 0 54 54" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawing('mi') }} />
            {!p.look && <span className="ibw add">+</span>}
          </button>
        )}
        <button className={`tg${p.phon ? ' on' : ''}`} aria-pressed={p.phon} onClick={() => act({ type: 'phon' })}>
          TOH-kee
          <s />
        </button>
        {/* Hidden on wide screens, where the side panel has its own stats button, and on the simple path. */}
        {!simple && (
          <button className="ib stb" aria-label="sona" onClick={() => act({ type: 'stats' })}>
            <Icon n="stats" />
          </button>
        )}
        <button className="ib" aria-label="settings" aria-description={ctl.store.notSaving ? 'progress is not being saved' : undefined} onClick={() => act({ type: 'notes' })}>
          i
          {/* Progress isn't being saved: Settings says so in words (review, 2026-12-22). */}
          {ctl.store.notSaving && <span className="ibw">!</span>}
        </button>
      </div>
      <div className={`body pathb${simple ? ' simple' : ''}`}>
        <div className={`pcol${reveal ? ' reveal' : ''}`} ref={col}>
          {/* The practice buttons pin first and the unit banner pins under them (Joe, 2026-12-18). */}
          {/* Shown once the starter unit is passed, icon-only until their words are learned (Joe, 2026-12-18). */}
          {!simple && (
            <div className="mixrow" ref={mixRef}>
              <ReviewButtons />
            </div>
          )}
          <UnitBanner k={vu} />
          {shown.map((k) => (
            <UnitSection k={k} key={k} />
          ))}
          {/* Path finished: the faded-words review still comes, and there's always practice to do (QA, 2026-12-18). */}
          {!simple && c === null && (
            // Not a .unit: the sticky banner counts units by position (Codex, PR 24).
            <section className="pend" data-testid="path-end">
              <NewBehind />
              {due && <ReviewNode />}
              <div className="pendc">
                <Pic k="pona" />
                <ReviewButtons />
              </div>
            </section>
          )}
          {simple ? (
            <section className="unit more">
              <UnitDivider k={1} />
              <div className="nodes">
                <div className="nw">
                  <div className="node lk" aria-label="more to come">
                    <div className="ring">
                      <Pic k="lock" />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : LOCKED_UNIT && (
          <section className="unit" style={{ ['--i' as string]: PATH_UNITS.length }}>
            <UnitDivider k={PATH_UNITS.length} />
            <div className="nodes">
              {LOCKED_UNIT.ls.map((l) => (
                <div className="nw" key={l.t}>
                  <div className="node lk">
                    <div className="ring">
                      <Hsvg k={l.t} />
                    </div>
                    {/* Not taught yet, so icon only (QA: kule and nanpa showed as words). */}
                    <Lbl t={l.t} beside />
                  </div>
                </div>
              ))}
            </div>
          </section>
          )}
        </div>
        {!simple && <Side />}
      </div>
    </PathSettled.Provider>
  );
}
