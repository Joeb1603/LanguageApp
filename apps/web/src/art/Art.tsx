import { createContext, memo, useContext, useRef, useState } from 'react';
import type { SceneItem } from '@toki/core';
import { ALT, D, HP, VAR } from './pictures';

const cache = new Map<string, { cls?: string; viewBox?: string; width?: string; inner: string }>();
function parse(html: string) {
  let o = cache.get(html);
  if (!o) {
    const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(html.trim());
    const attrs = m ? m[1] : '';
    const a = (n: string) => new RegExp(`${n}="([^"]*)"`).exec(attrs)?.[1];
    o = { cls: a('class'), viewBox: a('viewBox'), width: a('width'), inner: m ? m[2] : '' };
    cache.set(html, o);
  }
  return o;
}

/** Renders one of the constant SVG strings (icons) as a real <svg> element. */
export const RawSvg = memo(function RawSvg({ html, className }: { html: string; className?: string }) {
  const o = parse(html);
  return (
    <svg
      className={[o.cls, className].filter(Boolean).join(' ') || undefined}
      viewBox={o.viewBox}
      width={o.width}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: o.inner }}
    />
  );
});

/** An SVG with a 100×100 picture body. */
export const Svg100 = memo(function Svg100({ body, className }: { body: string; className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />;
});

export const hasPic = (k: string) => !!D[k];

/** Every picture of a word: its main picture first, then the alternatives of every meaning. */
export const altPics = (k: string): string[] => (ALT[k] ? ALT[k].flat() : [k]);
export const hasAlts = (k: string): boolean => !VAR[k] && altPics(k).length > 1;

/**
 * Rotating pictures in a question: `v` picks which alternative each word shows, and `rot` says
 * which words may rotate (met already; a new word keeps its main picture).
 */
export const AltCtx = createContext<{ v: number; rot: (k: string) => boolean } | null>(null);

const hashK = (k: string) => [...k].reduce((a, c) => a + c.charCodeAt(0), 0);

/** The picture key a word shows here: its main picture, or an alternative inside a question. */
export function useAltKey(k: string, firstMeaning = false): string {
  const c = useContext(AltCtx);
  if (!c || !ALT[k] || !c.rot(k)) return k;
  // In a sentence only the main meaning's pictures fit.
  const list = firstMeaning ? ALT[k][0] : altPics(k);
  return list[(c.v + hashK(k)) % list.length];
}

/** A word's picture (an alternative when a question rotates them). */
export function Pic({ k, className = 'pic', firstMeaning }: { k: string; className?: string; firstMeaning?: boolean }) {
  const a = useAltKey(k, firstMeaning);
  return <Svg100 className={className} body={D[a] || D[k] || ''} />;
}

/** A word's pictures to browse: arrows, dots, and swiping. Starts on the main picture. */
export function PicBrowser({ k, small }: { k: string; small?: boolean }) {
  const list = altPics(k);
  const [i, setI] = useState(0);
  const x0 = useRef<number | null>(null);
  const go = (d: number) => setI((j) => (j + d + list.length) % list.length);
  return (
    <div
      className={`pbr${small ? ' sm' : ''}`}
      onPointerDown={(e) => (x0.current = e.clientX)}
      onPointerUp={(e) => {
        if (x0.current !== null && Math.abs(e.clientX - x0.current) > 30) go(e.clientX < x0.current ? 1 : -1);
        x0.current = null;
      }}
    >
      <Svg100 className="pic" body={D[list[i]] || ''} />
      <button className="pba l" aria-label="sitelen pini" onClick={() => go(-1)}>
        ‹
      </button>
      <button className="pba r" aria-label="sitelen kama" onClick={() => go(1)}>
        ›
      </button>
      <div className="pbd" aria-hidden="true">
        {list.map((_, j) => (
          <i key={j} className={j === i ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}

/** Picture grid showing several examples of a broad word (soweli: cat, dog, rabbit, pig). */
export function Vg({ k }: { k: string }) {
  const v = VAR[k];
  return (
    <div className={`vg${v.length === 2 ? ' two' : v.length === 3 ? ' three' : ''}`}>
      {v.map((x) => (
        <div key={x}>
          <Pic k={x} />
        </div>
      ))}
    </div>
  );
}

/** Picture for a word: the grid if it has variants, else its picture or hint picture. */
export function Hsvg({ k }: { k: string }) {
  return VAR[k] ? <Vg k={k} /> : <Svg100 className="pic" body={D[k] || HP[k] || ''} />;
}

/** Picture or grid (no hint fallback). */
export const Ppk = ({ k }: { k: string }) => (VAR[k] ? <Vg k={k} /> : <Pic k={k} />);

/** A row of pictures sized so the scene fills the card. */
export function Scene({ items }: { items: SceneItem[] }) {
  if (items.length === 1 && VAR[items[0].k] && !items[0].s) return <Vg k={items[0].k} />;
  const n = items.reduce((a, i) => a + (i.s || 1), 0);
  const u = Math.min(88 / n, items.length === 1 ? 56 : 38);
  return (
    <div className="scene">
      {items.map((i, j) => (
        <div key={j} className={`it${i.f ? ' ref' : ''}`} style={{ width: `${((i.s || 1) * u).toFixed(1)}cqw` }}>
          <Pic k={i.k} firstMeaning={items.length > 1} />
        </div>
      ))}
    </div>
  );
}
