import { useLayoutEffect, useRef } from 'react';
import { Hsvg, Pic, PicBrowser, hasAlts } from '../art/Art';
import { HPAT } from '../art/pictures';
import { PinB, Spk, phWord } from './common';
import { useApp } from './context';

export interface Hint {
  k: string;
  /** Specific picture for this word in this phrase. */
  s?: string;
  /** The tapped word's box, relative to the viewport. */
  rect: DOMRect;
}

/** The picture hint that pops up over a tapped word. */
export function HintPop({ hint, app }: { hint: Hint; app: HTMLElement }) {
  const { p } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const { k, s, rect: r } = hint;
  const pat = HPAT[k];

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    const a = app.getBoundingClientRect();
    const h = d.offsetHeight;
    let x = r.left + r.width / 2 - a.left - 85;
    x = Math.max(8, Math.min(a.width - 178, x));
    let y = r.top - a.top - h - 10;
    if (y < 8) y = r.bottom - a.top + 10;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
  }, [hint, app, r]);

  return (
    <div id="pop" className="pop" ref={ref} style={{ left: -9999, top: 0 }}>
      <PinB k={k} />
      {pat ? (
        <div className="hv pt">
          {pat.map((x, i) => (x === k ? <b key={i}>{x}</b> : <Hsvg key={i} k={x} />))}
        </div>
      ) : (
        <div className="hv">{s ? <Pic k={s} /> : hasAlts(k) ? <PicBrowser k={k} small /> : <Hsvg k={k} />}</div>
      )}
      <span className="w">
        <b>{k}</b>
        {p.phon && <i>{phWord(k)}</i>}
      </span>
      <Spk t={k} />
    </div>
  );
}
