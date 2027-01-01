import { Fragment, createContext, memo, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { canMove, move } from '../ui/motion';
import { onSwipe } from '../ui/swipe';
import { wordsOf, type Count, type Doing, type SceneItem } from '@toki/core';
import { ALT, SENT_ALT } from './alts';
import './asking';
import './animals';
import './places';
import './feelings';
import './materials';
import './objects';
import './people';
import './stories';
import './time';
import { eatingAct, loudAct } from './acts';
import './where';
import './events';
import './others';
import { MEANT, TOGETHER, fourOf, nounsOf, together } from './together';
import { SCENES } from './scenes';
import { ALONE, TALES } from './telling';
import { bust } from './kit';
import { B, INK, P, S3 } from './pen';
import { mine, wearing } from './me';
import { inColour, tagged } from './colours';
import './more';
import { COUNT_W, counted } from './numbers';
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

/** An SVG with a 100×100 picture body (w: a wider one). */
export const Svg100 = memo(function Svg100({ body, className, w = 100 }: { body: string; className?: string; w?: number }) {
  return <svg className={className} viewBox={`0 0 ${w} 100`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />;
});

/* Alternative pictures: see ALT in alts.ts. */

/** Pictures where the person in red is the learner (in ona's, the one talking): their own character takes the place, once they've made one. */
const MINE = new Set(['mi', 'miArrow', 'weTwo', 'sina', 'sina2', 'youNotMe', 'youTwo', 'laPali', 'laLili', 'laMoku', 'tasoLape', 'tasoMoku', 'ona', 'ona2', 'ona3', 'ona4', 'onaCat', 'onaDog', 'onaHouse', 'onaHut']);
/** What mi does in a sentence, drawn as arms alone: they're the learner's too. */
const ACTS = new Set(['jo', 'pana']);
const pics = (all: Record<string, string[]>, k: string): string[] | undefined => {
  const a = all[k];
  // mi in someone else's face and clothes isn't the learner any more.
  return a && k === 'mi' && wearing() ? a.filter((x) => x !== 'mi2') : a;
};
const SINA2 = D.sina.replace(bust(B[0], B[1]), bust(P[0], P[1], S3[0], S3[1], INK, 1));
/** A picture by its key. me: it's in a sentence about what mi does. */
export const drawing = (k: string, me?: boolean): string => {
  // sina's second picture has two other people: with a character, it's still the learner who points.
  const b = (k === 'sina2' && wearing() ? SINA2 : D[k]) || '';
  return MINE.has(k) || me ? mine(b) : b;
};

/** The pictures a word shows at once: its grid (VAR) or just its own. */
const slots = (k: string): string[] => VAR[k] || [k];
/** How many versions of a word's pictures there are to browse (1: no alternatives). */
export const altCount = (k: string): number => Math.max(...slots(k).map((x) => pics(ALT, x)?.length ?? 1));
export const hasAlts = (k: string): boolean => altCount(k) > 1;
/** Version v of one picture (wrapping round its own list). */
export const altPic = (k: string, v: number): string => {
  const a = pics(ALT, k);
  return a ? a[((v % a.length) + a.length) % a.length] : k;
};

/** Version v of everything a word shows at once. */
export const shownAt = (k: string, v: number): string[] => slots(k).map((x) => altPic(x, v));

/** The same for a word's picture in a sentence, which only takes pictures that can't read as another thing. */
export const sentPic = (k: string, v: number): string => {
  const a = pics(SENT_ALT, k) ?? pics(ALT, k);
  return a ? a[((v % a.length) + a.length) % a.length] : k;
};
/** Whether a word has other pictures to swap to in a sentence. */
export const hasSentAlts = (k: string): boolean => (pics(SENT_ALT, k) ?? pics(ALT, k) ?? []).length > 1;

/**
 * Which version of each word's pictures to show. Questions provide it (rotating pictures of words
 * already met, moved on by the swap button); anywhere without it shows the main pictures.
 */
export const AltCtx = createContext<((k: string) => number) | null>(null);
const useVer = (k: string): number => useContext(AltCtx)?.(k) ?? 0;

/**
 * A word's picture, version v (by default, the version the question around it chose). sent: it's part of a sentence.
 * c: the colour the sentence gives it; then it's always the main picture, painted, or a kind that's that colour anyway.
 * tag: with a small splash of that colour. n: how many of it, side by side in one wider picture; on nanpa, which place. d: the one drawing it takes here, whatever the version (SHOWN_AS). me: the
 * sentence is about what mi does.
 */
export function Pic({ k, v, sent, c, tag, n, d, me, className = 'pic' }: { k: string; v?: number; sent?: boolean; c?: string; tag?: boolean; n?: Count; d?: string; me?: boolean; className?: string }) {
  const cv = useVer(k);
  if (k === 'nanpa' && n) return <Svg100 className={className} body={D[`nanpa-${n}`] || D.nanpa} />;
  const a = (sent ? sentPic : altPic)(k, v ?? cv);
  // A hint-only word (kama, lon...) has no D picture: its first alternative is its hint picture.
  const body = c ? (tag ? tagged : inColour)(k, c) : drawing(d ?? a, me && ACTS.has(k)) || drawing(k) || (ALT[k] ? HP[a] : '') || '';
  if (n) return <Svg100 className={className} w={100 * COUNT_W[n]} body={counted(body, n)} />;
  return <Svg100 className={className} body={body} />;
}

/** Someone doing it, for a word that's what they do: the same one, and the same food, as in the row it's in. */
export function DoPic({ k, does, v }: { k: string; does: Doing; v?: number }) {
  const ver = useContext(AltCtx);
  const at = (k: string) => v ?? ver?.(k) ?? 0;
  const pic = (k: string) => sentPic(k, at(k));
  // (Given a colour, it's always the word's main picture: see Pic.)
  const by = does.c ? does.by : does.by.map(pic);
  const b = k === 'kalama' ? loudAct(by[0], does.c) : eatingAct(by, does.e && pic(does.e), does.c, at(does.by[0]));
  return <Svg100 className="pic" body={does.by.includes('mi') ? mine(b) : b} />;
}

/** Picture grid showing several examples of a broad word (soweli: cat, dog, rabbit, pig). */
export function Vg({ k, v }: { k: string; v?: number }) {
  const cv = useVer(k);
  const list = VAR[k];
  return (
    <div className={`vg${list.length === 2 ? ' two' : list.length === 3 ? ' three' : ''}`}>
      {list.map((x) => (
        <div key={x}>
          <Pic k={x} v={v ?? cv} />
        </div>
      ))}
    </div>
  );
}

/**
 * A word's pictures to browse: arrows, dots and swiping. Starts on the main picture (the one
 * the word is met with). `onMove` is told when the learner browses.
 */
export function PicBrowser({ k, small, onMove, start = 0 }: { k: string; small?: boolean; onMove?: () => void; start?: number }) {
  const n = altCount(k);
  const [i, setI] = useState(() => ((start % n) + n) % n);
  const x0 = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  /** How far the picture has been pulled, and what's still moving from the last swipe. */
  const pulled = useRef(0);
  const moving = useRef<Animation[]>([]);
  const settle = () => moving.current.splice(0).forEach((a) => a.cancel());
  /** The neighbour shown while the picture is pulled: 1 the next one, -1 the one before. It sits just outside the card. */
  const [side, setSide] = useState<-1 | 0 | 1>(0);
  const near = useRef<HTMLDivElement>(null);
  const pic = () => box.current?.firstElementChild as SVGElement | HTMLElement | null | undefined;
  /** From one picture to the next: far enough that at rest the card, which cuts them off at its edge, shows only one. */
  const step = () => ((box.current!.closest('.card, .hv')?.clientWidth ?? 0) + (pic()?.getBoundingClientRect().width ?? 0)) / 2;
  const put = () => {
    for (const el of [pic(), near.current]) if (el) el.style.transform = pulled.current ? `translateX(${pulled.current}px)` : '';
  };
  // The picture follows the finger, with the next one right behind it (Joe, 2026-12-28: half the card was empty).
  const pull = (d: number) => {
    if (!canMove()) return;
    const w = step();
    pulled.current = w ? Math.max(-w, Math.min(w, d)) : d;
    put();
    fit();
    if (d) setSide(d < 0 ? 1 : -1);
  };
  /** The picture's own place in the box, however far it's pulled. */
  const place = (el: Element): Partial<CSSStyleDeclaration> => {
    const b = box.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { left: `${r.left - pulled.current - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, height: `${r.height}px` };
  };
  /** The neighbour takes the picture's size and line. At every pull, since answering lays the card out again. */
  const fit = () => {
    const el = pic();
    const by = Number(near.current?.dataset.by);
    if (el && near.current && by) Object.assign(near.current.style, place(el), { marginLeft: `${by * step()}px` });
  };
  useLayoutEffect(() => {
    if (!side) return;
    fit();
    put();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side]);
  const run = (el: Element, frames: Keyframe[], ms: number) => {
    const a = move(el, frames, ms);
    if (a) moving.current.push(a);
    return a;
  };
  /** Which way the last move went, and how far the pictures had been pulled by then. */
  const came = useRef({ by: 0, from: 0 });
  useLayoutEffect(() => {
    const el = pic();
    const { by, from } = came.current;
    if (by && el) run(el, [{ transform: `translateX(${from + by * step()}px)` }, { transform: 'none' }], 300);
    came.current = { by: 0, from: 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  /** A copy of the picture goes on out of the card, the way it was pushed, as the next one comes in. */
  const leave = (by: number) => {
    const el = pic();
    if (!el || !canMove()) return;
    const from = pulled.current;
    const copy = el.cloneNode(true) as HTMLElement;
    copy.classList.add('was');
    copy.setAttribute('aria-hidden', 'true');
    Object.assign(copy.style, place(el), { transform: '' });
    pull(0);
    el.after(copy);
    const a = run(copy, [{ transform: `translateX(${from}px)` }, { transform: `translateX(${-by * step()}px)` }], 300);
    if (a) a.onfinish = a.oncancel = () => copy.remove();
    else copy.remove();
  };
  const go = (d: number) => {
    settle();
    came.current = { by: d, from: pulled.current };
    leave(d);
    setSide(0);
    setI((j) => (j + d + n) % n);
    onMove?.();
  };
  /** Let go: on to another picture, or back to its place. */
  const end = (by: number) => {
    const d = pulled.current;
    if (by) return go(by);
    pull(0);
    const el = pic();
    const back = [{ transform: `translateX(${d}px)` }, { transform: 'none' }];
    if (d && near.current) run(near.current, back, 200);
    const a = d && el ? run(el, back, 200) : undefined;
    if (a) a.onfinish = () => setSide(0);
    else setSide(0);
  };
  const latest = useRef({ end, pull, settle });
  latest.current = { end, pull, settle };
  // A thumb can start its swipe anywhere on the screen, as the pictures are out of its easy reach (Joe, 2026-12-27).
  // On a hint card, anywhere on the card.
  useEffect(() => {
    const me = box.current!;
    const pop = me.closest<HTMLElement>('#pop');
    const zone = pop ?? me.closest<HTMLElement>('#app') ?? me;
    return onSwipe(zone, {
      from: (t) => {
        const other = t.closest('.pbr');
        // Not through a hint card or "start again?" (AskAgain) lying over the lesson.
        return (!other || other === me) && (!!pop || !t.closest('#pop, [role=dialog], .askw'));
      },
      start: () => {
        // A pen's drag, if its browser sends touches for it as well: this has it now.
        x0.current = null;
        latest.current.settle();
      },
      drag: (d) => latest.current.pull(d),
      end: (by) => latest.current.end(by),
    });
  }, []);
  // A mouse or a pen drags the pictures themselves (some browsers send no touches for a pen). Fingers are swipe.ts's.
  const drop = (x: number | null) => {
    if (x0.current === null) return;
    const d = x === null ? 0 : x - x0.current;
    x0.current = null;
    end(Math.abs(d) > 30 ? (d < 0 ? 1 : -1) : 0);
  };
  return (
    <div
      ref={box}
      className={`pbr${small ? ' sm' : ''}`}
      data-v={i}
      onPointerDown={(e) => {
        if (e.pointerType !== 'touch') x0.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (x0.current === null) return;
        // The mouse was let go somewhere else.
        if (e.pointerType === 'mouse' && !e.buttons) drop(null);
        else {
          const d = e.clientX - x0.current;
          // Taken up while still sliding from the last one: that ends, or its place would be measured part way.
          if (d && !pulled.current) settle();
          pull(d);
          // Far enough for a swipe: let go outside the box, it still ends here. Not sooner, or a tap on an arrow that slid
          // a little would lose its click.
          if (Math.abs(d) > 30) box.current?.setPointerCapture?.(e.pointerId);
        }
      }}
      onPointerUp={(e) => drop(e.clientX)}
      onPointerCancel={() => drop(null)}
      onPointerLeave={() => drop(null)}
    >
      {VAR[k] ? <Vg k={k} v={i} /> : <Pic k={k} v={i} />}
      {side !== 0 && (
        <div className="near" data-by={side} ref={near} aria-hidden="true">
          {VAR[k] ? <Vg k={k} v={(i + side + n) % n} /> : <Pic k={k} v={(i + side + n) % n} />}
        </div>
      )}
      <button className="pba l" aria-label="sitelen pini" onClick={() => go(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button className="pba r" aria-label="sitelen kama" onClick={() => go(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <div className="pbd" aria-hidden="true">
        {Array.from({ length: n }, (_, j) => (
          <i key={j} className={j === i ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}

/** Picture for a word: the grid if it has variants, else its picture or hint picture. */
export function Hsvg({ k }: { k: string }) {
  return VAR[k] ? <Vg k={k} /> : D[k] ? <Pic k={k} /> : <Svg100 className="pic" body={HP[k] || ''} />;
}

/** Picture or grid (no hint fallback). */
export const Ppk = ({ k }: { k: string }) => (VAR[k] ? <Vg k={k} /> : <Pic k={k} />);

/** How wide each sign is, next to a picture. */
const SIGN_W = { li: 0.2, e: 0.32, en: 0.28 };

/**
 * The sign for li (>), e (>>) or en (+), as sitelen pona, toki pona's own writing, draws them. Without them a sentence's
 * pictures read as a list of things (Joe, 2026-12-23: "cat arrow food plus water or something?").
 */
export function Sign({ w, style }: { w: 'li' | 'e' | 'en'; style?: CSSProperties }) {
  return (
    <svg className="sgn" data-sign={w} viewBox={w === 'li' ? '0 0 20 32' : '0 0 32 32'} style={style} aria-hidden="true">
      <path d={w === 'en' ? 'M16 5V27M5 16H27' : w === 'li' ? 'M5 5l10 11L5 27' : 'M5 5l10 11L5 27M17 5l10 11-10 11'} />
    </svg>
  );
}

/** A sentence's whole scene, with the learner as the one in red if it's about mi. */
export const sceneArt = (s: string, b = ALONE[s] ?? SCENES[s]): string => (/\bmi\b/.test(s) ? mine(b) : b);

/**
 * A row of pictures sized so the scene fills the card, with the signs for li and e between them.
 * They show in questions too, before the answer: they're part of what the picture says (Joe, 2026-12-23).
 * v: which of their pictures the words take, in place of the question's own.
 */
export function Scene({ items, v }: { items: SceneItem[]; v?: number }) {
  // Drawn whole, twice as wide as it's high.
  const whole = items[0]?.whole;
  if (whole)
    return (
      <div className="scene" style={{ '--mw': '49' } as CSSProperties}>
        <svg className="whole" viewBox="0 0 200 108" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sceneArt(whole, SCENES[whole]) }} />
      </div>
    );
  if (items.length === 1 && VAR[items[0].k] && !items[0].s) return <Vg k={items[0].k} />;
  // suli: an arrow pointing up between the big thing and its faded smaller copy (Joe, 2026-12-21).
  const up = (j: number) => !!items[j + 1]?.f && (items[j].s || 1) > 1;
  const UP = 0.3;
  const wide = (i: SceneItem) => (i.s || 1) * (i.n && i.k !== 'nanpa' ? COUNT_W[i.n] : 1);
  const n = items.reduce((a, i, j) => a + wide(i) + (up(j) ? UP : 0) + (i.p ? SIGN_W[i.p] : 0), 0);
  const u = Math.min(88 / n, items.length === 1 ? 56 : 38);
  // Widths are in --su units (1cqw by default). --mw, the widest item, lets a frame of fixed height
  // shrink the whole scene to fit (the sentence-picture choices: .opts.one).
  const mw = Math.max(...items.map((i) => wide(i) * u));
  return (
    <div className="scene" style={{ '--mw': mw.toFixed(1) } as CSSProperties}>
      {items.map((i, j) => (
        <Fragment key={j}>
          {i.p && <Sign w={i.p} style={{ width: `calc(${(SIGN_W[i.p] * u).toFixed(1)} * var(--su, 1cqw))` }} />}
          <div className={`it${i.f ? ' ref' : ''}`} style={{ width: `calc(${(wide(i) * u).toFixed(1)} * var(--su, 1cqw))` }}>
            {/* The faded copy (for suli and lili) is the same thing, so it shows the same version. */}
            {i.does ? <DoPic k={i.k} does={i.does} v={v} /> : <Pic k={i.k} v={v} c={i.c} tag={i.tag} n={i.n} d={i.d} me={items[0].k === 'mi'} sent={items.length > 1} />}
          </div>
          {up(j) && (
            <svg className="sup" viewBox="0 0 24 40" style={{ width: `calc(${(UP * u).toFixed(1)} * var(--su, 1cqw))` }} aria-hidden="true">
              <path d="M12 36V6M3 15l9-9 9 9" />
            </svg>
          )}
        </Fragment>
      ))}
    </div>
  );
}

/** One picture of a story (`Lesson.tales`). */
export const TalePic = ({ d }: { d: string }) => <svg viewBox="0 14 100 86" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TALES[d] }} />;

/** me: the person in red is the learner, as in every sentence with mi, sina or ona. In the rest they're just someone. */
const Wide = ({ body, me = true }: { body: string; me?: boolean }) => <svg className="whole" viewBox="0 0 200 108" aria-hidden="true" dangerouslySetInnerHTML={{ __html: me ? mine(body) : body }} />;
const aboutUs = (s: string) => /\b(mi|sina|ona)\b/.test(s);

/** One of mi, sina and ona: the same three people, with who's meant picked out. */
export const Meant = ({ k }: { k: string }) => <Wide body={MEANT[k]} />;

/** Whether a sentence has one picture of all of it, to go above its row. */
export const hasTogether = (s: string): boolean => !!TOGETHER[s];

/**
 * What a sentence says in one picture, with its row of pictures under it: the same person and thing in both. A sentence
 * drawn as one scene anyway (suli and lili, wile, stories...) has its words one by one under it.
 */
export function Together({ s, items }: { s: string; items: SceneItem[] }) {
  const ver = useContext(AltCtx);
  const v = (k: string) => ver?.(k) ?? 0;
  // The way it's drawn moves on with the pictures.
  const one = together(s, (k) => sentPic(k, v(k)), v(/\bjo\b/.test(s) ? 'jo' : (nounsOf(s)[0] ?? s)));
  const drawn = !!items[0]?.whole;
  if (!one && (drawn || items.some((i) => i.f)))
    return (
      <div className="both">
        <div className="one">
          <Scene items={items} />
        </div>
        {/* A scene never changes, so its words keep the pictures that match it, as in Gl. */}
        <Scene items={wordsOf(s)} v={drawn ? 0 : undefined} />
      </div>
    );
  if (!one) return <Scene items={items} />;
  return (
    <div className="both">
      <Wide body={one} me={aboutUs(s)} />
      <Scene items={items} />
    </div>
  );
}

/** A sentence when it's first met: four pictures of it at once, the first of them like the row of words under it. */
export function Four({ s }: { s: string }) {
  return (
    <div className="four">
      {fourOf(s).map((b, i) => (
        <Wide key={i} body={b} me={aboutUs(s)} />
      ))}
    </div>
  );
}
