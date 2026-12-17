import { memo } from 'react';
import type { SceneItem } from '@toki/core';
import { D, HP, VAR } from './pictures';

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

/** A word's main picture. */
export const Pic = ({ k, className = 'pic' }: { k: string; className?: string }) => <Svg100 className={className} body={D[k] || ''} />;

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
          <Pic k={i.k} />
        </div>
      ))}
    </div>
  );
}
