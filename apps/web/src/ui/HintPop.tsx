import { useLayoutEffect, useRef } from 'react';
import { Hsvg, Pic, PicBrowser, Sign, hasAlts } from '../art/Art';
import { HPAT } from '../art/pictures';
import { PinB, Spk, phWord, type DemoPin } from './common';
import { useApp } from './context';

export interface Hint {
  k: string;
  /** Specific picture for this word in this phrase. */
  s?: string;
  /** The tapped word's box, relative to the viewport. */
  rect: DOMRect;
  /** Opened from this word's row in a list: a second tap on the row puts it away. */
  row?: string;
}

/** The picture hint that pops up over a tapped word. */
/** onMove: the learner is browsing the hint's pictures (keeps it open). */
export function HintPop({ hint, app, onMove }: { hint: Hint; app: HTMLElement; onMove?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { k, s, rect: r } = hint;

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    const a = app.getBoundingClientRect();
    const h = d.offsetHeight;
    let x = r.left + r.width / 2 - a.left - 85;
    x = Math.max(8, Math.min(a.width - 178, x));
    let y = r.top - a.top - h - 10;
    const under = y < 8;
    // Under it instead, but never behind the keyboard while typing (code review, 2026-12-24).
    if (under) {
      const seen = app.classList.contains('kb') ? parseFloat(app.style.getPropertyValue('--kbh')) || a.height : a.height;
      y = Math.max(8, Math.min(r.bottom - a.top + 10, seen - h - 8));
    }
    // No room over or under it (a phone on its side): beside it, so a second tap still reaches it (code review, 2026-12-29).
    if (y < r.bottom - a.top && y + h > r.top - a.top) {
      const right = r.right - a.left + 10;
      const left = r.left - a.left - d.offsetWidth - 10;
      if (right + d.offsetWidth + 8 <= a.width) x = right;
      else if (left >= 8) x = left;
    }
    // It grows out of the word.
    d.style.transformOrigin = `${r.left + r.width / 2 - a.left - x}px ${under ? Math.max(0, r.bottom - a.top - y) : h}px`;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
  }, [hint, app, r]);

  return (
    <div id="pop" className="pop" ref={ref} style={{ left: -9999, top: 0 }}>
      <HintCard k={k} s={s} onMove={onMove} />
    </div>
  );
}

/** What a hint shows: the word's picture (or pictures), the word, its sound line and speaker, and its pin. */
export function HintCard({ k, s, onMove, demoPin }: { k: string; s?: string; onMove?: () => void; demoPin?: DemoPin }) {
  const { p } = useApp();
  const pat = HPAT[k];
  return (
    <>
      <PinB k={k} demo={demoPin} />
      {pat ? (
        <div className="hv pt">
          {pat.map((x, i) => (x === k ? <span key={i} className="pk">{(x === 'li' || x === 'e' || x === 'en') && <Sign w={x} />}<b>{x}</b></span> : <Hsvg key={i} k={x} />))}
        </div>
      ) : (
        <div className="hv">
          {/* A word with alternatives can be browsed; in a phrase, only the meaning it has there. */}
          {hasAlts(s || k) ? <PicBrowser key={s || k} k={s || k} small onMove={onMove} /> : s ? <Pic k={s} /> : <Hsvg k={k} />}
        </div>
      )}
      <span className="w">
        <b>{k}</b>
        {p.phon && <i>{phWord(k)}</i>}
      </span>
      <Spk t={k} />
    </>
  );
}
